import { useEffect } from "react";
import { useSettings } from "./use-settings";
import { dailyHadithStore } from "@/lib/storage";
import { getCollection } from "@/lib/hadith-api";

// Fires a single local browser notification per day with a real hadith
// (from the 40 Nawawi collection, deterministically chosen by day-of-year)
// when the user has enabled daily hadith notifications in Settings.
export function useDailyHadithNotification() {
  const { settings } = useSettings();

  useEffect(() => {
    if (!settings.dailyHadithNotifications) return;
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
    if (!dailyHadithStore.shouldShowToday()) return;

    let cancelled = false;

    getCollection("nawawi40")
      .then((data) => {
        if (cancelled || data.hadiths.length === 0) return;
        const dayOfYear = Math.floor(
          (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24),
        );
        const hadith = data.hadiths[dayOfYear % data.hadiths.length];
        new Notification("حديث اليوم | Hadith of the Day", {
          body: hadith.text.length > 180 ? `${hadith.text.slice(0, 180)}…` : hadith.text,
          icon: "/favicon.svg",
        });
        dailyHadithStore.markShown("nawawi40", hadith.hadithnumber);
      })
      .catch(() => {
        // Silently ignore — matches the app's existing pattern of not
        // surfacing third-party API flakiness as a hard error.
      });

    return () => {
      cancelled = true;
    };
  }, [settings.dailyHadithNotifications]);
}
