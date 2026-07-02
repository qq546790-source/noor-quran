import { useState, useEffect } from "react";
import { useSettings } from "@/hooks/use-settings";
import { tasbihStore, TasbihCounter } from "@/lib/storage";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { RefreshCw, Plus, Minus, Settings2 } from "lucide-react";

export default function Tasbih() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  
  const [counters, setCounters] = useState<TasbihCounter[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [newLabel, setNewLabel] = useState("");
  const [newTarget, setNewTarget] = useState("33");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const data = tasbihStore.getAll();
    setCounters(data);
    if (data.length > 0 && !activeId) {
      setActiveId(data[0].id);
    }
  }, []);

  const activeCounter = counters.find(c => c.id === activeId);

  const handleTap = () => {
    if (!activeId) return;
    
    // Haptic feedback if available
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    const next = tasbihStore.increment(activeId);
    setCounters(next);
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeId) return;
    if (navigator.vibrate) navigator.vibrate([50, 50]);
    const next = tasbihStore.reset(activeId);
    setCounters(next);
  };

  const handleAddCustom = () => {
    if (!newLabel || !newTarget) return;
    const next = tasbihStore.addCustom(newLabel, parseInt(newTarget, 10));
    setCounters(next);
    setNewLabel("");
    setNewTarget("33");
    setIsDialogOpen(false);
    setActiveId(next[next.length - 1].id);
  };

  if (!activeCounter) return null;

  const progress = (activeCounter.count / activeCounter.target) * 100;
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12 flex flex-col items-center">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary font-arabic-ui">
          {isRtl ? "المسبحة الإلكترونية" : "Digital Tasbih"}
        </h1>
        <p className="text-muted-foreground">
          {isRtl ? "اذكر الله يذكرك" : "Remember Allah, He will remember you"}
        </p>
      </div>

      {/* Preset Selector */}
      <div className="w-full flex overflow-x-auto pb-4 gap-3 snap-x hide-scrollbar px-2">
        {counters.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveId(c.id)}
            className={`snap-center shrink-0 px-5 py-3 rounded-2xl font-arabic-ui font-semibold text-lg transition-all ${
              activeId === c.id 
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-105" 
                : "bg-secondary text-foreground hover:bg-secondary/80"
            }`}
          >
            {c.label}
          </button>
        ))}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <button className="snap-center shrink-0 px-5 py-3 rounded-2xl font-semibold text-lg bg-card border border-dashed border-border hover:bg-secondary transition-colors flex items-center gap-2 text-muted-foreground">
              <Plus className="w-5 h-5" />
              {isRtl ? "إضافة" : "Add"}
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{isRtl ? "إضافة تسبيح جديد" : "Add Custom Tasbih"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{isRtl ? "الذكر" : "Dhikr Label"}</label>
                <Input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder={isRtl ? "أستغفر الله..." : "Astaghfirullah..."} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{isRtl ? "الهدف" : "Target Count"}</label>
                <Input type="number" value={newTarget} onChange={(e) => setNewTarget(e.target.value)} />
              </div>
              <Button onClick={handleAddCustom} className="w-full">
                {isRtl ? "حفظ" : "Save"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Big Counter Button */}
      <div className="relative w-[300px] h-[300px] md:w-[350px] md:h-[350px] group">
        <svg className="w-full h-full transform -rotate-90 drop-shadow-xl" viewBox="0 0 280 280">
          <circle
            cx="140" cy="140" r={radius}
            stroke="currentColor" strokeWidth="12" fill="transparent"
            className="text-secondary/50"
          />
          <circle
            cx="140" cy="140" r={radius}
            stroke="currentColor" strokeWidth="12" fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="text-primary transition-all duration-300 ease-out"
          />
        </svg>

        <button 
          onClick={handleTap}
          className="absolute inset-[24px] rounded-full bg-card/80 backdrop-blur-md shadow-2xl flex flex-col items-center justify-center gap-4 transition-transform active:scale-95 hover:shadow-primary/20 border border-primary/10"
        >
          <div className="absolute inset-0 rounded-full opacity-5 islamic-pattern" />
          
          <div className="relative z-10 flex flex-col items-center">
            <span className="text-2xl md:text-3xl font-bold font-arabic-ui text-primary mb-2">
              {activeCounter.label}
            </span>
            <span className="text-7xl md:text-8xl font-bold tracking-tighter text-foreground">
              {activeCounter.count}
            </span>
            <span className="text-lg text-muted-foreground mt-2 font-medium">
              / {activeCounter.target}
            </span>
          </div>
        </button>

        {/* Reset Button */}
        <button 
          onClick={handleReset}
          className="absolute -bottom-4 left-1/2 -translate-x-1/2 p-4 bg-background border rounded-full shadow-lg text-muted-foreground hover:text-destructive hover:border-destructive transition-colors active:scale-90"
        >
          <RefreshCw className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
