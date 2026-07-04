import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { bookmarksStore, notesStore, historyStore, Bookmark, AyahNote, HistoryEntry } from "@/lib/storage";
import { Link } from "wouter";
import { Trash2, Edit2, Bookmark as BookmarkIcon, BookOpen, Clock, Heart, FileDown } from "lucide-react";
import { jsPDF } from "jspdf";
import { toast } from "sonner";

export default function Bookmarks() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [notes, setNotes] = useState<AyahNote[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setBookmarks(bookmarksStore.getAll());
    setNotes(notesStore.getAll());
    setHistory(historyStore.getAll());
  }, []);

  const handleRemoveBookmark = (id: string) => {
    setBookmarks(bookmarksStore.remove(id));
  };

  const handleRemoveNote = (id: string) => {
    setNotes(notesStore.remove(id));
  };

  const handleClearHistory = () => {
    historyStore.clear();
    setHistory([]);
  };

  const handleExportPdf = () => {
    if (bookmarks.length === 0 && notes.length === 0) {
      toast.error(isRtl ? "لا توجد محفوظات أو ملاحظات للتصدير" : "No bookmarks or notes to export");
      return;
    }

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 48;
    let y = margin;

    const addTitle = (text: string) => {
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text(text, pageWidth / 2, y, { align: "center" });
      y += 28;
    };

    const addSection = (text: string) => {
      if (y > 760) {
        doc.addPage();
        y = margin;
      }
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(text, margin, y);
      y += 20;
      doc.setDrawColor(200);
      doc.line(margin, y - 8, pageWidth - margin, y - 8);
    };

    const addLine = (text: string, opts: { bold?: boolean; size?: number } = {}) => {
      doc.setFont("helvetica", opts.bold ? "bold" : "normal");
      doc.setFontSize(opts.size || 11);
      const wrapped = doc.splitTextToSize(text, pageWidth - margin * 2);
      wrapped.forEach((line: string) => {
        if (y > 780) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += 16;
      });
    };

    addTitle("Noor Al-Quran - Bookmarks & Notes");
    y += 8;

    if (bookmarks.length > 0) {
      addSection(`Bookmarks (${bookmarks.length})`);
      y += 4;
      bookmarks.forEach((b) => {
        addLine(`${b.surahName} - Ayah ${b.ayahNumber}`, { bold: true, size: 12 });
        if (b.arabicText) addLine(b.arabicText, { size: 11 });
        y += 8;
      });
      y += 10;
    }

    if (notes.length > 0) {
      addSection(`Notes (${notes.length})`);
      y += 4;
      notes.forEach((n) => {
        addLine(`${n.surahName} - Ayah ${n.ayahNumber}`, { bold: true, size: 12 });
        addLine(n.note, { size: 11 });
        addLine(new Date(n.updatedAt).toLocaleDateString(), { size: 9 });
        y += 8;
      });
    }

    doc.save("noor-al-quran-bookmarks.pdf");
    toast.success(isRtl ? "تم تصدير الملف بنجاح" : "PDF exported successfully");
  };

  const EmptyState = ({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) => (
    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
      <div className="h-20 w-20 rounded-full bg-secondary flex items-center justify-center">
        <Icon className="h-10 w-10 text-muted-foreground/50" />
      </div>
      <h3 className="text-xl font-medium">{title}</h3>
      <p className="text-muted-foreground max-w-sm">{desc}</p>
    </div>
  );

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className={`text-3xl font-bold ${isRtl ? 'font-arabic-ui' : ''}`}>
            {isRtl ? "المحفوظات والسجل" : "Bookmarks & History"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isRtl
              ? "الآيات المحفوظة والملاحظات وسجل القراءة"
              : "Your saved ayahs, notes, and reading history"}
          </p>
        </div>
        {(bookmarks.length > 0 || notes.length > 0) && (
          <Button variant="outline" className="gap-2" onClick={handleExportPdf}>
            <FileDown className="w-4 h-4" />
            {isRtl ? "تصدير PDF" : "Export as PDF"}
          </Button>
        )}
      </div>

      <Tabs defaultValue="bookmarks" className="w-full">
        <TabsList className="bg-card/50 backdrop-blur-sm border border-border/50 h-12 w-full justify-start overflow-x-auto">
          <TabsTrigger value="bookmarks" className="gap-2">
            <Heart className="w-4 h-4" />
            {isRtl ? "المحفوظات" : "Bookmarks"}
          </TabsTrigger>
          <TabsTrigger value="notes" className="gap-2">
            <Edit2 className="w-4 h-4" />
            {isRtl ? "الملاحظات" : "Notes"}
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2">
            <Clock className="w-4 h-4" />
            {isRtl ? "سجل القراءة" : "History"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bookmarks" className="mt-6 space-y-4">
          {bookmarks.length === 0 ? (
            <EmptyState 
              icon={Heart} 
              title={isRtl ? "لا توجد محفوظات" : "No Bookmarks Yet"} 
              desc={isRtl ? "قم بحفظ الآيات التي تريد العودة إليها لاحقاً" : "Save ayahs you want to revisit later. They will appear here."} 
            />
          ) : (
            bookmarks.map(b => (
              <Card key={b.id} className="p-4 bg-card/50 backdrop-blur-sm border-border/50 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 text-emerald font-medium">
                    <BookOpen className="w-4 h-4" />
                    {b.surahName} - {isRtl ? `الآية ${b.ayahNumber}` : `Ayah ${b.ayahNumber}`}
                  </div>
                  {b.arabicText && (
                    <p className="text-xl font-quran text-right" dir="rtl">{b.arabicText}</p>
                  )}
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                  <Button variant="outline" className="flex-1 md:flex-none" asChild>
                    <Link href={`/quran/${b.surahNumber}`}>
                      {isRtl ? "اقرأ" : "Read"}
                    </Link>
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleRemoveBookmark(b.id)} className="text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="notes" className="mt-6 space-y-4">
          {notes.length === 0 ? (
            <EmptyState 
              icon={Edit2} 
              title={isRtl ? "لا توجد ملاحظات" : "No Notes Yet"} 
              desc={isRtl ? "أضف تأملاتك وملاحظاتك أثناء قراءة القرآن" : "Add your reflections and notes while reading the Quran."} 
            />
          ) : (
            notes.map(n => (
              <Card key={n.id} className="p-4 bg-card/50 backdrop-blur-sm border-border/50 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gold font-medium">
                    <BookOpen className="w-4 h-4" />
                    {n.surahName} - {isRtl ? `الآية ${n.ayahNumber}` : `Ayah ${n.ayahNumber}`}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleRemoveNote(n.id)} className="text-destructive hover:bg-destructive/10">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-foreground/90 whitespace-pre-wrap">{n.note}</p>
                <div className="text-xs text-muted-foreground">
                  {new Date(n.updatedAt).toLocaleDateString()}
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-6 space-y-4">
          {history.length > 0 && (
            <div className="flex justify-end mb-4">
              <Button variant="outline" size="sm" onClick={handleClearHistory}>
                <Trash2 className="w-4 h-4 mr-2" />
                {isRtl ? "مسح السجل" : "Clear History"}
              </Button>
            </div>
          )}
          {history.length === 0 ? (
            <EmptyState 
              icon={Clock} 
              title={isRtl ? "سجل القراءة فارغ" : "History is Empty"} 
              desc={isRtl ? "سجل السور والآيات التي قرأتها سيظهر هنا" : "Your recently read surahs and ayahs will appear here."} 
            />
          ) : (
            history.map((h, i) => (
              <Card key={i} className="p-4 bg-card/50 backdrop-blur-sm border-border/50 flex flex-col md:flex-row gap-4 items-center justify-between hover:bg-card/80 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-muted-foreground font-medium">
                    {h.surahNumber}
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg">{h.surahName}</h4>
                    <p className="text-sm text-muted-foreground">
                      {isRtl ? `الآية ${h.ayahNumber}` : `Ayah ${h.ayahNumber}`} • {new Date(h.visitedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" asChild>
                  <Link href={`/quran/${h.surahNumber}`}>
                    {isRtl ? "استئناف" : "Resume"}
                  </Link>
                </Button>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
