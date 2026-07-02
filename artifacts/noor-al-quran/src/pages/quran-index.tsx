import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, BookOpen, LayoutGrid, List } from "lucide-react";

interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export default function QuranIndex() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: surahs, isLoading } = useQuery({
    queryKey: ["surahs"],
    queryFn: async () => {
      const res = await fetch("https://api.alquran.cloud/v1/surah");
      const data = await res.json();
      return data.data as Surah[];
    },
  });

  const filteredSurahs = surahs?.filter(
    (s) =>
      s.name.includes(searchQuery) ||
      s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.englishNameTranslation.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const juzList = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-card p-6 rounded-3xl shadow-sm border border-border/50">
        <div>
          <h1 className="text-3xl font-bold font-arabic-ui text-primary">
            {isRtl ? "سور القرآن" : "Surahs"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isRtl
              ? "استعرض سور القرآن الكريم أو الأجزاء"
              : "Browse chapters of the Holy Quran or Juz"}
          </p>
        </div>
        <div className="relative max-w-md w-full">
          <Search className={`absolute ${isRtl ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground`} />
          <Input
            className={`w-full ${isRtl ? 'pr-10' : 'pl-10'} h-12 rounded-xl bg-background`}
            placeholder={isRtl ? "ابحث عن سورة..." : "Search for a Surah..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Tabs defaultValue="surah" className="w-full">
        <div className="flex items-center justify-between mb-6">
          <TabsList className="bg-card border border-border/50 rounded-xl h-12 p-1">
            <TabsTrigger value="surah" className="rounded-lg px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              {isRtl ? "السور" : "Surahs"}
            </TabsTrigger>
            <TabsTrigger value="juz" className="rounded-lg px-6 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              {isRtl ? "الأجزاء" : "Juz (Parts)"}
            </TabsTrigger>
          </TabsList>

          <div className="hidden md:flex bg-card border border-border/50 rounded-xl p-1 gap-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-colors ${viewMode === "grid" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary"}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-colors ${viewMode === "list" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary"}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        <TabsContent value="surah" className="mt-0">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="h-24 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className={
              viewMode === "grid" 
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                : "flex flex-col gap-3"
            }>
              {filteredSurahs?.map((surah) => (
                <Link key={surah.number} href={`/quran/${surah.number}`}>
                  <Card className="p-4 hover:shadow-lg transition-all hover:border-primary/50 group cursor-pointer flex items-center justify-between border-border/50 bg-card/50 backdrop-blur-sm rounded-2xl overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="flex items-center gap-4 relative z-10">
                      <div className="w-12 h-12 rounded-xl bg-secondary/80 flex items-center justify-center text-primary font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-colors relative">
                        <span className="absolute inset-0 flex items-center justify-center opacity-20 group-hover:opacity-0 transition-opacity">
                           <BookOpen className="w-8 h-8" />
                        </span>
                        <span className="relative z-10">{surah.number}</span>
                      </div>
                      <div className={isRtl ? "text-right" : "text-left"}>
                        <h3 className="font-bold text-lg">{isRtl ? surah.name : surah.englishName}</h3>
                        <p className="text-xs text-muted-foreground">
                          {isRtl ? surah.englishNameTranslation : surah.englishNameTranslation} • {surah.numberOfAyahs} {isRtl ? "آية" : "Ayahs"}
                        </p>
                      </div>
                    </div>
                    <div className="text-2xl font-quran text-primary group-hover:scale-110 transition-transform relative z-10" dir="rtl">
                      {surah.name}
                    </div>
                  </Card>
                </Link>
              ))}
              {filteredSurahs?.length === 0 && (
                <div className="col-span-full py-12 text-center text-muted-foreground bg-card rounded-3xl border border-border/50">
                  <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>{isRtl ? "لم يتم العثور على سور" : "No surahs found"}</p>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="juz" className="mt-0">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {juzList.map((juz) => (
              <Card key={juz} className="p-6 hover:shadow-md transition-all text-center group cursor-not-allowed opacity-80 bg-card/50">
                <div className="w-16 h-16 mx-auto rounded-full bg-secondary/50 flex items-center justify-center text-xl font-bold text-primary mb-3">
                  {juz}
                </div>
                <h3 className="font-bold">
                  {isRtl ? `الجزء ${juz}` : `Juz ${juz}`}
                </h3>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
