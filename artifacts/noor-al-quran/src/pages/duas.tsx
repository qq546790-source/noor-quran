import { useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Heart, Shield, Home, Briefcase, Moon, Smile } from "lucide-react";

interface Dua {
  id: string;
  category: string;
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
}

const duas: Dua[] = [
  {
    id: "d1",
    category: "Protection",
    arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    transliteration: "Bismillahil-ladhi la yadurru ma'as-mihi shai'un fil-ardi wa la fis-sama'i, wa Huwas-Sami'ul-'Aleem",
    translation: "In the Name of Allah, Who with His Name nothing can cause harm in the earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
    reference: "Abu Dawud 3388"
  },
  {
    id: "d2",
    category: "Distress",
    arabic: "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ",
    transliteration: "La ilaha illa anta subhanaka inni kuntu minaz-zalimeen",
    translation: "There is no deity but You. Glory be to You! Verily, I have been among the wrongdoers.",
    reference: "Quran 21:87"
  },
  {
    id: "d3",
    category: "Forgiveness",
    arabic: "اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي",
    transliteration: "Allahumma innaka 'afuwwun tuhibbul-'afwa fa'fu 'anni",
    translation: "O Allah, You are Forgiving and love forgiveness, so forgive me.",
    reference: "Ibn Majah 3850"
  },
  {
    id: "d4",
    category: "Travel",
    arabic: "سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ",
    transliteration: "Subhanal-ladhi sakh-khara lana hadha wa ma kunna lahu muqrineen. Wa inna ila Rabbina lamunqaliboon.",
    translation: "Glory to Him Who has subjected this to us, and we could not have otherwise subdued it. And indeed we, to our Lord, will [surely] return.",
    reference: "Quran 43:13-14"
  }
];

const categories = ["All", "Protection", "Distress", "Forgiveness", "Travel", "Gratitude"];

export default function Duas() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredDuas = duas.filter((dua) => {
    const matchesCategory = activeCategory === "All" || dua.category === activeCategory;
    const matchesSearch = 
      dua.translation.toLowerCase().includes(search.toLowerCase()) || 
      dua.arabic.includes(search) ||
      dua.category.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary font-arabic-ui">
          {isRtl ? "الأدعية" : "Hisn Al-Muslim (Duas)"}
        </h1>
        <p className="text-muted-foreground">
          {isRtl ? "أدعية مأثورة من القرآن والسنة" : "Authentic supplications from the Quran and Sunnah"}
        </p>
      </div>

      <div className="relative max-w-xl mx-auto">
        <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground">
          <Search className="w-5 h-5" />
        </div>
        <Input 
          className="pl-10 h-12 rounded-xl text-base bg-card/80 backdrop-blur-sm border-primary/20 focus-visible:ring-primary"
          placeholder={isRtl ? "ابحث عن دعاء..." : "Search for a dua..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeCategory === cat 
                ? "bg-primary text-primary-foreground shadow-md" 
                : "bg-secondary hover:bg-secondary/80 text-foreground"
            }`}
          >
            {isRtl && cat === "All" ? "الكل" : cat}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {filteredDuas.length > 0 ? (
          filteredDuas.map((dua) => (
            <Card key={dua.id} className="p-6 space-y-6 bg-card/80 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-colors">
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 bg-secondary rounded-full text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {dua.category}
                </span>
              </div>
              
              <p className="text-3xl font-quran leading-loose text-center md:text-right" dir="rtl">
                {dua.arabic}
              </p>
              
              <div className="space-y-2 opacity-90 border-l-2 border-primary/30 pl-4 ml-2">
                <p className="font-medium italic text-primary">
                  {dua.transliteration}
                </p>
                <p className="text-base text-foreground/90">
                  {dua.translation}
                </p>
              </div>

              <div className="pt-4 border-t border-border/50">
                <p className="text-xs text-muted-foreground font-medium">
                  {dua.reference}
                </p>
              </div>
            </Card>
          ))
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            {isRtl ? "لم يتم العثور على نتائج." : "No duas found matching your search."}
          </div>
        )}
      </div>
    </div>
  );
}
