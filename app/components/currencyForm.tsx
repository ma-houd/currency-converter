"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Code } from "@/lib/codes.interface";
import { ArrowRightLeft } from "lucide-react";
import { useState } from "react";

export default function CurrencyForm({ codes }: { codes: Code[] }) {
    const [amount, setAmount] = useState("");
    const [fromCurrency, setFromCurrency] = useState("");
    const [toCurrency, setToCurrency] = useState("");
    const [theResponse, setTheResponse] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = () => {
        if (!amount || !fromCurrency || !toCurrency) {
            alert("Please fill in all fields");
            return;
        }

        setLoading(true);
        fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ fromCurrency, toCurrency, amount })
        })
        .then(response => {
            console.log("status:", response.status);
            return response.json()
        })
        .then(data => { 
            console.log("data reçue:", data);
            setTheResponse(data);
            setLoading(false);
        })
        .catch(err => {
            console.error("fetch error:", err);
            setLoading(false);
        })
    };

    const swapCurrencies = () => {
        const temp = fromCurrency;
        setFromCurrency(toCurrency);
        setToCurrency(temp);
        handleSubmit();
    };

    return (
        <>
    <div className="flex items-center justify-center h-screen w-full">
      <Card className="border-border/50 bg-card/80 backdrop-blur-xl shadow-2xl">
        <CardContent className="p-8 space-y-8">
          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground">
              Montant
            </label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="h-14 text-2xl font-semibold bg-secondary/50 border-border/50 focus:border-primary focus:ring-primary"
              placeholder="0.00"
            />
          </div>

          {/* Currency Selectors */}
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                De
              </label>
              <Select value={fromCurrency} onValueChange={value => setFromCurrency(value)}>
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="From Currency" />
                </SelectTrigger>
                <SelectContent>
                <SelectGroup>
                    {codes.map((code, index) => (
                        <SelectItem key={index} value={code.code}>
                            {code.name}
                        </SelectItem>
                    ))}
                </SelectGroup>
                </SelectContent>
            </Select>
            </div>

            <Button
            onClick={swapCurrencies}
              variant="outline"
              size="icon"
              className="mt-6 rounded-full h-12 w-12 border-primary/30 bg-primary/10 hover:bg-primary/20 hover:border-primary/50 transition-all duration-300 shrink-0"
            >
              <ArrowRightLeft className="h-5 w-5 text-primary" />
            </Button>

            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Vers
              </label>
                <Select value={toCurrency} onValueChange={value => setToCurrency(value)}>
                    <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="To Currency" />
                    </SelectTrigger>
                    <SelectContent>
                    <SelectGroup>
                        {codes.map((code, index) => (
                            <SelectItem key={index} value={code.code}>
                                {code.name}
                            </SelectItem>
                        ))}
                    </SelectGroup>
                    </SelectContent>
                </Select>
            </div>
          </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-primary text-white h-14 text-lg font-medium hover:bg-primary/90 transition-colors duration-300"
            >
                {loading ? "Converting..." : "Convert"}
            </Button>

          {/* Result String */}
          <div className="pt-6 border-t border-border/50 h-8">
            {loading ? (
              <div className="h-6 bg-secondary/50 rounded-md w-3/4 mx-auto animate-pulse"></div>
            ) : theResponse ? (
              <div className="flex flex-col items-center">
                <p className="text-center text-sm text-muted-foreground">
                    {theResponse?.fromAmount.toFixed(2) || "0.00"} {theResponse?.fromCurrency}
                    <ArrowRightLeft className="inline mx-2 h-4 w-4 text-muted-foreground" />
                    {theResponse?.toAmount?.toFixed(2) || "0.00"} {theResponse?.toCurrency}
                </p>
                <small className="text-xs text-muted-foreground">
                    Exchange rate: {theResponse?.rate?.toFixed(4) || "0.0000"}
                </small>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
        </>
    );
}