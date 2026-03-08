import { openai } from "@/lib/openai";
import { awaited_response } from "@/lib/response";
import { zodResponseFormat } from "openai/helpers/zod.js";

const tool = [
    {
        type: "function" as const,
        function: {
            name: "getExchangeRate",
            description: "Get the exchange rate between two currencies",
            parameters: {
                type: "object",
                properties: {
                    fromCurrency: {
                        type: "string",
                        description: "The currency you want to convert from (e.g. USD)"
                    },
                    toCurrency: {
                        type: "string",
                        description: "The currency you want to convert to (e.g. EUR)"
                    },
                    amount: {
                        type: "string",
                        description: "The amount of the fromCurrency to convert"
                    }
                },
                required: ["fromCurrency", "toCurrency", "amount"]
            },
        }
    }
]

export const POST = async (request: Request) => {
    try {
        const { fromCurrency, toCurrency, amount } = await request.json();
        const question = `Convert ${amount} ${fromCurrency} to ${toCurrency}.`;

        // First call to the OpenAI API to get the exchange rate and converted amount
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "You are a helpful assistant for converting currency. You have access to a tool that can get the exchange rate between two currencies and convert an amount from one currency to another."
                },
                {
                    role: "user",
                    content: question
                }
            ],
            tools: tool,
            tool_choice: "required"
        });

        const message = response.choices[0].message;

        if (message.tool_calls && message.tool_calls.length > 0) {
            const toolCall = message.tool_calls[0] as any;
            const { fromCurrency, toCurrency, amount } = JSON.parse(toolCall.function.arguments);
            // Call the tool function to get the exchange rate and converted amount
            const exchangeRateResponse = await fetch(`https://v6.exchangerate-api.com/v6/${process.env.EXCHANGERATES_API_KEY}/pair/${fromCurrency}/${toCurrency}/${amount}`);
            const exchangeRateData = await exchangeRateResponse.json();

            // Ask OpenAI to format the response for the user
            const finalResponse = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "user", content: question },
                    { role: "assistant", content: null, tool_calls: message.tool_calls },
                    { role: "tool", tool_call_id: toolCall.id, content: JSON.stringify(exchangeRateData) }
                ],
                response_format: zodResponseFormat(awaited_response, "user_info"),
            });

            return new Response(finalResponse.choices[0].message.content, { status: 200, headers: { "Content-Type": "application/json" } });
        }
    } catch (error) {
        console.error("Error in POST /api/chat:", error);
        return new Response(JSON.stringify({ error: "An error occurred while processing the request." }), { status: 500 });
    }
}