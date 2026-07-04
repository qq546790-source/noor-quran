import { useSettings } from "@/hooks/use-settings";
import { usePrayerNotifications } from "@/hooks/use-prayer-notifications";
import { useDailyHadithNotification } from "@/hooks/use-daily-hadith-notification";
import { Link, useLocation } from "wouter";
import { useUser, UserButton } from "@clerk/react";
import { Home, BookOpen, Compass, Clock, Settings, Search, Heart, CircleDot, MoonStar, BrainCircuit, BarChart3, Users, CalendarCheck, LogIn, ScrollText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

const navItems = [
  { href: "/", labelEn: "Home", labelAr: "الرئيسية", icon: Home },
  { href: "/quran", labelEn: "Quran", labelAr: "القرآن", icon: BookOpen },
  { href: "/search", labelEn: "Search", labelAr: "بحث", icon: Search },
  { href: "/prayer-times", labelEn: "Prayer", labelAr: "الصلاة", icon: Clock },
  { href: "/qibla", labelEn: "Qibla", labelAr: "القبلة", icon: Compass },
  { href: "/khatma", labelEn: "Khatma", labelAr: "الختمة", icon: CalendarCheck },
  { href: "/hadith", labelEn: "Hadith", labelAr: "الحديث", icon: ScrollText },
  { href: "/memorization", labelEn: "Memorization", labelAr: "الحفظ", icon: BrainCircuit },
  { href: "/stats", labelEn: "Stats", labelAr: "الإحصائيات", icon: BarChart3 },
  { href: "/tasbih", labelEn: "Tasbih", labelAr: "تسبيح", icon: CircleDot },
  { href: "/asma-ul-husna", labelEn: "99 Names", labelAr: "أسماء الله", icon: MoonStar },
  { href: "/bookmarks", labelEn: "Bookmarks", labelAr: "المحفوظات", icon: Heart },
  { href: "/community", labelEn: "Community", labelAr: "المجتمع", icon: Users },
  { href: "/settings", labelEn: "Settings", labelAr: "الإعدادات", icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  usePrayerNotifications();
  useDailyHadithNotification();
  const [location] = useLocation();
  const { isSignedIn, isLoaded } = useUser();

  const isRtl = settings.language === "ar";

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background islamic-pattern transition-colors duration-300">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-x bg-card/80 backdrop-blur-md">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/25 ring-1 ring-white/10">
            <Sparkles className="w-5 h-5" strokeWidth={2} />
          </div>
          <h1 className="text-lg font-bold font-arabic-ui text-foreground leading-tight">
            <span className="block">نور القرآن</span>
            <span className="block text-[11px] font-medium tracking-wide text-muted-foreground font-sans">
              Noor Al-Quran
            </span>
          </h1>
        </div>
        <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pb-4">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ease-out cursor-pointer ${
                  isActive
                    ? "gradient-primary text-primary-foreground shadow-md shadow-primary/25 scale-[1.02]"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground hover:translate-x-0.5"
                }`}>
                  <item.icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                  <span className={`text-sm font-medium ${isRtl ? "font-arabic-ui" : ""}`}>
                    {isRtl ? item.labelAr : item.labelEn}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border/50">
          {!isLoaded ? null : isSignedIn ? (
            <div className="flex items-center gap-3">
              <UserButton />
              <span className={`text-sm text-muted-foreground ${isRtl ? "font-arabic-ui" : ""}`}>
                {isRtl ? "حسابي" : "My account"}
              </span>
            </div>
          ) : (
            <Button variant="outline" className="w-full gap-2" asChild>
              <Link href="/sign-in">
                <LogIn className="w-4 h-4" />
                {isRtl ? "تسجيل الدخول" : "Sign In"}
              </Link>
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-0 h-[100dvh] overflow-y-auto">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b bg-card/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground shadow-sm shadow-primary/25 ring-1 ring-white/10">
              <Sparkles className="w-4 h-4" strokeWidth={2} />
            </div>
            <h1 className="text-sm font-bold font-arabic-ui text-foreground leading-tight">
              <span className="block">نور القرآن</span>
              <span className="block text-[9px] font-medium tracking-wide text-muted-foreground font-sans">
                Noor Al-Quran
              </span>
            </h1>
          </div>
        </header>
        
        <div className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-card/90 backdrop-blur-xl z-50 px-2 py-2 flex items-center justify-around">
        {navItems.slice(0, 5).map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-200 ease-out ${
                isActive ? "text-primary-foreground gradient-primary shadow-md shadow-primary/25 -translate-y-0.5" : "text-muted-foreground"
              }`}>
                <item.icon className="w-5 h-5" strokeWidth={2} />
                <span className={`text-[10px] font-medium ${isRtl ? "font-arabic-ui" : ""}`}>
                  {isRtl ? item.labelAr : item.labelEn}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
