import z from "zod";

export const awaited_response = z.object({
    fromAmount: z.number(),
    fromCurrency: z.string(),
    toAmount: z.number(),
    toCurrency: z.string(),
    rate: z.number(),
});