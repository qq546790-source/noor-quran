import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, MapPin, Compass, Clock, Sun, Moon } from "lucide-react";
import { DailyVerseModal } from "@/components/daily-verse-modal";

export default function Home() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  // Daily Verse (Randomized by day of year)
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  const verseNumber = (dayOfYear % 6236) + 1; // 6236 ayahs in Quran

  const { data: dailyVerse, isLoading } = useQuery({
    queryKey: ["daily-verse", verseNumber],
    queryFn: async () => {
      const res = await fetch(`https://api.alquran.cloud/v1/ayah/${verseNumber}/editions/quran-uthmani,${settings.translation}`);
      const data = await res.json();
      return {
        arabic: data.data[0],
        translation: data.data[1]
      };
    }
  });

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/90 to-navy text-primary-foreground p-8 md:p-12 shadow-2xl">
        <div className="absolute inset-0 opacity-10 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAgMGwyMCAyMC0yMCAyMEwwIDIweiIgZmlsbD0iI2ZmZiIgZmlsbC1vcGFjaXR5PSIwLjUiIGZpbGwtcnVsZT0iZXZlbm9kZCIvPjwvc3ZnPg==')] mix-blend-overlay" />
        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-foreground/20 backdrop-blur-md text-sm font-medium">
            <Sun className="w-4 h-4" />
            <span>{isRtl ? "آية اليوم" : "Ayah of the Day"}</span>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-12 w-3/4 bg-primary-foreground/20" />
              <Skeleton className="h-4 w-1/2 bg-primary-foreground/20" />
            </div>
          ) : dailyVerse ? (
            <div className="space-y-4">
              <p className="text-3xl md:text-5xl font-quran leading-loose" dir="rtl">
                {dailyVerse.arabic.text}
              </p>
              <p className="text-lg md:text-xl opacity-90 font-medium">
                {dailyVerse.translation.text}
              </p>
              <p className="text-sm opacity-75">
                {dailyVerse.arabic.surah.name} • {isRtl ? `الآية ${dailyVerse.arabic.numberInSurah}` : `Ayah ${dailyVerse.arabic.numberInSurah}`}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { href: "/quran", icon: BookOpen, labelAr: "القرآن الكريم", labelEn: "Read Quran", color: "text-emerald" },
          { href: "/prayer-times", icon: Clock, labelAr: "أوقات الصلاة", labelEn: "Prayer Times", color: "text-gold" },
          { href: "/qibla", icon: Compass, labelAr: "اتجاه القبلة", labelEn: "Qibla Direction", color: "text-blue-500" },
          { href: "/tasbih", icon: MapPin, labelAr: "السبحة", labelEn: "Tasbih", color: "text-purple-500" },
        ].map((action) => (
          <Link key={action.href} href={action.href}>
            <Card className="p-6 flex flex-col items-center justify-center text-center gap-4 hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer border-border/50 bg-card/50 backdrop-blur-sm">
              <div className={`p-4 rounded-full bg-secondary/50 ${action.color}`}>
                <action.icon className="w-8 h-8" />
              </div>
              <span className={`font-semibold ${isRtl ? "font-arabic-ui text-lg" : ""}`}>
                {isRtl ? action.labelAr : action.labelEn}
              </span>
            </Card>
          </Link>
        ))}
      </div>

      <DailyVerseModal />
    </div>
  );
}
