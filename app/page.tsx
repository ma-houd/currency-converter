import { Code } from "@/lib/codes.interface";
import CurrencyForm from "./components/currencyForm";

export default async function Home() {
  const response = await fetch(`https://v6.exchangerate-api.com/v6/${process.env.EXCHANGERATES_API_KEY}/codes`);
  const data = await response.json();

  const formattedData: Code[] = data.supported_codes.map((code: string[]) => ({
    code: code[0],
    name: code[1]
  }));
  return (
    <>
      <CurrencyForm codes={formattedData} />
    </>
  );
}
