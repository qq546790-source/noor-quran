import { useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen } from "lucide-react";

// Curated static set of well-known authentic hadith by topic
const HADITH_COLLECTION = [
  {
    topicEn: "Faith",
    topicAr: "الإيمان",
    hadiths: [
      {
        arabic: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى...",
        translation: "Actions are but by intentions, and each man will have but that which he intended...",
        source: "Sahih al-Bukhari 1"
      },
      {
        arabic: "قُلْ آمَنْتُ بِاللَّهِ ثُمَّ اسْتَقِمْ",
        translation: "Say: 'I believe in Allah', and then stand firm and steadfast to that.",
        source: "Sahih Muslim 38"
      }
    ]
  },
  {
    topicEn: "Prayer",
    topicAr: "الصلاة",
    hadiths: [
      {
        arabic: "بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاَةِ، وَإِيتَاءِ الزَّكَاةِ، وَالْحَجِّ، وَصَوْمِ رَمَضَانَ",
        translation: "Islam is based on five (principles): To testify that none has the right to be worshipped but Allah and Muhammad is Allah's Messenger, to offer the prayers dutifully and perfectly, to pay Zakat, to perform Hajj, and to observe fast during the month of Ramadan.",
        source: "Sahih al-Bukhari 8"
      },
      {
        arabic: "مَنْ نَسِيَ صَلاَةً أَوْ نَامَ عَنْهَا فَكَفَّارَتُهَا أَنْ يُصَلِّيَهَا إِذَا ذَكَرَهَا",
        translation: "If anyone forgets a prayer or sleeps away from it, its expiation is to pray it when he remembers it.",
        source: "Sahih Muslim 684"
      }
    ]
  },
  {
    topicEn: "Character",
    topicAr: "الأخلاق",
    hadiths: [
      {
        arabic: "إِنَّ مِنْ أَخْيَرِكُمْ أَحْسَنَكُمْ خُلُقًا",
        translation: "The best among you are those who have the best manners and character.",
        source: "Sahih al-Bukhari 6029"
      },
      {
        arabic: "لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ",
        translation: "None of you truly believes until he loves for his brother what he loves for himself.",
        source: "Sahih al-Bukhari 13"
      }
    ]
  },
  {
    topicEn: "Knowledge",
    topicAr: "العلم",
    hadiths: [
      {
        arabic: "مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ",
        translation: "Whoever travels a path in search of knowledge, Allah will make easy for him a path to Paradise.",
        source: "Sahih Muslim 2699"
      },
      {
        arabic: "خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ",
        translation: "The best among you (Muslims) are those who learn the Quran and teach it.",
        source: "Sahih al-Bukhari 5027"
      }
    ]
  }
];

export default function Hadith() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      <div>
        <h1 className={`text-3xl font-bold ${isRtl ? 'font-arabic-ui' : ''}`}>
          {isRtl ? "الحديث النبوي" : "Hadith Collection"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isRtl
            ? "مجموعة مختارة من الأحاديث النبوية الصحيحة"
            : "Curated collection of authentic Prophetic traditions"}
        </p>
      </div>

      <Tabs defaultValue={HADITH_COLLECTION[0].topicEn} className="w-full">
        <div className="overflow-x-auto pb-2">
          <TabsList className="bg-card/50 backdrop-blur-sm border border-border/50 h-12">
            {HADITH_COLLECTION.map((topic) => (
              <TabsTrigger key={topic.topicEn} value={topic.topicEn} className="text-base px-6">
                {isRtl ? topic.topicAr : topic.topicEn}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {HADITH_COLLECTION.map((topic) => (
          <TabsContent key={topic.topicEn} value={topic.topicEn} className="mt-6 space-y-6">
            {topic.hadiths.map((hadith, idx) => (
              <Card key={idx} className="p-6 bg-card/50 backdrop-blur-sm border-border/50">
                <div className="flex gap-4">
                  <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="space-y-6 flex-1">
                    <p className="text-2xl leading-loose font-quran text-right" dir="rtl">
                      {hadith.arabic}
                    </p>
                    <div className="h-px w-full bg-border/50" />
                    <p className="text-lg text-foreground/90">
                      {hadith.translation}
                    </p>
                    <p className="text-sm text-emerald font-medium">
                      {hadith.source}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
