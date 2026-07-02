import { useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sunrise, Sunset, RefreshCw } from "lucide-react";

interface Dhikr {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  count: number;
  reference: string;
}

const morningAdhkar: Dhikr[] = [
  {
    id: "m1",
    arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    transliteration: "Asbahna wa asbahal-mulku lillah, walhamdu lillah, la ilaha illallah, wahdahu la shareeka lah, lahul-mulku wa lahul-hamdu wa huwa 'ala kulli shai'in qadeer.",
    translation: "We have reached the morning and at this very time unto Allah belongs all sovereignty, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without partner, to Him belongs all sovereignty and praise and He is over all things omnipotent.",
    count: 1,
    reference: "Muslim 4/2088"
  },
  {
    id: "m2",
    arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ",
    transliteration: "Allahumma bika asbahna wa bika amsayna, wa bika nahya, wa bika namootu wa ilaykan-nushoor.",
    translation: "O Allah, by Your leave we have reached the morning and by Your leave we have reached the evening, by Your leave we live and die and unto You is our resurrection.",
    count: 1,
    reference: "At-Tirmidhi 3/142"
  },
  {
    id: "m3",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "Subhan-Allahi wa bihamdihi.",
    translation: "Glory is to Allah and praise is to Him.",
    count: 100,
    reference: "Muslim 4/2071"
  }
];

const eveningAdhkar: Dhikr[] = [
  {
    id: "e1",
    arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
    transliteration: "Amsayna wa amsayal-mulku lillah, walhamdu lillah, la ilaha illallah, wahdahu la shareeka lah.",
    translation: "We have reached the evening and at this very time unto Allah belongs all sovereignty, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without partner.",
    count: 1,
    reference: "Muslim 4/2088"
  },
  {
    id: "e2",
    arabic: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ",
    transliteration: "Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namootu wa ilaykal-maseer.",
    translation: "O Allah, by Your leave we have reached the evening and by Your leave we have reached the morning, by Your leave we live and die and unto You is our return.",
    count: 1,
    reference: "At-Tirmidhi 3/142"
  },
  {
    id: "e3",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    transliteration: "Subhan-Allahi wa bihamdihi.",
    translation: "Glory is to Allah and praise is to Him.",
    count: 100,
    reference: "Muslim 4/2071"
  }
];

function DhikrCard({ dhikr }: { dhikr: Dhikr }) {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const [currentCount, setCurrentCount] = useState(0);

  const handleTap = () => {
    if (currentCount < dhikr.count) {
      setCurrentCount(prev => prev + 1);
    }
  };

  const reset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentCount(0);
  };

  const isComplete = currentCount >= dhikr.count;

  return (
    <Card 
      onClick={handleTap}
      className={`p-6 cursor-pointer transition-all duration-300 relative overflow-hidden ${
        isComplete 
          ? "border-primary/50 bg-primary/5" 
          : "hover:border-primary/30 bg-card/80 backdrop-blur-sm"
      }`}
    >
      <div 
        className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-300 ease-out" 
        style={{ width: `${(currentCount / dhikr.count) * 100}%` }}
      />
      
      <div className="space-y-6">
        <p className="text-3xl font-quran leading-loose text-center md:text-right" dir="rtl">
          {dhikr.arabic}
        </p>
        
        <div className="space-y-2 opacity-80">
          <p className="font-medium italic text-sm text-primary">
            {dhikr.transliteration}
          </p>
          <p className="text-sm">
            {dhikr.translation}
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <p className="text-xs text-muted-foreground font-medium">
            {dhikr.reference}
          </p>
          
          <div className="flex items-center gap-3">
            {currentCount > 0 && (
              <button 
                onClick={reset}
                className="p-2 rounded-full hover:bg-secondary text-muted-foreground transition-colors"
                title="Reset"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            )}
            <div className={`px-4 py-2 rounded-full font-bold text-lg ${
              isComplete ? "bg-primary text-primary-foreground shadow-md" : "bg-secondary text-foreground"
            }`}>
              {currentCount} / {dhikr.count}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function Adhkar() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary font-arabic-ui">
          {isRtl ? "الأذكار" : "Adhkar"}
        </h1>
        <p className="text-muted-foreground">
          {isRtl ? "أذكار الصباح والمساء من السنة النبوية" : "Authentic morning and evening supplications"}
        </p>
      </div>

      <Tabs defaultValue="morning" className="w-full">
        <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
          <TabsTrigger value="morning" className="gap-2 text-base py-3">
            <Sunrise className="w-5 h-5" />
            {isRtl ? "اذكار الصباح" : "Morning"}
          </TabsTrigger>
          <TabsTrigger value="evening" className="gap-2 text-base py-3">
            <Sunset className="w-5 h-5" />
            {isRtl ? "اذكار المساء" : "Evening"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="morning" className="space-y-6">
          {morningAdhkar.map((dhikr) => (
            <DhikrCard key={dhikr.id} dhikr={dhikr} />
          ))}
        </TabsContent>

        <TabsContent value="evening" className="space-y-6">
          {eveningAdhkar.map((dhikr) => (
            <DhikrCard key={dhikr.id} dhikr={dhikr} />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
