import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSettings } from "@/hooks/use-settings";
import { ramadanStore } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MoonStar, Sun, Coffee, CheckCircle2, Circle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Ramadan() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  
  const currentYear = new Date().getFullYear();
  const [progress, setProgress] = useState(ramadanStore.get(currentYear));
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {} // silently fail, times just won't show
      );
    }
  }, []);

  const unixTime = Math.floor(Date.now() / 1000);
  const { data: timingsData, isLoading } = useQuery({
    queryKey: ["ramadan-timings", location?.lat, location?.lng, unixTime],
    queryFn: async () => {
      if (!location) return null;
      const res = await fetch(`https://api.aladhan.com/v1/timings/${unixTime}?latitude=${location.lat}&longitude=${location.lng}&method=2`);
      const data = await res.json();
      return data.data;
    },
    enabled: !!location,
  });

  const toggleJuz = (juz: number) => {
    const next = ramadanStore.toggleJuz(currentYear, juz);
    setProgress(next);
  };

  const completedCount = progress.completedJuz.length;
  const percentComplete = (completedCount / 30) * 100;

  // Assuming 30 days in Ramadan, rough estimate of pace
  // Real app might calc remaining days via Hijri date
  const estimatedDaysLeft = 30; // placeholder
  const juzPerDay = Math.ceil((30 - completedCount) / estimatedDaysLeft);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      
      {/* Header Card */}
      <Card className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-navy to-primary/80 text-primary-foreground p-8 md:p-12 shadow-2xl border-none">
        <div className="absolute inset-0 opacity-10 islamic-pattern mix-blend-overlay" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-sm font-medium border border-white/20">
              <MoonStar className="w-4 h-4 text-gold" />
              <span className="text-gold">{isRtl ? "رمضان مبارك" : "Ramadan Mubarak"}</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold font-arabic-ui">
              {isRtl ? "المركز الرمضاني" : "Ramadan Hub"}
            </h1>
            <p className="text-lg opacity-90 max-w-md mx-auto md:mx-0">
              {isRtl ? "تتبع ختمتك واعرف أوقات الصيام بسهولة" : "Track your Quran completion and fasting times"}
            </p>
          </div>
          
          <div className="flex gap-4">
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center min-w-[140px]">
              <Sun className="w-8 h-8 mx-auto mb-3 opacity-80" />
              <p className="text-sm opacity-80 font-medium">{isRtl ? "الإمساك (الفجر)" : "Suhoor Ends"}</p>
              <p className="text-2xl font-bold mt-1">
                {isLoading ? <Skeleton className="h-8 w-20 mx-auto" /> : timingsData?.timings?.Fajr || "--:--"}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center min-w-[140px]">
              <Coffee className="w-8 h-8 mx-auto mb-3 opacity-80" />
              <p className="text-sm opacity-80 font-medium">{isRtl ? "الإفطار (المغرب)" : "Iftar Time"}</p>
              <p className="text-2xl font-bold mt-1">
                {isLoading ? <Skeleton className="h-8 w-20 mx-auto" /> : timingsData?.timings?.Maghrib || "--:--"}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Tracker Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold font-arabic-ui">
            {isRtl ? "ختمة القرآن" : "Quran Khatmah"}
          </h2>
          <div className="text-right">
            <p className="text-3xl font-bold text-primary">{completedCount}/30</p>
            <p className="text-sm text-muted-foreground">{isRtl ? "جزء مكتمل" : "Juz Completed"}</p>
          </div>
        </div>

        <Card className="p-6 bg-card/50 backdrop-blur-sm border-border/50">
          <div className="mb-4 flex justify-between text-sm font-medium">
            <span>{isRtl ? "التقدم الإجمالي" : "Overall Progress"}</span>
            <span>{Math.round(percentComplete)}%</span>
          </div>
          <Progress value={percentComplete} className="h-4 bg-secondary" />
          
          {completedCount < 30 && (
            <p className="mt-4 text-sm text-muted-foreground text-center">
              {isRtl 
                ? `لختم القرآن، تحتاج إلى قراءة ${juzPerDay} أجزاء يومياً` 
                : `To finish in time, aim for ${juzPerDay} Juz per day`}
            </p>
          )}
        </Card>

        {/* 30 Juz Grid */}
        <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-10 gap-3">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((juz) => {
            const isCompleted = progress.completedJuz.includes(juz);
            return (
              <button
                key={juz}
                onClick={() => toggleJuz(juz)}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 ${
                  isCompleted 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105" 
                    : "bg-card hover:bg-secondary border border-border"
                }`}
              >
                <span className="font-bold text-lg font-arabic-ui">{juz}</span>
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <Circle className="w-5 h-5 opacity-20" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
