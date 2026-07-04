import { useEffect, useCallback } from "react";
import { useSettings } from "./use-settings";
import { useQuery } from "@tanstack/react-query";

export function usePrayerNotifications() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const getNotificationMessage = useCallback((prayerName: string) => {
    const labels: Record<string, { ar: string; en: string }> = {
      fajr: { ar: "حان الآن موعد صلاة الفجر", en: "It's time for Fajr prayer" },
      dhuhr: { ar: "حان الآن موعد صلاة الظهر", en: "It's time for Dhuhr prayer" },
      asr: { ar: "حان الآن موعد صلاة العصر", en: "It's time for Asr prayer" },
      maghrib: { ar: "حان الآن موعد صلاة المغرب", en: "It's time for Maghrib prayer" },
      isha: { ar: "حان الآن موعد صلاة العشاء", en: "It's time for Isha prayer" },
    };
    const key = prayerName.toLowerCase();
    return isRtl ? labels[key]?.ar || prayerName : labels[key]?.en || prayerName;
  }, [isRtl]);

  const { data: location } = useQuery({
    queryKey: ["notification-location"],
    queryFn: async () => {
      return new Promise<{ lat: number; lng: number } | null>((resolve) => {
        if ("geolocation" in navigator) {
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
            () => resolve(null)
          );
        } else {
          resolve(null);
        }
      });
    },
    staleTime: Infinity,
  });

  const unixTime = Math.floor(Date.now() / 1000);
  const { data: timingsData } = useQuery({
    queryKey: ["prayer-timings-notifications", location?.lat, location?.lng],
    queryFn: async () => {
      if (!location) return null;
      const res = await fetch(`https://api.aladhan.com/v1/timings/${unixTime}?latitude=${location.lat}&longitude=${location.lng}&method=2`);
      const data = await res.json();
      return data.data;
    },
    enabled: !!location && settings.prayerNotifications.enabled,
    refetchInterval: 1000 * 60 * 60 * 6, // Refetch every 6 hours
  });

  useEffect(() => {
    if (!settings.prayerNotifications.enabled || !timingsData) return;

    const checkPrayers = () => {
      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();
      const currentS = now.getSeconds();

      const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
      
      prayers.forEach((prayer) => {
        const prayerKey = prayer.toLowerCase() as keyof typeof settings.prayerNotifications.prayers;
        if (!settings.prayerNotifications.prayers[prayerKey]) return;

        const timeStr = timingsData.timings[prayer];
        if (!timeStr) return;

        const [h, m] = timeStr.split(":").map(Number);

        // Check if it's exactly this minute and second 0
        if (currentH === h && currentM === m && currentS === 0) {
          if (Notification.permission === "granted") {
            new Notification(isRtl ? "نور القرآن" : "Noor Al-Quran", {
              body: getNotificationMessage(prayer),
              icon: "/favicon.svg",
            });
          }
        }
      });
    };

    const interval = setInterval(checkPrayers, 1000);
    return () => clearInterval(interval);
  }, [settings.prayerNotifications, timingsData, getNotificationMessage, isRtl]);
}
