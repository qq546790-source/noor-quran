import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sunrise, Sunset, RefreshCw, Plus, Trash2, Bell, Sparkles } from "lucide-react";
import { customAdhkarStore, CustomAdhkarItem } from "@/lib/storage";
import { toast } from "sonner";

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

function CustomDhikrCard({ item, onRemove }: { item: CustomAdhkarItem; onRemove: (id: string) => void }) {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const [currentCount, setCurrentCount] = useState(0);
  const isComplete = currentCount >= item.targetCount;

  return (
    <Card
      onClick={() => currentCount < item.targetCount && setCurrentCount((c) => c + 1)}
      className={`p-6 cursor-pointer transition-all duration-300 relative overflow-hidden ${
        isComplete ? "border-primary/50 bg-primary/5" : "hover:border-primary/30 bg-card/80 backdrop-blur-sm"
      }`}
    >
      <div
        className="absolute bottom-0 left-0 h-1 bg-primary transition-all duration-300 ease-out"
        style={{ width: `${(currentCount / item.targetCount) * 100}%` }}
      />
      <div className="space-y-4">
        <p className="text-2xl font-quran leading-loose text-center md:text-right" dir="rtl">
          {item.arabicText}
        </p>
        {item.translationText && <p className="text-sm opacity-80">{item.translationText}</p>}
        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {item.reminderTime && (
              <span className="flex items-center gap-1">
                <Bell className="w-3.5 h-3.5" />
                {item.reminderTime}
              </span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(item.id);
              }}
              className="p-1.5 rounded-full hover:bg-destructive/10 text-destructive transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          <div className={`px-4 py-2 rounded-full font-bold text-lg ${
            isComplete ? "bg-primary text-primary-foreground shadow-md" : "bg-secondary text-foreground"
          }`}>
            {currentCount} / {item.targetCount}
          </div>
        </div>
      </div>
    </Card>
  );
}

function CustomAdhkarTab() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const [items, setItems] = useState<CustomAdhkarItem[]>([]);
  const [arabicText, setArabicText] = useState("");
  const [translationText, setTranslationText] = useState("");
  const [targetCount, setTargetCount] = useState("33");
  const [reminderTime, setReminderTime] = useState("");

  useEffect(() => {
    setItems(customAdhkarStore.getAll());
  }, []);

  useEffect(() => {
    if (!("Notification" in window)) return;
    const interval = setInterval(() => {
      const due = customAdhkarStore.getDueReminders();
      due.forEach((item) => {
        if (Notification.permission === "granted") {
          new Notification(isRtl ? "تذكير بالذكر" : "Dhikr Reminder", {
            body: item.arabicText,
          });
        }
      });
    }, 60_000);
    return () => clearInterval(interval);
  }, [isRtl]);

  const handleAdd = async () => {
    if (!arabicText.trim()) {
      toast.error(isRtl ? "الرجاء إدخال نص الذكر" : "Please enter the dhikr text");
      return;
    }
    if (reminderTime && "Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    const next = customAdhkarStore.add({
      arabicText: arabicText.trim(),
      translationText: translationText.trim() || undefined,
      targetCount: Number(targetCount) || 1,
      category: "custom",
      reminderTime: reminderTime || null,
    });
    setItems(next);
    setArabicText("");
    setTranslationText("");
    setTargetCount("33");
    setReminderTime("");
    toast.success(isRtl ? "تمت إضافة الذكر" : "Dhikr added");
  };

  const handleRemove = (id: string) => {
    setItems(customAdhkarStore.remove(id));
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-card/50 backdrop-blur-sm border-border/50 space-y-4">
        <div className="flex items-center gap-2 font-semibold">
          <Sparkles className="w-5 h-5 text-primary" />
          {isRtl ? "إضافة ذكر مخصص" : "Add a custom dhikr"}
        </div>
        <div className="space-y-2">
          <Label>{isRtl ? "نص الذكر" : "Dhikr text"}</Label>
          <Textarea value={arabicText} onChange={(e) => setArabicText(e.target.value)} dir="rtl" rows={2} />
        </div>
        <div className="space-y-2">
          <Label>{isRtl ? "الترجمة/المعنى (اختياري)" : "Translation/meaning (optional)"}</Label>
          <Textarea value={translationText} onChange={(e) => setTranslationText(e.target.value)} rows={2} />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>{isRtl ? "عدد التكرار" : "Repeat count"}</Label>
            <Input type="number" min={1} value={targetCount} onChange={(e) => setTargetCount(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Bell className="w-4 h-4" />
              {isRtl ? "وقت التذكير (اختياري)" : "Reminder time (optional)"}
            </Label>
            <Input type="time" value={reminderTime} onChange={(e) => setReminderTime(e.target.value)} />
          </div>
        </div>
        <Button onClick={handleAdd} className="gap-2">
          <Plus className="w-4 h-4" />
          {isRtl ? "إضافة" : "Add"}
        </Button>
      </Card>

      {items.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">
          {isRtl ? "لا توجد أذكار مخصصة بعد" : "No custom adhkar yet"}
        </p>
      ) : (
        <div className="space-y-6">
          {items.map((item) => (
            <CustomDhikrCard key={item.id} item={item} onRemove={handleRemove} />
          ))}
        </div>
      )}
    </div>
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
        <TabsList className="grid w-full max-w-lg mx-auto grid-cols-3 mb-8">
          <TabsTrigger value="morning" className="gap-2 text-base py-3">
            <Sunrise className="w-5 h-5" />
            {isRtl ? "اذكار الصباح" : "Morning"}
          </TabsTrigger>
          <TabsTrigger value="evening" className="gap-2 text-base py-3">
            <Sunset className="w-5 h-5" />
            {isRtl ? "اذكار المساء" : "Evening"}
          </TabsTrigger>
          <TabsTrigger value="custom" className="gap-2 text-base py-3">
            <Sparkles className="w-5 h-5" />
            {isRtl ? "مخصص" : "Custom"}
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

        <TabsContent value="custom">
          <CustomAdhkarTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
