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
import { Play, Pause, Download, ChevronLeft, ChevronRight, Bookmark, BookmarkCheck, BookOpen, MessageSquare, Plus, Minus, Brain, Share2, Volume2, VolumeX, ListMusic } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { bookmarksStore, notesStore, historyStore, memorizationStore } from "@/lib/storage";
import { toPng } from "html-to-image";
import { toast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";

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
  const [memorized, setMemorized] = useState(memorizationStore.getAll());
  
  // Settings values
  const fontSize = settings.quranFontSize || 24;
  const translations = settings.translations || ["en.sahih"];
  const audioEdition = settings.reciter || "ar.alafasy";
  const tafsirEdition = settings.tafsir || 1;

  const { data: surahData, isLoading } = useQuery({
    queryKey: ["surah", surahNumber, translations, audioEdition],
    queryFn: async () => {
      // Fetch Arabic
      const arabicRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`);
      const arabicJson = await arabicRes.json();
      
      // Fetch Translations
      const translationResults = await Promise.all(
        translations.map(async (edition) => {
          const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/${edition}`);
          const json = await res.json();
          return { edition, data: json.data };
        })
      );
      
      // Fetch Audio
      const audioRes = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/${audioEdition}`);
      const audioJson = await audioRes.json();

      return {
        arabic: arabicJson.data,
        translations: translationResults,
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

  const toggleMemorize = (ayahNumber: number, text: string) => {
    if (!surahData) return;
    const id = `${surahNumber}:${ayahNumber}`;
    const exists = memorized.some(m => m.id === id);
    if (exists) {
      setMemorized(memorizationStore.remove(id));
    } else {
      setMemorized(memorizationStore.add({
        surahNumber,
        surahName: surahData.arabic.name,
        ayahNumber,
        arabicText: text
      }));
    }
  };

  const isMemorized = (ayahNumber: number) => {
    return memorized.some(m => m.surahNumber === surahNumber && m.ayahNumber === ayahNumber);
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

  const { arabic, translations: transList, audio } = surahData;
  const isFirstSurah = surahNumber === 1;
  const isLastSurah = surahNumber === 114;

  const shareAyah = async (surahName: string, ayahNumber: number, arabicText: string, translationText: string) => {
    const element = document.getElementById(`ayah-card-${ayahNumber}`);
    if (!element) return;

    try {
      const dataUrl = await toPng(element, {
        backgroundColor: 'hsl(var(--background))',
        style: {
          transform: 'scale(1)',
        }
      });
      
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `ayah-${surahName}-${ayahNumber}.png`, { type: 'image/png' });

      if (navigator.share) {
        await navigator.share({
          files: [file],
          title: `Ayah ${surahName} ${ayahNumber}`,
          text: `${arabicText}\n\n${translationText}`,
        });
      } else {
        const link = document.createElement('a');
        link.download = `ayah-${surahName}-${ayahNumber}.png`;
        link.href = dataUrl;
        link.click();
        toast({
          title: "Image Downloaded",
          description: "You can now share this image manually.",
        });
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Error sharing",
        description: "Failed to generate image.",
        variant: "destructive",
      });
    }
  };

  const availableTranslations = [
    { id: "en.sahih", name: "English (Sahih Intl)" },
    { id: "en.pickthall", name: "English (Pickthall)" },
    { id: "en.yusufali", name: "English (Yusuf Ali)" },
    { id: "ur.jalandhry", name: "Urdu (Jalandhry)" },
    { id: "fr.hamidullah", name: "French (Hamidullah)" },
    { id: "tr.diyanet", name: "Turkish (Diyanet)" },
    { id: "id.indonesian", name: "Indonesian" },
  ];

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

            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant={showTranslation ? "default" : "outline"} 
                  className="h-10 rounded-lg gap-2"
                >
                  {isRtl ? "الترجمة" : "Translations"}
                  <span className="bg-primary-foreground/20 px-1.5 rounded text-xs">{translations.length}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-sm">Select Translations</h4>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 text-xs"
                      onClick={() => setShowTranslation(!showTranslation)}
                    >
                      {showTranslation ? "Hide All" : "Show All"}
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                    {availableTranslations.map((t) => (
                      <div key={t.id} className="flex items-center space-x-2">
                        <Checkbox 
                          id={`trans-${t.id}`} 
                          checked={translations.includes(t.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              updateSettings({ translations: [...translations, t.id] });
                            } else {
                              updateSettings({ translations: translations.filter(id => id !== t.id) });
                            }
                          }}
                        />
                        <Label htmlFor={`trans-${t.id}`} className="text-sm cursor-pointer flex-1">{t.name}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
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
          const ayahTranslations = transList.map(t => ({
            edition: t.edition,
            text: t.data.ayahs[index].text,
            name: availableTranslations.find(at => at.id === t.edition)?.name || t.edition
          }));
          const audioAyah = audio.ayahs[index];
          const isPlaying = playingAyah === index;
          const bookmarked = isBookmarked(ayah.numberInSurah);
          const memorizedAyah = memorized.some(m => m.surahNumber === surahNumber && m.ayahNumber === ayah.numberInSurah);
          const ayahNote = notes.find(n => n.surahNumber === surahNumber && n.ayahNumber === ayah.numberInSurah);

          return (
            <Card 
              key={ayah.number} 
              id={`ayah-card-${ayah.numberInSurah}`}
              className={`p-6 rounded-3xl transition-all duration-300 ${isPlaying ? 'ring-2 ring-primary ring-offset-4 ring-offset-background bg-primary/5 shadow-xl' : 'hover:shadow-md border-border/50 bg-card/50 backdrop-blur-sm'}`}
            >
              <div className="flex flex-col gap-6">
                {/* Ayah Actions */}
                <div className="flex items-center justify-between border-b border-border/50 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-secondary/80 flex items-center justify-center text-primary font-bold text-sm">
                      {ayah.numberInSurah}
                    </div>
                    {memorizedAyah && (
                      <div className="flex items-center gap-1 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                        <Brain className="w-3 h-3" />
                        MEMORIZED
                      </div>
                    )}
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
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10"
                          title={isRtl ? "مقارنة القراء" : "Compare reciters"}
                        >
                          <ListMusic className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle className="font-arabic-ui">
                            {isRtl ? `مقارنة القراء - آية ${ayah.numberInSurah}` : `Compare Reciters - Ayah ${ayah.numberInSurah}`}
                          </DialogTitle>
                        </DialogHeader>
                        <ReciterComparison surahNumber={surahNumber} ayahNumber={ayah.numberInSurah} isRtl={isRtl} />
                      </DialogContent>
                    </Dialog>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full text-muted-foreground hover:text-primary hover:bg-primary/10"
                      onClick={() => shareAyah(arabic.name, ayah.numberInSurah, ayah.text, ayahTranslations[0]?.text || "")}
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className={`rounded-full hover:bg-primary/10 ${bookmarked ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                      onClick={() => toggleBookmark(ayah.numberInSurah, ayah.text)}
                    >
                      {bookmarked ? <BookmarkCheck className="w-5 h-5" /> : <Bookmark className="w-5 h-5" />}
                    </Button>
                    
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className={`rounded-full hover:bg-primary/10 ${memorizedAyah ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                      onClick={() => toggleMemorize(ayah.numberInSurah, ayah.text)}
                      title={isRtl ? "حفظ" : "Memorize"}
                    >
                      <Brain className={`w-5 h-5 ${memorizedAyah ? 'fill-current' : ''}`} />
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
                  
                  {showTranslation && ayahTranslations.length > 0 && (
                    <div className="space-y-4 border-l-4 border-primary/20 pl-4 py-1" dir="ltr">
                      {ayahTranslations.map((t, idx) => (
                        <div key={t.edition} className={idx > 0 ? "pt-4 border-t border-border/30" : ""}>
                          {ayahTranslations.length > 1 && (
                            <div className="text-[10px] font-bold text-primary uppercase tracking-wider mb-1">
                              {t.name}
                            </div>
                          )}
                          <div className="text-lg leading-relaxed text-muted-foreground/90 font-sans">
                            {t.text}
                          </div>
                        </div>
                      ))}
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const ttsSupported = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    return () => {
      if (ttsSupported) window.speechSynthesis.cancel();
    };
  }, [ttsSupported]);

  const toggleSpeak = () => {
    if (!ttsSupported || !data?.text) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(data.text);
    utterance.lang = "ar-SA";
    utterance.rate = 0.9;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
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
        {ttsSupported && data?.text && (
          <Button
            variant={isSpeaking ? "default" : "outline"}
            size="sm"
            className="gap-2"
            onClick={toggleSpeak}
          >
            {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {isSpeaking ? "إيقاف" : "استمع للتفسير"}
          </Button>
        )}
      </div>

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

const reciterOptions = [
  { id: "ar.alafasy", name: "Mishary Rashid Alafasy" },
  { id: "ar.abdulbasitmurattal", name: "AbdulBaset AbdulSamad" },
  { id: "ar.husary", name: "Mahmoud Khalil Al-Husary" },
  { id: "ar.minshawi", name: "Mohamed Siddiq Al-Minshawi" },
];

function ReciterComparison({ surahNumber, ayahNumber, isRtl }: { surahNumber: number; ayahNumber: number; isRtl: boolean }) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["reciter-comparison", surahNumber, ayahNumber],
    queryFn: async () => {
      const results = await Promise.all(
        reciterOptions.map(async (r) => {
          const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surahNumber}:${ayahNumber}/${r.id}`);
          const json = await res.json();
          return { id: r.id, audio: json.data?.audio as string | undefined };
        })
      );
      return results;
    },
  });

  const handlePlay = (id: string, url?: string) => {
    if (!url) return;
    Object.entries(audioRefs.current).forEach(([key, el]) => {
      if (key !== id && el) {
        el.pause();
        el.currentTime = 0;
      }
    });
    const el = audioRefs.current[id];
    if (!el) return;
    if (playingId === id) {
      el.pause();
      setPlayingId(null);
    } else {
      el.src = url;
      el.play();
      setPlayingId(id);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3 py-4">
        {reciterOptions.map((r) => (
          <Skeleton key={r.id} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3 py-2">
      {reciterOptions.map((r) => {
        const entry = data?.find((d) => d.id === r.id);
        const isPlaying = playingId === r.id;
        return (
          <div key={r.id} className="flex items-center justify-between gap-4 p-3 rounded-xl border border-border/50 bg-card/50">
            <span className="text-sm font-medium">{r.name}</span>
            <div className="flex items-center gap-2">
              <audio
                ref={(el) => { audioRefs.current[r.id] = el; }}
                onEnded={() => setPlayingId(null)}
              />
              <Button
                variant={isPlaying ? "default" : "outline"}
                size="icon"
                className="rounded-full h-9 w-9"
                disabled={!entry?.audio}
                onClick={() => handlePlay(r.id, entry?.audio)}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
