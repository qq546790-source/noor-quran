import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Clock, CalendarDays, Search, Map, Sun, Moon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function PrayerTimes() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");

  const requestLocation = () => {
    setLocError(null);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => {
          setLocError("Location access denied. Please enter city manually.");
        }
      );
    } else {
      setLocError("Geolocation not supported.");
    }
  };

  useEffect(() => {
    requestLocation();
  }, []);

  const searchManualLocation = async () => {
    if (!city || !country) return;
    try {
      const res = await fetch(`https://api.aladhan.com/v1/cityInfo?city=${city}&country=${country}`);
      const data = await res.json();
      if (data.data) {
        setLocation({ lat: parseFloat(data.data.latitude), lng: parseFloat(data.data.longitude) });
        setLocError(null);
      } else {
        setLocError("City not found.");
      }
    } catch (e) {
      setLocError("Failed to find location.");
    }
  };

  const unixTime = Math.floor(Date.now() / 1000);
  const { data: timingsData, isLoading: isLoadingTimings } = useQuery({
    queryKey: ["prayer-timings", location?.lat, location?.lng, unixTime],
    queryFn: async () => {
      if (!location) return null;
      const res = await fetch(`https://api.aladhan.com/v1/timings/${unixTime}?latitude=${location.lat}&longitude=${location.lng}&method=2`);
      const data = await res.json();
      return data.data;
    },
    enabled: !!location,
  });

  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const prayers = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
  const prayerLabelsAr: Record<string, string> = {
    Fajr: "الفجر",
    Sunrise: "الشروق",
    Dhuhr: "الظهر",
    Asr: "العصر",
    Maghrib: "المغرب",
    Isha: "العشاء",
  };

  let nextPrayer = "";
  let timeToNext = "";
  
  if (timingsData) {
    const now = new Date();
    const currentMins = now.getHours() * 60 + now.getMinutes();
    
    let found = false;
    for (const p of prayers) {
      const pTime = timingsData.timings[p];
      if (pTime) {
        const [h, m] = pTime.split(":").map(Number);
        const pMins = h * 60 + m;
        if (pMins > currentMins) {
          nextPrayer = p;
          const diff = pMins - currentMins;
          const dh = Math.floor(diff / 60);
          const dm = diff % 60;
          timeToNext = `${dh}h ${dm}m`;
          found = true;
          break;
        }
      }
    }
    if (!found) {
      nextPrayer = "Fajr";
      const [h, m] = timingsData.timings["Fajr"].split(":").map(Number);
      const pMins = h * 60 + m + 24 * 60;
      const diff = pMins - currentMins;
      const dh = Math.floor(diff / 60);
      const dm = diff % 60;
      timeToNext = `${dh}h ${dm}m`;
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary font-arabic-ui">
            {isRtl ? "أوقات الصلاة" : "Prayer Times"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {isRtl ? "مواقيت الصلاة الدقيقة حسب موقعك" : "Accurate prayer times based on your location"}
          </p>
        </div>
      </div>

      {!location && !locError ? (
        <Card className="p-12 flex flex-col items-center justify-center text-center space-y-4">
          <MapPin className="w-12 h-12 text-primary animate-bounce" />
          <h2 className="text-xl font-semibold">{isRtl ? "تحديد الموقع..." : "Detecting Location..."}</h2>
        </Card>
      ) : locError && !location ? (
        <Card className="p-6 space-y-4 bg-card/80 backdrop-blur-md">
          <div className="text-destructive font-medium flex items-center gap-2">
            <Map className="w-5 h-5" />
            {locError}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Input placeholder={isRtl ? "المدينة" : "City"} value={city} onChange={(e) => setCity(e.target.value)} />
            <Input placeholder={isRtl ? "البلد" : "Country"} value={country} onChange={(e) => setCountry(e.target.value)} />
            <Button onClick={searchManualLocation} className="shrink-0 gap-2">
              <Search className="w-4 h-4" />
              {isRtl ? "بحث" : "Search"}
            </Button>
          </div>
          <Button variant="outline" onClick={requestLocation} className="w-full gap-2">
            <MapPin className="w-4 h-4" />
            {isRtl ? "المحاولة مرة أخرى" : "Try Again"}
          </Button>
        </Card>
      ) : isLoadingTimings ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
          </div>
        </div>
      ) : timingsData ? (
        <div className="space-y-6">
          <Card className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-navy text-primary-foreground p-8 shadow-xl border-none">
            <div className="absolute inset-0 opacity-10 islamic-pattern mix-blend-overlay" />
            <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="text-center md:text-left space-y-2">
                <div className="text-sm font-medium opacity-80 flex items-center justify-center md:justify-start gap-2">
                  <CalendarDays className="w-4 h-4" />
                  <span>
                    {timingsData.date.hijri.day} {timingsData.date.hijri.month.ar} {timingsData.date.hijri.year} • {timingsData.date.gregorian.date}
                  </span>
                </div>
                <h2 className="text-5xl font-bold font-arabic-ui">
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </h2>
                <p className="text-lg opacity-90 flex items-center justify-center md:justify-start gap-2">
                  <MapPin className="w-4 h-4" />
                  {timingsData.meta.timezone}
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 text-center min-w-[200px] border border-white/20">
                <p className="text-sm font-medium opacity-80 mb-2">
                  {isRtl ? "الصلاة القادمة" : "Next Prayer"}
                </p>
                <div className="text-3xl font-bold font-arabic-ui text-gold mb-1">
                  {isRtl ? prayerLabelsAr[nextPrayer] : nextPrayer}
                </div>
                <p className="text-lg font-medium">
                  {isRtl ? "بعد" : "in"} {timeToNext}
                </p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {prayers.map((prayer) => {
              const isNext = prayer === nextPrayer;
              return (
                <Card 
                  key={prayer}
                  className={`p-6 flex flex-col items-center justify-center gap-3 transition-all ${
                    isNext 
                      ? "ring-2 ring-primary bg-primary/5 shadow-lg scale-105 z-10" 
                      : "bg-card/80 backdrop-blur-sm border-border/50 hover:bg-secondary/50"
                  }`}
                >
                  <div className={`text-lg font-bold font-arabic-ui ${isNext ? "text-primary" : "text-foreground"}`}>
                    {isRtl ? prayerLabelsAr[prayer] : prayer}
                  </div>
                  <div className="text-2xl font-semibold tracking-tight text-foreground">
                    {timingsData.timings[prayer]}
                  </div>
                  {isNext && (
                    <div className="absolute -top-3 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full shadow-sm">
                      {isRtl ? "القادمة" : "NEXT"}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
