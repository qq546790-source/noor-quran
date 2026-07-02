import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Compass as CompassIcon, MapPin, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Qibla() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locError, setLocError] = useState<string | null>(null);
  const [qiblaDir, setQiblaDir] = useState<number | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [hasOrientation, setHasOrientation] = useState<boolean>(false);

  const requestLocation = () => {
    setLocError(null);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          fetchQibla(pos.coords.latitude, pos.coords.longitude);
        },
        (err) => {
          setLocError("Location access denied.");
        }
      );
    } else {
      setLocError("Geolocation not supported.");
    }
  };

  const fetchQibla = async (lat: number, lng: number) => {
    try {
      const res = await fetch(`https://api.aladhan.com/v1/qibla/${lat}/${lng}`);
      const data = await res.json();
      setQiblaDir(data.data.direction);
    } catch (e) {
      setLocError("Failed to fetch Qibla direction.");
    }
  };

  useEffect(() => {
    requestLocation();
  }, []);

  const startCompass = () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      (DeviceOrientationEvent as any).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            window.addEventListener('deviceorientationabsolute', handleOrientation, true);
          } else {
            setLocError("Compass permission denied.");
          }
        })
        .catch(console.error);
    } else {
      window.addEventListener('deviceorientationabsolute', handleOrientation, true);
      // fallback
      window.addEventListener('deviceorientation', handleOrientation, true);
    }
  };

  const handleOrientation = (event: DeviceOrientationEvent) => {
    let alpha = null;
    if ((event as any).webkitCompassHeading) {
      alpha = (event as any).webkitCompassHeading;
    } else if (event.alpha !== null) {
      alpha = 360 - event.alpha;
    }
    
    if (alpha !== null) {
      setHeading(alpha);
      setHasOrientation(true);
    }
  };

  useEffect(() => {
    startCompass();
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, true);
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  const compassRotation = heading !== null && qiblaDir !== null ? qiblaDir - heading : qiblaDir || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-2xl mx-auto pb-12">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary font-arabic-ui">
          {isRtl ? "اتجاه القبلة" : "Qibla Direction"}
        </h1>
        <p className="text-muted-foreground">
          {isRtl ? "تحديد اتجاه الكعبة المشرفة بدقة" : "Find the exact direction of the Holy Kaaba"}
        </p>
      </div>

      {locError ? (
        <Card className="p-6 border-destructive/50 bg-destructive/10 text-destructive flex items-center gap-4">
          <AlertCircle className="w-6 h-6 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">{locError}</p>
            <p className="text-sm opacity-80">
              {isRtl ? "يرجى السماح بالوصول إلى الموقع للحصول على اتجاه القبلة." : "Please allow location access to get the Qibla direction."}
            </p>
          </div>
          <Button variant="outline" onClick={requestLocation}>
            {isRtl ? "حاول مرة أخرى" : "Try Again"}
          </Button>
        </Card>
      ) : !qiblaDir ? (
        <Card className="p-12 flex flex-col items-center justify-center space-y-4">
          <Skeleton className="w-64 h-64 rounded-full" />
          <div className="text-lg font-medium text-muted-foreground">
            {isRtl ? "جاري تحديد القبلة..." : "Locating Qibla..."}
          </div>
        </Card>
      ) : (
        <div className="flex flex-col items-center space-y-12">
          <div className="relative w-72 h-72 md:w-96 md:h-96">
            {/* Compass Base */}
            <div className="absolute inset-0 rounded-full border-4 border-primary/20 bg-card shadow-2xl flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 opacity-10 islamic-pattern" />
              
              {/* Markers */}
              <div className="absolute inset-4 rounded-full border border-border/50"></div>
              <div className="absolute top-2 text-sm font-bold text-muted-foreground">N</div>
              <div className="absolute bottom-2 text-sm font-bold text-muted-foreground">S</div>
              <div className="absolute right-2 text-sm font-bold text-muted-foreground">E</div>
              <div className="absolute left-2 text-sm font-bold text-muted-foreground">W</div>

              {/* Rotating Arrow */}
              <div 
                className="absolute inset-0 flex items-center justify-center transition-transform duration-300 ease-out"
                style={{ 
                  transform: `rotate(${hasOrientation ? compassRotation : qiblaDir}deg)`
                }}
              >
                <div className="relative w-full h-full">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[80%] flex flex-col items-center">
                    <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-b-[40px] border-l-transparent border-r-transparent border-b-primary drop-shadow-md" />
                    <div className="w-1 h-full bg-primary/20" />
                    <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[40px] border-l-transparent border-r-transparent border-t-muted drop-shadow-md" />
                  </div>
                </div>
              </div>
              
              {/* Center Dot */}
              <div className="absolute w-4 h-4 bg-primary rounded-full shadow-md border-2 border-background z-10" />
            </div>
          </div>

          <Card className="w-full p-6 text-center space-y-4 bg-card/80 backdrop-blur-md">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-widest font-semibold mb-1">
                {isRtl ? "زاوية القبلة" : "Qibla Angle"}
              </p>
              <p className="text-5xl font-bold font-arabic-ui text-foreground">
                {Math.round(qiblaDir)}°
              </p>
            </div>
            
            {!hasOrientation && (
              <div className="p-3 bg-secondary/50 rounded-lg text-sm text-muted-foreground">
                {isRtl 
                  ? "لا يمكن الوصول إلى بوصلة الجهاز. القوس أعلاه يوضح الزاوية بالنسبة للشمال الحقيقي." 
                  : "Device compass not available. The arrow shows the angle relative to true North."}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
