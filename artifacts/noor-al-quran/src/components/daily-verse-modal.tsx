import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSettings } from "@/hooks/use-settings";
import { dailyVerseStore } from "@/lib/storage";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Share2, BookOpen } from "lucide-react";
import { Link } from "wouter";

export function DailyVerseModal() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const [isOpen, setIsOpen] = useState(false);

  // Daily Verse (Randomized by day of year)
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      1000 /
      60 /
      60 /
      24,
  );
  const verseNumber = (dayOfYear % 6236) + 1;

  const { data: dailyVerse, isLoading } = useQuery({
    queryKey: ["daily-verse-modal", verseNumber],
    queryFn: async () => {
      const res = await fetch(
        `https://api.alquran.cloud/v1/ayah/${verseNumber}/editions/quran-uthmani,${settings.translation}`,
      );
      const data = await res.json();
      return {
        arabic: data.data[0],
        translation: data.data[1],
      };
    },
    enabled: isOpen || dailyVerseStore.shouldShowToday(),
  });

  useEffect(() => {
    if (dailyVerseStore.shouldShowToday()) {
      setIsOpen(true);
    }
  }, []);

  const handleClose = () => {
    if (dailyVerse) {
      dailyVerseStore.markShown(
        dailyVerse.arabic.surah.number,
        dailyVerse.arabic.numberInSurah,
      );
    }
    setIsOpen(false);
  };

  const handleShare = async () => {
    if (!dailyVerse) return;
    const text = `${dailyVerse.arabic.text}\n\n${dailyVerse.translation.text}\n\n${dailyVerse.arabic.surah.name} (${dailyVerse.arabic.numberInSurah})`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: isRtl ? "آية اليوم" : "Daily Ayah",
          text: text,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      await navigator.clipboard.writeText(text);
      alert(isRtl ? "تم النسخ إلى الحافظة" : "Copied to clipboard");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md md:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-primary">
            {isRtl ? "آية اليوم" : "Daily Ayah"}
          </DialogTitle>
          <DialogDescription className="text-center">
            {isRtl
              ? "تدبر في آية من كتاب الله اليوم"
              : "Reflect on a verse from the Book of Allah today"}
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-3/4 mx-auto" />
            </div>
          ) : dailyVerse ? (
            <div className="space-y-6 text-center">
              <p
                className="text-2xl md:text-3xl font-quran leading-loose"
                dir="rtl"
              >
                {dailyVerse.arabic.text}
              </p>
              <div className="space-y-2">
                <p className="text-lg opacity-90 font-medium">
                  {dailyVerse.translation.text}
                </p>
                <p className="text-sm text-muted-foreground">
                  {dailyVerse.arabic.surah.name} •{" "}
                  {isRtl
                    ? `الآية ${dailyVerse.arabic.numberInSurah}`
                    : `Ayah ${dailyVerse.arabic.numberInSurah}`}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter className="flex-row gap-2 sm:justify-center">
          <Button
            variant="outline"
            className="flex-1 gap-2"
            onClick={handleShare}
          >
            <Share2 className="w-4 h-4" />
            {isRtl ? "مشاركة" : "Share"}
          </Button>
          <Link
            href={`/quran?surah=${dailyVerse?.arabic.surah.number}&ayah=${dailyVerse?.arabic.numberInSurah}`}
            className="flex-1"
          >
            <Button className="w-full gap-2" onClick={handleClose}>
              <BookOpen className="w-4 h-4" />
              {isRtl ? "قراءة في المصحف" : "Open in Quran"}
            </Button>
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
