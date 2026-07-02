import { useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Info } from "lucide-react";

export default function Inheritance() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const [estateValue, setEstateValue] = useState<number>(0);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [spouseCount, setSpouseCount] = useState<number>(1); // Only matters if deceased is male
  const [sons, setSons] = useState<number>(0);
  const [daughters, setDaughters] = useState<number>(0);
  const [father, setFather] = useState<"yes" | "no">("no");
  const [mother, setMother] = useState<"yes" | "no">("no");

  const calculateShares = () => {
    if (estateValue <= 0) return [];
    
    let shares: { heir: string, fractionStr: string, percentage: number, amount: number }[] = [];
    let remainingFraction = 1.0;
    
    const hasChildren = sons > 0 || daughters > 0;

    // 1. Spouse Share
    if (gender === "male" && spouseCount > 0) {
      // Deceased is husband, survivors are wives
      const share = hasChildren ? 1/8 : 1/4;
      shares.push({
        heir: isRtl ? `زوجة (${spouseCount})` : `Wife/Wives (${spouseCount})`,
        fractionStr: hasChildren ? "1/8" : "1/4",
        percentage: share * 100,
        amount: estateValue * share
      });
      remainingFraction -= share;
    } else if (gender === "female" && spouseCount === 1) {
      // Deceased is wife, survivor is husband
      const share = hasChildren ? 1/4 : 1/2;
      shares.push({
        heir: isRtl ? "زوج" : "Husband",
        fractionStr: hasChildren ? "1/4" : "1/2",
        percentage: share * 100,
        amount: estateValue * share
      });
      remainingFraction -= share;
    }

    // 2. Parents
    let fatherShare = 0;
    if (mother === "yes") {
      // Simplified: Mother gets 1/6 if children exist, 1/3 if no children (ignoring siblings case for simplicity)
      const share = hasChildren ? 1/6 : 1/3;
      shares.push({
        heir: isRtl ? "أم" : "Mother",
        fractionStr: hasChildren ? "1/6" : "1/3",
        percentage: share * 100,
        amount: estateValue * share
      });
      remainingFraction -= share;
    }

    if (father === "yes") {
      if (hasChildren) {
        // Father gets 1/6 minimum
        fatherShare = 1/6;
        remainingFraction -= 1/6;
        shares.push({
          heir: isRtl ? "أب" : "Father",
          fractionStr: "1/6",
          percentage: fatherShare * 100,
          amount: estateValue * fatherShare
        });
      } else {
        // Father takes all remaining as residuary if no children
        fatherShare = remainingFraction;
        shares.push({
          heir: isRtl ? "أب (عصبة)" : "Father (Residuary)",
          fractionStr: "Residue",
          percentage: fatherShare * 100,
          amount: estateValue * fatherShare
        });
        remainingFraction = 0;
      }
    }

    // 3. Children (Residuary)
    if (hasChildren && remainingFraction > 0.001) {
      const totalParts = (sons * 2) + daughters;
      const partValue = remainingFraction / totalParts;
      
      if (sons > 0) {
        const sonsShare = partValue * 2 * sons;
        shares.push({
          heir: isRtl ? `أبناء ذكور (${sons})` : `Sons (${sons})`,
          fractionStr: `2 parts each`,
          percentage: sonsShare * 100,
          amount: estateValue * sonsShare
        });
      }
      if (daughters > 0) {
        const daughtersShare = partValue * daughters;
        shares.push({
          heir: isRtl ? `بنات (${daughters})` : `Daughters (${daughters})`,
          fractionStr: `1 part each`,
          percentage: daughtersShare * 100,
          amount: estateValue * daughtersShare
        });
      }
      remainingFraction = 0;
    }

    return shares;
  };

  const shares = calculateShares();

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="text-center space-y-2">
        <h1 className={`text-3xl font-bold text-gold ${isRtl ? 'font-arabic-ui' : ''}`}>
          {isRtl ? "المواريث (حاسبة الميراث)" : "Islamic Inheritance (Mirath)"}
        </h1>
        <p className="text-muted-foreground">
          {isRtl
            ? "دليل تعليمي مبسط لتوزيع التركات للحالات الشائعة"
            : "A simplified educational guide for common inheritance cases"}
        </p>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 p-4 rounded-xl flex gap-3 text-sm">
        <Info className="w-5 h-5 shrink-0" />
        <p>
          {isRtl 
            ? "تنبيه: علم المواريث معقد ويحتوي على حالات وحجب كثيرة. هذه الحاسبة هي غرض تعليمي للحالات الأساسية فقط ولا تعتبر فتوى شرعية. يرجى استشارة علماء مختصين لتوزيع التركة الفعلي."
            : "Disclaimer: Islamic inheritance law is highly complex with many edge cases and exclusions. This calculator is for educational purposes covering basic scenarios only and is NOT a legal or religious ruling. Please consult a qualified scholar for actual estate distribution."}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 shadow-lg space-y-6">
          <h2 className="text-xl font-semibold border-b pb-2">{isRtl ? "تفاصيل التركة والورثة" : "Estate & Heirs Details"}</h2>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>{isRtl ? "قيمة التركة الصافية (بعد الديون والوصية)" : "Net Estate Value (after debts & will)"}</Label>
              <Input type="number" min="0" value={estateValue || ""} onChange={(e) => setEstateValue(Number(e.target.value))} placeholder="100000" />
            </div>

            <div className="space-y-2">
              <Label>{isRtl ? "جنس المتوفى" : "Gender of Deceased"}</Label>
              <Select value={gender} onValueChange={(v: "male"|"female") => setGender(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">{isRtl ? "ذكر (زوج، أب...)" : "Male"}</SelectItem>
                  <SelectItem value="female">{isRtl ? "أنثى (زوجة، أم...)" : "Female"}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{gender === "male" ? (isRtl ? "عدد الزوجات على قيد الحياة" : "Surviving Wives") : (isRtl ? "هل الزوج على قيد الحياة؟" : "Surviving Husband")}</Label>
              {gender === "male" ? (
                <Input type="number" min="0" max="4" value={spouseCount} onChange={(e) => setSpouseCount(Number(e.target.value))} />
              ) : (
                <Select value={spouseCount.toString()} onValueChange={(v) => setSpouseCount(Number(v))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">{isRtl ? "نعم" : "Yes"}</SelectItem>
                    <SelectItem value="0">{isRtl ? "لا" : "No"}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{isRtl ? "عدد الأبناء (الذكور)" : "Number of Sons"}</Label>
                <Input type="number" min="0" value={sons} onChange={(e) => setSons(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <Label>{isRtl ? "عدد البنات" : "Number of Daughters"}</Label>
                <Input type="number" min="0" value={daughters} onChange={(e) => setDaughters(Number(e.target.value))} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{isRtl ? "هل الأب على قيد الحياة؟" : "Father Alive?"}</Label>
                <Select value={father} onValueChange={(v: "yes"|"no") => setFather(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">{isRtl ? "نعم" : "Yes"}</SelectItem>
                    <SelectItem value="no">{isRtl ? "لا" : "No"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{isRtl ? "هل الأم على قيد الحياة؟" : "Mother Alive?"}</Label>
                <Select value={mother} onValueChange={(v: "yes"|"no") => setMother(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">{isRtl ? "نعم" : "Yes"}</SelectItem>
                    <SelectItem value="no">{isRtl ? "لا" : "No"}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 shadow-lg space-y-6 flex flex-col">
          <h2 className="text-xl font-semibold border-b pb-2">{isRtl ? "توزيع الحصص" : "Share Distribution"}</h2>
          
          <div className="flex-1 flex flex-col justify-center">
            {estateValue <= 0 ? (
              <div className="text-center text-muted-foreground">
                <p>{isRtl ? "أدخل قيمة التركة لرؤية التوزيع" : "Enter estate value to see distribution"}</p>
              </div>
            ) : shares.length === 0 ? (
              <div className="text-center text-muted-foreground">
                <p>{isRtl ? "لا يوجد ورثة مستحقين في هذه الحالة المدخلة المبسطة." : "No eligible heirs in this simplified scenario."}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {shares.map((share, idx) => (
                  <div key={idx} className="bg-secondary/50 p-4 rounded-lg flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-lg">{share.heir}</h4>
                      <p className="text-sm text-muted-foreground">{share.fractionStr} • {share.percentage.toFixed(1)}%</p>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-xl text-emerald">
                        ${share.amount.toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
