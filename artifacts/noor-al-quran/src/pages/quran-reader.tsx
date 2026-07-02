import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerTrigger } from "@/components/ui/drawer";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Pause, Download, ChevronLeft, ChevronRight, Bookmark, BookmarkCheck, BookOpen, MessageSquare, Plus, Minus } from "lucide-react";
import { bookmarksStore, notesStore, historyStore } from "@/lib/storage";

interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean | object;
}

interface AudioAyah extends Ayah {
  audio: string;
  audioSecondary: string[];
}

export default function QuranReader({ params }: { params: { surahNumber: string } }) {
  const surahNumber = parseInt(params.surahNumber, 10);
  const { settings, updateSettings } = useSettings();
  const isRtl = settings.language === "ar";
  
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [showTranslation, setShowTranslation] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [bookmarks, setBookmarks] = useState(bookmarksStore.getAll());
  const [notes, setNotes] = useState(notesStore.getAll());
  
  // Settings values
  const fontSize = settings.quranFontSize || 24;
  const translationEdition = settings.translation || "en.sahih";
  const audioEdition = settings.reciter || "ar.alafasy";
  const tafsirEdition = settings.tafsir || 1;

  const { data: surahData, isLoading } = useQuery({
    queryKey: ["surah", surahNumber, translationEdition, audioEdition],
    queryFn: async () => {
      // Fetch Arabic
      const arabicRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`);
      const arabicJson = await arabicRes.json();
      
      // Fetch Translation
      const transRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/${translationEdition}`);
      const transJson = await transRes.json();
      
      // Fetch Audio
      const audioRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/${audioEdition}`);
      const audioJson = await audioRes.json();

      return {
        arabic: arabicJson.data,
        translation: transJson.data,
        audio: audioJson.data
      };
    },
  });

  const { data: tafsirList } = useQuery({
    queryKey: ["tafsirs"],
    queryFn: async () => {
      const res = await fetch("https://api.quran-tafseer.com/tafseer");
      return res.json();
    }
  });

  // Record history when surah loads
  useEffect(() => {
    if (surahData?.arabic) {
      historyStore.record({
        surahNumber: surahData.arabic.number,
        surahName: surahData.arabic.name,
        ayahNumber: 1
      });
    }
  }, [surahData?.arabic]);

  const togglePlay = (ayahIndex: number, audioUrl: string) => {
    if (playingAyah === ayahIndex) {
      audioRef.current?.pause();
      setPlayingAyah(null);
    } else {
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        audioRef.current.play();
        setPlayingAyah(ayahIndex);
      }
    }
  };

  const handleAudioEnded = () => {
    if (playingAyah !== null && surahData && playingAyah < surahData.audio.ayahs.length - 1) {
      const nextAyah = playingAyah + 1;
      const nextAudioUrl = surahData.audio.ayahs[nextAyah].audio;
      if (audioRef.current) {
        audioRef.current.src = nextAudioUrl;
        audioRef.current.play();
        setPlayingAyah(nextAyah);
      }
    } else {
      setPlayingAyah(null);
    }
  };

  const toggleBookmark = (ayahNumber: number, text: string) => {
    if (!surahData) return;
    setBookmarks(bookmarksStore.toggle({
      surahNumber,
      surahName: surahData.arabic.name,
      ayahNumber,
      arabicText: text
    }));
  };

  const isBookmarked = (ayahNumber: number) => {
    return bookmarks.some(b => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber);
  };

  if (isLoading || !surahData) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center bg-card p-4 rounded-xl">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const { arabic, translation, audio } = surahData;
  const isFirstSurah = surahNumber === 1;
  const isLastSurah = surahNumber === 114;

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <audio ref={audioRef} onEnded={handleAudioEnded} />
      
      {/* Header & Controls */}
      <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-xl border-b border-border/50 -mx-4 px-4 py-4 md:-mx-8 md:px-8 mb-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between max-w-5xl mx-auto">
          <div className="flex items-center gap-4 justify-center md:justify-start">
            {!isFirstSurah && (
              <Link href={`/quran/${surahNumber - 1}`}>
                <Button variant="outline" size="icon" className="rounded-full">
                  {isRtl ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
                </Button>
              </Link>
            )}
            <div className="text-center">
              <h1 className="text-2xl font-bold font-arabic-ui text-primary">
                {arabic.name}
              </h1>
              <p className="text-sm text-muted-foreground">
                {arabic.englishName} • {arabic.numberOfAyahs} Ayahs
              </p>
            </div>
            {!isLastSurah && (
              <Link href={`/quran/${surahNumber + 1}`}>
                <Button variant="outline" size="icon" className="rounded-full">
                  {isRtl ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </Button>
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3 justify-center flex-wrap">
            <div className="flex items-center bg-secondary/50 rounded-lg p-1">
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded" onClick={() => updateSettings({ quranFontSize: Math.max(16, fontSize - 2) })}>
                <Minus className="w-4 h-4" />
              </Button>
              <span className="w-8 text-center text-sm font-medium">{fontSize}</span>
              <Button variant="ghost" size="icon" className="h-8 w-8 rounded" onClick={() => updateSettings({ quranFontSize: Math.min(60, fontSize + 2) })}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <Select value={audioEdition} onValueChange={(val) => updateSettings({ reciter: val })}>
              <SelectTrigger className="w-[140px] h-10 rounded-lg bg-card border-border/50">
                <SelectValue placeholder="Reciter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ar.alafasy">Mishary Alafasy</SelectItem>
                <SelectItem value="ar.abdulbasitmurattal">Abdul Basit</SelectItem>
                <SelectItem value="ar.husary">Al-Husary</SelectItem>
                <SelectItem value="ar.minshawi">Al-Minshawi</SelectItem>
              </SelectContent>
            </Select>

            <Button 
              variant={showTranslation ? "default" : "outline"} 
              className="h-10 rounded-lg"
              onClick={() => setShowTranslation(!showTranslation)}
            >
              {isRtl ? "الترجمة" : "Translation"}
            </Button>
          </div>
        </div>
      </div>

      {/* Bismillah */}
      {surahNumber !== 1 && surahNumber !== 9 && (
        <div className="text-center py-8">
          <div className="text-3xl md:text-5xl font-quran text-primary" dir="rtl" style={{ fontSize: `${fontSize}px` }}>
            بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
          </div>
        </div>
      )}

      {/* Ayahs List */}
      <div className="space-y-6 max-w-4xl mx-auto">
        {arabic.ayahs.map((ayah: Ayah, index: number) => {
          const transAyah = translation.ayahs[index];
          const audioAyah = audio.ayahs[index];
          const isPlaying = playingAyah === index;
          const bookmarked = isBookmarked(ayah.numberInSurah);
          const ayahNote = notes.find(n => n.surahNumber === surahNumber && n.ayahNumber === ayah.numberInSurah);

          return (
            <Card 
              key={ayah.number} 
              id={`ayah-${ayah.numberInSurah}`}
              className={`p-6 rounded-3xl transition-all duration-300 ${isPlaying ? 'ring-2 ring-primary ring-offset-4 ring-offset-background bg-primary/5 shadow-xl' : 'hover:shadow-md border-border/50 bg-card/50 backdrop-blur-sm'}`}
            >
              <div className="flex flex-col gap-6">
                {/* Ayah Actions */}
                <div className="flex items-center justify-between border-b border-border/50 pb-4">
                  <div className="w-10 h-10 rounded-full bg-secondary/80 flex items-center justify-center text-primary font-bold text-sm">
                    {ayah.numberInSurah}
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10"
                      onClick={() => togglePlay(index, audioAyah.audio)}
                    >
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </Button>
                    <a href={audioAyah.audio} target="_blank" rel="noopener noreferrer" download>
                      <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10">
                        <Download className="w-4 h-4" />
                      </Button>
                    </a>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className={`rounded-full hover:bg-primary/10 ${bookmarked ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                      onClick={() => toggleBookmark(ayah.numberInSurah, ayah.text)}
                    >
                      {bookmarked ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                    </Button>
                    
                    {/* Tafsir Drawer */}
                    <Drawer>
                      <DrawerTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10">
                          <BookOpen className="w-4 h-4" />
                        </Button>
                      </DrawerTrigger>
                      <DrawerContent className="max-h-[85vh]">
                        <div className="mx-auto w-full max-w-3xl p-6">
                          <DrawerHeader className="px-0 pt-0">
                            <DrawerTitle className="text-2xl font-arabic-ui flex items-center gap-3">
                              <BookOpen className="w-6 h-6 text-primary" />
                              {isRtl ? `تفسير الآية ${ayah.numberInSurah}` : `Tafsir Ayah ${ayah.numberInSurah}`}
                            </DrawerTitle>
                          </DrawerHeader>
                          <TafsirView 
                            surahNumber={surahNumber} 
                            ayahNumber={ayah.numberInSurah} 
                            tafsirId={tafsirEdition} 
                            tafsirList={tafsirList}
                            updateSettings={updateSettings}
                          />
                        </div>
                      </DrawerContent>
                    </Drawer>
                  </div>
                </div>

                {/* Texts */}
                <div className="space-y-8">
                  <div 
                    className="font-quran leading-[2.5] text-right text-foreground break-words" 
                    dir="rtl"
                    style={{ fontSize: `${fontSize}px` }}
                  >
                    {/* Remove the leading bismillah if not Fatiha and it's the first ayah */}
                    {index === 0 && surahNumber !== 1 && ayah.text.startsWith('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ') 
                      ? ayah.text.replace('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ', '')
                      : ayah.text}
                    <span className="inline-flex items-center justify-center w-[1.5em] h-[1.5em] rounded-full border-2 border-primary/30 text-primary mx-2 text-[0.4em] translate-y-[-0.2em] relative">
                      <span className="absolute inset-0 bg-primary/5 rounded-full" />
                      {ayah.numberInSurah}
                    </span>
                  </div>
                  
                  {showTranslation && (
                    <div className="text-lg leading-relaxed text-muted-foreground/90 font-sans border-l-4 border-primary/20 pl-4 py-1" dir="ltr">
                      {transAyah.text}
                    </div>
                  )}
                </div>

                {/* Notes Toggle */}
                {ayahNote && (
                  <div className="bg-secondary/30 rounded-xl p-4 mt-2 border border-border/50 text-sm">
                    <div className="flex items-center gap-2 text-primary font-medium mb-2">
                      <MessageSquare className="w-4 h-4" />
                      {isRtl ? "ملاحظات" : "Notes"}
                    </div>
                    <p className="text-muted-foreground whitespace-pre-wrap">{ayahNote.note}</p>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Footer Navigation */}
      <div className="flex justify-between items-center mt-12 max-w-4xl mx-auto">
        {!isFirstSurah ? (
          <Link href={`/quran/${surahNumber - 1}`}>
            <Button variant="outline" className="gap-2 rounded-xl h-12 px-6">
              {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              {isRtl ? "السورة السابقة" : "Previous Surah"}
            </Button>
          </Link>
        ) : <div />}
        
        {!isLastSurah ? (
          <Link href={`/quran/${surahNumber + 1}`}>
            <Button variant="outline" className="gap-2 rounded-xl h-12 px-6">
              {isRtl ? "السورة التالية" : "Next Surah"}
              {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </Button>
          </Link>
        ) : <div />}
      </div>
    </div>
  );
}

// Inner component to fetch and display tafsir when drawer opens
function TafsirView({ surahNumber, ayahNumber, tafsirId, tafsirList, updateSettings }: any) {
  const { data, isLoading } = useQuery({
    queryKey: ["tafsir", tafsirId, surahNumber, ayahNumber],
    queryFn: async () => {
      const res = await fetch(`https://api.quran-tafseer.com/tafseer/${tafsirId}/${surahNumber}/${ayahNumber}`);
      return res.json();
    }
  });

  return (
    <div className="space-y-6">
      {tafsirList && (
        <Select value={tafsirId.toString()} onValueChange={(val) => updateSettings({ tafsir: parseInt(val, 10) })}>
          <SelectTrigger className="w-full md:w-[300px]">
            <SelectValue placeholder="Select Tafsir" />
          </SelectTrigger>
          <SelectContent>
            {tafsirList.map((t: any) => (
              <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {isLoading ? (
        <div className="space-y-4 py-8">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ) : (
        <div className="prose dark:prose-invert max-w-none font-arabic-ui text-lg leading-loose bg-secondary/20 p-6 rounded-2xl border border-border/50" dir="rtl">
          {data?.text}
        </div>
      )}
    </div>
  );
}
