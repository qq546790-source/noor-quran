import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, ArrowRight, Mic, MicOff } from "lucide-react";
import { toast } from "sonner";

interface SearchResult {
  number: number;
  text: string;
  numberInSurah: number;
  surah: {
    number: number;
    name: string;
    englishName: string;
  };
}

export default function QuranSearch() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  
  const [keyword, setKeyword] = useState("");
  const [activeSearch, setActiveSearch] = useState("");
  const [edition, setEdition] = useState("quran-uthmani"); // Default to Arabic text
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const speechSupported = typeof window !== "undefined" && (("SpeechRecognition" in window) || ("webkitSpeechRecognition" in window));

  const handleVoiceSearch = () => {
    if (!speechSupported) {
      toast.error(isRtl ? "متصفحك لا يدعم البحث الصوتي" : "Your browser doesn't support voice search");
      return;
    }
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = edition === "quran-uthmani" || isRtl ? "ar-SA" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      toast.error(isRtl ? "تعذر التعرف على الصوت" : "Could not recognize speech");
    };
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setKeyword(transcript);
      setActiveSearch(transcript.trim());
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ["search", activeSearch, edition],
    queryFn: async () => {
      if (!activeSearch) return null;
      const res = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(activeSearch)}/all/${edition}`);
      if (!res.ok) throw new Error("Search failed");
      const json = await res.json();
      return json.data;
    },
    enabled: !!activeSearch,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      setActiveSearch(keyword.trim());
    }
  };

  const highlightText = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === highlight.toLowerCase() 
        ? <span key={i} className="bg-primary/30 text-primary font-bold px-1 rounded">{part}</span> 
        : part
    );
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12 animate-in fade-in duration-500">
      <div className="text-center space-y-4 mb-10">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
          <Search className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold font-arabic-ui text-primary">
          {isRtl ? "بحث متقدم" : "Advanced Search"}
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          {isRtl 
            ? "ابحث في كلمات القرآن الكريم أو في الترجمة" 
            : "Search through the words of the Holy Quran or its translations."}
        </p>
      </div>

      <Card className="p-2 bg-card border-border/50 shadow-lg rounded-2xl overflow-visible relative z-10">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-2">
          <Select value={edition} onValueChange={setEdition}>
            <SelectTrigger className="md:w-[200px] h-12 rounded-xl border-none bg-secondary/50 focus:ring-0">
              <SelectValue placeholder="Search In" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="quran-uthmani">Arabic (Uthmani)</SelectItem>
              <SelectItem value={settings.translation || "en.sahih"}>Current Translation</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="flex-1 relative flex items-center">
            <Input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder={isRtl ? "اكتب كلمة للبحث أو استخدم المايكروفون..." : "Type a word or use the microphone..."}
              className="w-full h-12 rounded-xl border-none bg-transparent focus-visible:ring-0 text-lg px-4"
              dir={edition === "quran-uthmani" || isRtl ? "rtl" : "ltr"}
            />
            <button
              type="button"
              onClick={handleVoiceSearch}
              title={isRtl ? "بحث صوتي" : "Voice search"}
              className={`shrink-0 mx-2 p-2 rounded-full transition-colors ${
                isListening ? "bg-destructive/10 text-destructive animate-pulse" : "text-muted-foreground hover:text-primary hover:bg-primary/10"
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
          </div>
          
          <Button type="submit" className="h-12 px-8 rounded-xl shrink-0 gap-2">
            <Search className="w-4 h-4" />
            {isRtl ? "بحث" : "Search"}
          </Button>
        </form>
        {isListening && (
          <p className="text-center text-sm text-primary py-2 animate-pulse">
            {isRtl ? "جارٍ الاستماع..." : "Listening..."}
          </p>
        )}
      </Card>

      {/* Results Section */}
      <div className="space-y-4">
        {isLoading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-2xl" />
            ))}
          </div>
        )}

        {isError && (
          <div className="text-center py-12 text-destructive">
            {isRtl ? "حدث خطأ أثناء البحث. حاول استخدام كلمة مختلفة." : "An error occurred. Try a different keyword."}
          </div>
        )}

        {data && (
          <>
            <div className="text-sm text-muted-foreground mb-4">
              {isRtl ? `تم العثور على ${data.count} نتيجة` : `Found ${data.count} results`}
            </div>
            
            <div className="space-y-4">
              {data.matches.map((match: SearchResult, idx: number) => (
                <Link key={`${match.number}-${idx}`} href={`/quran/${match.surah.number}#ayah-${match.numberInSurah}`}>
                  <Card className="p-6 hover:shadow-lg transition-all hover:border-primary/50 group cursor-pointer border-border/50 bg-card/50 backdrop-blur-sm rounded-2xl flex flex-col gap-4">
                    <div className="flex justify-between items-center border-b border-border/50 pb-3">
                      <div className="flex gap-2 items-center text-primary font-medium">
                        <span className="bg-primary/10 px-3 py-1 rounded-lg text-sm">
                          {isRtl ? match.surah.name : match.surah.englishName}
                        </span>
                        <span className="text-muted-foreground text-sm">
                          {isRtl ? `آية ${match.numberInSurah}` : `Ayah ${match.numberInSurah}`}
                        </span>
                      </div>
                      <ArrowRight className={`w-5 h-5 text-muted-foreground group-hover:text-primary transition-transform ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                    </div>
                    
                    <div 
                      className={`text-lg leading-relaxed ${edition === 'quran-uthmani' ? 'font-quran text-2xl text-right' : 'font-sans'}`}
                      dir={edition === 'quran-uthmani' || isRtl ? 'rtl' : 'ltr'}
                    >
                      {highlightText(match.text, activeSearch)}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </>
        )}

        {!data && !isLoading && !activeSearch && (
          <div className="py-20 text-center text-muted-foreground flex flex-col items-center gap-4 opacity-50">
            <Search className="w-16 h-16" />
            <p>{isRtl ? "ابحث عن أي آية في القرآن الكريم" : "Search for any ayah in the Holy Quran"}</p>
          </div>
        )}
      </div>
    </div>
  );
}
