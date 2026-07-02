import { useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function Zakat() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const [goldPrice, setGoldPrice] = useState<number>(65); // Default approx price per gram in USD
  const [cash, setCash] = useState<number>(0);
  const [bank, setBank] = useState<number>(0);
  const [goldValue, setGoldValue] = useState<number>(0);
  const [business, setBusiness] = useState<number>(0);
  const [debtsOwedToMe, setDebtsOwedToMe] = useState<number>(0);
  const [debtsIOwe, setDebtsIOwe] = useState<number>(0);

  const nisabGoldGrams = 87.48;
  const nisabValue = nisabGoldGrams * goldPrice;

  const totalAssets = cash + bank + goldValue + business + debtsOwedToMe;
  const netWealth = totalAssets - debtsIOwe;
  const isEligible = netWealth >= nisabValue;
  const zakatDue = isEligible ? netWealth * 0.025 : 0;

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500 max-w-2xl mx-auto">
      <div className="text-center space-y-2">
        <h1 className={`text-3xl font-bold text-emerald ${isRtl ? 'font-arabic-ui' : ''}`}>
          {isRtl ? "حاسبة الزكاة" : "Zakat Calculator"}
        </h1>
        <p className="text-muted-foreground">
          {isRtl
            ? "احسب زكاة مالك بسهولة وفق النصاب الحالي"
            : "Calculate your due Zakat easily based on current Nisab"}
        </p>
      </div>

      <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 shadow-xl space-y-6">
        <div className="p-4 bg-primary/5 rounded-xl border border-primary/20 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="font-semibold text-lg">{isRtl ? "النصاب (مقدر بالذهب)" : "Nisab (Gold standard)"}</h3>
            <p className="text-sm text-muted-foreground">
              {isRtl ? "87.48 جرام ذهب عيار 24" : "87.48 grams of 24K gold"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Label>{isRtl ? "سعر الجرام:" : "Price/Gram:"}</Label>
            <div className="relative w-24">
              <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">$</span>
              <Input 
                type="number" 
                className="pl-7 bg-background" 
                value={goldPrice || ""} 
                onChange={(e) => setGoldPrice(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-lg border-b pb-2">{isRtl ? "الأصول والممتلكات" : "Assets & Wealth"}</h3>
          
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{isRtl ? "النقد المتوفر" : "Cash on hand"}</Label>
              <Input type="number" min="0" value={cash || ""} onChange={(e) => setCash(Number(e.target.value))} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>{isRtl ? "الأرصدة البنكية" : "Bank savings"}</Label>
              <Input type="number" min="0" value={bank || ""} onChange={(e) => setBank(Number(e.target.value))} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>{isRtl ? "قيمة الذهب/الفضة" : "Gold/Silver value"}</Label>
              <Input type="number" min="0" value={goldValue || ""} onChange={(e) => setGoldValue(Number(e.target.value))} placeholder="0" />
            </div>
            <div className="space-y-2">
              <Label>{isRtl ? "الأصول التجارية والمخزون" : "Business assets/Inventory"}</Label>
              <Input type="number" min="0" value={business || ""} onChange={(e) => setBusiness(Number(e.target.value))} placeholder="0" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>{isRtl ? "الديون المرجوة (أموالك عند الآخرين)" : "Debts owed to you (expected to be paid)"}</Label>
              <Input type="number" min="0" value={debtsOwedToMe || ""} onChange={(e) => setDebtsOwedToMe(Number(e.target.value))} placeholder="0" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-lg border-b pb-2 text-destructive">{isRtl ? "الخصوم والديون" : "Liabilities & Debts"}</h3>
          <div className="space-y-2">
            <Label>{isRtl ? "الديون التي عليك سدادها حالاً" : "Debts you owe (due immediately)"}</Label>
            <Input type="number" min="0" value={debtsIOwe || ""} onChange={(e) => setDebtsIOwe(Number(e.target.value))} placeholder="0" />
          </div>
        </div>

        <Separator className="my-6" />

        <div className="bg-secondary/30 p-6 rounded-2xl space-y-4">
          <div className="flex justify-between text-sm">
            <span>{isRtl ? "إجمالي الأصول:" : "Total Assets:"}</span>
            <span className="font-mono">${totalAssets.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-destructive">
            <span>{isRtl ? "الديون المخصومة:" : "Minus Debts:"}</span>
            <span className="font-mono">-${debtsIOwe.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-medium pt-2 border-t">
            <span>{isRtl ? "صافي الثروة:" : "Net Wealth:"}</span>
            <span className="font-mono">${netWealth.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground pb-4 border-b">
            <span>{isRtl ? "قيمة النصاب الحالية:" : "Current Nisab Value:"}</span>
            <span className="font-mono">${nisabValue.toFixed(2)}</span>
          </div>

          <div className="pt-2">
            {isEligible ? (
              <div className="text-center space-y-2">
                <p className="text-emerald font-semibold">
                  {isRtl ? "ثروتك بلغت النصاب. الزكاة واجبة (2.5%)" : "Your wealth reached Nisab. Zakat is due (2.5%)"}
                </p>
                <div className="text-4xl font-bold text-emerald font-mono">
                  ${zakatDue.toFixed(2)}
                </div>
              </div>
            ) : (
               <div className="text-center space-y-2 text-muted-foreground">
                <p>
                  {isRtl ? "ثروتك لم تبلغ النصاب. لا تجب عليك الزكاة حالياً." : "Your wealth is below Nisab. No Zakat is due currently."}
                </p>
                <div className="text-2xl font-bold font-mono">
                  $0.00
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
