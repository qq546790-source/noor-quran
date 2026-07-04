import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useSettings } from "@/hooks/use-settings";
import { khatmaStore, KhatmaPlan } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { BookOpen, Calendar, CheckCircle2, RotateCcw, Target, TrendingUp } from "lucide-react";

const PRESETS = [
  { days: 30, labelAr: "شهر واحد", labelEn: "1 month" },
  { days: 60, labelAr: "شهران", labelEn: "2 months" },
  { days: 90, labelAr: "3 أشهر", labelEn: "3 months" },
  { days: 365, labelAr: "سنة واحدة", labelEn: "1 year" },
];

export default function Khatma() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const [plan, setPlan] = useState<KhatmaPlan | null>(null);
  const [customDays, setCustomDays] = useState("60");

  useEffect(() => {
    setPlan(khatmaStore.get());
  }, []);

  const handleCreate = (days: number) => {
    if (!days || days < 1) {
      toast.error(isRtl ? "الرجاء إدخال عدد أيام صحيح" : "Please enter a valid number of days");
      return;
    }
    const created = khatmaStore.create(days);
    setPlan(created);
    toast.success(isRtl ? "تم إنشاء خطة ختمتك" : "Your Khatma plan has been created");
  };

  const handleMarkToday = () => {
    if (!plan) return;
    const updated = khatmaStore.markTodayDone(plan.lastCompletedSurah, plan.lastCompletedAyah);
    setPlan(updated);
    toast.success(isRtl ? "أحسنت! تم تسجيل قراءة اليوم" : "Well done! Today's reading recorded");
  };

  const handleReset = () => {
    khatmaStore.reset();
    setPlan(null);
  };

  if (!plan) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500 pb-8">
        <div>
          <h1 className={`text-3xl font-bold ${isRtl ? "font-arabic-ui" : ""}`}>
            {isRtl ? "خطة ختمة مخصصة" : "Custom Khatma Plan"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isRtl
              ? "اختر المدة التي تريد إتمام ختمة القرآن الكريم خلالها"
              : "Choose how long you want to take to complete reading the whole Quran"}
          </p>
        </div>

        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {PRESETS.map((preset) => (
              <button
                key={preset.days}
                onClick={() => handleCreate(preset.days)}
                className="p-5 rounded-xl border border-border/50 bg-secondary/30 hover:bg-secondary/60 transition-colors text-center space-y-1"
              >
                <p className="text-2xl font-bold text-primary">{preset.days}</p>
                <p className="text-sm text-muted-foreground">
                  {isRtl ? preset.labelAr : preset.labelEn}
                </p>
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-border/50 space-y-3">
            <Label>{isRtl ? "أو حدد عدد أيام مخصص" : "Or set a custom number of days"}</Label>
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                value={customDays}
                onChange={(e) => setCustomDays(e.target.value)}
              />
              <Button onClick={() => handleCreate(Number(customDays))}>
                {isRtl ? "إنشاء الخطة" : "Create Plan"}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const progressPercent = khatmaStore.getProgressPercent(plan);
  const daysElapsed = khatmaStore.getDaysElapsed(plan);
  const today = new Date().toISOString().slice(0, 10);
  const doneToday = plan.completedDays.includes(today);
  const daysRemaining = Math.max(0, plan.totalDays - daysElapsed);

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500 pb-8">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className={`text-3xl font-bold ${isRtl ? "font-arabic-ui" : ""}`}>
            {isRtl ? "خطة ختمتي" : "My Khatma Plan"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isRtl
              ? `خطة ${plan.totalDays} يوم — ${plan.dailyTargetPages} صفحة يومياً`
              : `${plan.totalDays}-day plan — ${plan.dailyTargetPages} pages/day`}
          </p>
        </div>
        <Button variant="outline" onClick={handleReset} className="gap-2">
          <RotateCcw className="w-4 h-4" />
          {isRtl ? "خطة جديدة" : "New Plan"}
        </Button>
      </div>

      <Card className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/90 to-primary/70 text-primary-foreground p-8 shadow-xl border-none">
        <div className="absolute inset-0 opacity-10 islamic-pattern mix-blend-overlay" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm opacity-90">{isRtl ? "التقدم الكلي" : "Overall progress"}</span>
            <span className="text-2xl font-bold">{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} className="h-3 bg-white/20" />
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="text-center">
              <p className="text-xl font-bold">{daysElapsed}</p>
              <p className="text-xs opacity-80">{isRtl ? "يوم مضى" : "days elapsed"}</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold">{daysRemaining}</p>
              <p className="text-xs opacity-80">{isRtl ? "يوم متبقي" : "days left"}</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold">{plan.completedDays.length}</p>
              <p className="text-xs opacity-80">{isRtl ? "أيام مكتملة" : "days completed"}</p>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
            <Target className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold">
              {isRtl ? `هدف اليوم: ${plan.dailyTargetPages} صفحة` : `Today's goal: ${plan.dailyTargetPages} pages`}
            </p>
            <p className="text-sm text-muted-foreground">
              {doneToday
                ? isRtl ? "أتممت القراءة اليوم" : "You've completed today's reading"
                : isRtl ? "لم تُسجّل قراءة اليوم بعد" : "Not yet recorded today"}
            </p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none gap-2" asChild>
            <Link href="/quran">
              <BookOpen className="w-4 h-4" />
              {isRtl ? "متابعة القراءة" : "Continue Reading"}
            </Link>
          </Button>
          <Button className="flex-1 md:flex-none gap-2" onClick={handleMarkToday} disabled={doneToday}>
            <CheckCircle2 className="w-4 h-4" />
            {doneToday ? (isRtl ? "تم" : "Done") : (isRtl ? "سجّل اليوم" : "Mark Today")}
          </Button>
        </div>
      </Card>

      <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50">
        <div className="flex items-center gap-3 mb-4">
          <Calendar className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold">{isRtl ? "سجل الأيام" : "Day Log"}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {plan.completedDays.length === 0 ? (
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              {isRtl ? "لم تُسجّل أي أيام بعد" : "No days recorded yet"}
            </p>
          ) : (
            plan.completedDays
              .slice()
              .reverse()
              .map((day) => (
                <span
                  key={day}
                  className="px-3 py-1.5 rounded-full text-xs bg-primary/10 text-primary border border-primary/20"
                >
                  {day}
                </span>
              ))
          )}
        </div>
      </Card>
    </div>
  );
}
