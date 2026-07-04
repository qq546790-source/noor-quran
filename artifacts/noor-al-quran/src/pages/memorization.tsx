import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { memorizationStore, MemorizedAyah } from "@/lib/storage";
import { Link } from "wouter";
import { Trash2, BookOpen, Brain, CheckCircle2, XCircle, Eye, EyeOff, RotateCcw } from "lucide-react";

export default function Memorization() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  
  const [memorized, setMemorized] = useState<MemorizedAyah[]>([]);
  const [quizAyah, setQuizAyah] = useState<MemorizedAyah | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    const all = memorizationStore.getAll();
    setMemorized(all);
    
    // Pick a due ayah for quiz if exists
    const due = memorizationStore.getDueForReview();
    if (due.length > 0) {
      setQuizAyah(due[0]);
    } else if (all.length > 0) {
      setQuizAyah(all[Math.floor(Math.random() * all.length)]);
    }
  }, []);

  const handleRemove = (id: string) => {
    const updated = memorizationStore.remove(id);
    setMemorized(updated);
    if (quizAyah?.id === id) {
      setQuizAyah(updated.length > 0 ? updated[0] : null);
    }
  };

  const handleReview = (id: string) => {
    const updated = memorizationStore.markReviewed(id);
    setMemorized(updated);
    setShowAnswer(false);
    
    // Pick next due or random
    const due = updated.filter(m => new Date(m.nextReviewAt) <= new Date());
    if (due.length > 0) {
      setQuizAyah(due[0]);
    } else {
      setQuizAyah(updated[Math.floor(Math.random() * updated.length)]);
    }
  };

  const nextQuiz = () => {
    setShowAnswer(false);
    if (memorized.length > 1) {
      let next = quizAyah;
      while (next?.id === quizAyah?.id) {
        next = memorized[Math.floor(Math.random() * memorized.length)];
      }
      setQuizAyah(next);
    }
  };

  const EmptyState = ({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) => (
    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
      <div className="h-20 w-20 rounded-full bg-secondary flex items-center justify-center">
        <Icon className="h-10 w-10 text-muted-foreground/50" />
      </div>
      <h3 className="text-xl font-medium">{title}</h3>
      <p className="text-muted-foreground max-w-sm">{desc}</p>
      <Button asChild variant="outline" className="mt-4">
        <Link href="/quran">
          {isRtl ? "تصفح المصحف للحفظ" : "Browse Quran to start memorizing"}
        </Link>
      </Button>
    </div>
  );

  const getStatusColor = (nextReview: string) => {
    const now = new Date();
    const review = new Date(nextReview);
    if (review <= now) return "destructive";
    return "secondary";
  };

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      <div>
        <h1 className={`text-3xl font-bold ${isRtl ? 'font-arabic-ui' : ''}`}>
          {isRtl ? "متابعة الحفظ" : "Memorization Tracker"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isRtl
            ? "تتبع تقدمك في حفظ القرآن الكريم وراجع الآيات"
            : "Track your progress in memorizing the Holy Quran and review ayahs"}
        </p>
      </div>

      <Tabs defaultValue="tracker" className="w-full">
        <TabsList className="bg-card/50 backdrop-blur-sm border border-border/50 h-12 w-full justify-start overflow-x-auto">
          <TabsTrigger value="tracker" className="gap-2">
            <BookOpen className="w-4 h-4" />
            {isRtl ? "قائمة الحفظ" : "My Tracker"}
          </TabsTrigger>
          <TabsTrigger value="quiz" className="gap-2">
            <Brain className="w-4 h-4" />
            {isRtl ? "اختبار الحفظ" : "Quiz Mode"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tracker" className="mt-6 space-y-4">
          {memorized.length === 0 ? (
            <EmptyState 
              icon={BookOpen} 
              title={isRtl ? "لا توجد آيات محفوظة" : "No Memorized Ayahs"} 
              desc={isRtl ? "ابدأ بإضافة الآيات من المصحف لتتبع حفظك" : "Start adding ayahs from the Quran to track your memorization progress."} 
            />
          ) : (
            memorized.map(m => (
              <Card key={m.id} className="p-4 bg-card/50 backdrop-blur-sm border-border/50 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-emerald font-medium">
                      {m.surahName} - {isRtl ? `الآية ${m.ayahNumber}` : `Ayah ${m.ayahNumber}`}
                    </span>
                    <Badge variant={getStatusColor(m.nextReviewAt)}>
                      {isRtl ? "المراجعة التالية:" : "Next Review:"} {new Date(m.nextReviewAt).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US')}
                    </Badge>
                    <Badge variant="outline">
                      {isRtl ? `مرات المراجعة: ${m.reviewCount}` : `Reviews: ${m.reviewCount}`}
                    </Badge>
                  </div>
                  <p className="text-xl font-quran text-right leading-relaxed" dir="rtl">{m.arabicText}</p>
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <Button variant="outline" size="sm" onClick={() => handleReview(m.id)}>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    {isRtl ? "تمت المراجعة" : "Mark Reviewed"}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleRemove(m.id)} className="text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="quiz" className="mt-6">
          {memorized.length === 0 ? (
            <EmptyState 
              icon={Brain} 
              title={isRtl ? "لا توجد آيات للاختبار" : "No Ayahs to Quiz"} 
              desc={isRtl ? "أضف بعض الآيات أولاً لتتمكن من استخدام وضع الاختبار" : "Add some ayahs first to use the quiz mode."} 
            />
          ) : quizAyah ? (
            <div className="max-w-2xl mx-auto space-y-8 py-8">
              <div className="text-center space-y-4">
                <div className="inline-block p-4 rounded-full bg-emerald/10 text-emerald mb-4">
                  <Brain className="w-12 h-12" />
                </div>
                <h2 className="text-2xl font-bold">
                  {isRtl ? "اختبر حفظك" : "Test Your Memorization"}
                </h2>
                <p className="text-muted-foreground">
                  {isRtl ? "اقرأ الآية من ذاكرتك ثم تحقق من الإجابة" : "Recite the ayah from memory then check your answer"}
                </p>
              </div>

              <Card className="p-8 space-y-8 text-center bg-card/50 backdrop-blur-sm border-border/50 min-h-[300px] flex flex-col justify-center relative overflow-hidden">
                <div className="space-y-4">
                  <div className="text-emerald font-medium text-lg">
                    {quizAyah.surahName} - {isRtl ? `الآية ${quizAyah.ayahNumber}` : `Ayah ${quizAyah.ayahNumber}`}
                  </div>
                  
                  <div className="relative py-8">
                    {showAnswer ? (
                      <p className="text-3xl font-quran leading-loose animate-in fade-in zoom-in duration-300" dir="rtl">
                        {quizAyah.arabicText}
                      </p>
                    ) : (
                      <div className="flex flex-col items-center justify-center space-y-4 py-8 text-muted-foreground/30">
                        <EyeOff className="w-20 h-20" />
                        <p className="text-xl italic font-arabic-ui">
                          {isRtl ? "الآية مخفية..." : "Ayah text is hidden..."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  {!showAnswer ? (
                    <Button size="lg" className="w-full sm:w-auto" onClick={() => setShowAnswer(true)}>
                      <Eye className="w-4 h-4 mr-2" />
                      {isRtl ? "كشف الآية" : "Reveal Ayah"}
                    </Button>
                  ) : (
                    <>
                      <Button size="lg" className="w-full sm:w-auto" variant="default" onClick={() => handleReview(quizAyah.id)}>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        {isRtl ? "حفظت بنجاح" : "Memorized Correctly"}
                      </Button>
                      <Button size="lg" className="w-full sm:w-auto" variant="outline" onClick={nextQuiz}>
                        <RotateCcw className="w-4 h-4 mr-2" />
                        {isRtl ? "تخطي / التالي" : "Skip / Next"}
                      </Button>
                    </>
                  )}
                </div>
              </Card>

              <div className="flex justify-center text-sm text-muted-foreground">
                {isRtl ? `إجمالي الآيات المحفوظة: ${memorized.length}` : `Total memorized ayahs: ${memorized.length}`}
              </div>
            </div>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
