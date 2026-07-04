import { useSettings, PrayerNotificationSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Monitor, Moon, Sun, Type, Globe, Volume2, BookOpen, Bell } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const { settings, updateSettings } = useSettings();
  const isRtl = settings.language === "ar";

  const togglePrayerNotification = (prayer: keyof PrayerNotificationSettings["prayers"]) => {
    const newPrayers = { ...settings.prayerNotifications.prayers, [prayer]: !settings.prayerNotifications.prayers[prayer] };
    updateSettings({
      prayerNotifications: {
        ...settings.prayerNotifications,
        prayers: newPrayers,
      }
    });
  };

  const handleGlobalNotificationToggle = async (enabled: boolean) => {
    if (enabled) {
      if (!("Notification" in window)) {
        toast.error(isRtl ? "متصفحك لا يدعم التنبيهات" : "Your browser does not support notifications");
        return;
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast.error(isRtl ? "يجب السماح بالتنبيهات لتفعيل هذه الميزة" : "You must grant notification permission to enable this feature");
        return;
      }
    }

    updateSettings({
      prayerNotifications: {
        ...settings.prayerNotifications,
        enabled,
      }
    });
  };

  const prayerKeys = ["fajr", "dhuhr", "asr", "maghrib", "isha"] as const;
  const prayerLabels: Record<string, { ar: string; en: string }> = {
    fajr: { ar: "الفجر", en: "Fajr" },
    dhuhr: { ar: "الظهر", en: "Dhuhr" },
    asr: { ar: "العصر", en: "Asr" },
    maghrib: { ar: "المغرب", en: "Maghrib" },
    isha: { ar: "العشاء", en: "Isha" },
  };

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500 max-w-3xl mx-auto">
      <div>
        <h1 className={`text-3xl font-bold ${isRtl ? 'font-arabic-ui' : ''}`}>
          {isRtl ? "الإعدادات" : "Settings"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isRtl
            ? "تخصيص تجربتك في تطبيق نور القرآن"
            : "Customize your Noor Al-Quran experience"}
        </p>
      </div>

      <div className="grid gap-6">
        {/* Appearance */}
        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50">
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <Monitor className="w-5 h-5 text-emerald" />
            <h2 className="text-xl font-semibold">{isRtl ? "المظهر" : "Appearance"}</h2>
          </div>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base">{isRtl ? "الوضع الليلي" : "Dark Mode"}</Label>
                <p className="text-sm text-muted-foreground">
                  {isRtl ? "تبديل المظهر بين الفاتح والداكن" : "Switch between light and dark themes"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-muted-foreground" />
                <Switch 
                  checked={settings.theme === "dark"} 
                  onCheckedChange={(c) => updateSettings({ theme: c ? "dark" : "light" })} 
                />
                <Moon className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base">{isRtl ? "لغة الواجهة" : "Interface Language"}</Label>
                <p className="text-sm text-muted-foreground">
                  {isRtl ? "اختر لغة التطبيق" : "Select app language"}
                </p>
              </div>
              <Select value={settings.language} onValueChange={(v: "ar"|"en") => updateSettings({ language: v })}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ar">العربية</SelectItem>
                  <SelectItem value="en">English</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Notifications */}
        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50">
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <Bell className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">{isRtl ? "التنبيهات" : "Notifications"}</h2>
          </div>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base">{isRtl ? "تنبيهات الصلاة" : "Prayer Notifications"}</Label>
                <p className="text-sm text-muted-foreground">
                  {isRtl ? "تلقي تنبيهات عند دخول وقت الصلاة" : "Get notified when it's time to pray"}
                </p>
              </div>
              <Switch 
                checked={settings.prayerNotifications.enabled} 
                onCheckedChange={handleGlobalNotificationToggle} 
              />
            </div>

            {settings.prayerNotifications.enabled && (
              <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-border/50">
                {prayerKeys.map((key) => (
                  <div key={key} className="flex items-center gap-2">
                    <Switch
                      id={`notify-${key}`}
                      checked={settings.prayerNotifications.prayers[key]}
                      onCheckedChange={() => togglePrayerNotification(key)}
                    />
                    <Label htmlFor={`notify-${key}`} className="text-sm cursor-pointer">
                      {isRtl ? prayerLabels[key].ar : prayerLabels[key].en}
                    </Label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        {/* Reading Experience */}
        <Card className="p-6 bg-card/50 backdrop-blur-md border-border/50">
          <div className="flex items-center gap-3 mb-6 border-b pb-4">
            <Type className="w-5 h-5 text-gold" />
            <h2 className="text-xl font-semibold">{isRtl ? "تجربة القراءة" : "Reading Experience"}</h2>
          </div>
          
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-base">{isRtl ? "حجم الخط القرآني" : "Quran Font Size"}</Label>
                <span className="font-mono text-muted-foreground">{settings.quranFontSize}px</span>
              </div>
              <Slider 
                value={[settings.quranFontSize]} 
                min={16} max={64} step={2}
                onValueChange={([v]) => updateSettings({ quranFontSize: v })}
                className="w-full"
              />
              <div 
                className="p-6 rounded-lg bg-secondary/30 text-center flex items-center justify-center min-h-32 border border-border/50"
              >
                <span 
                  className="font-quran leading-loose" 
                  style={{ fontSize: `${settings.quranFontSize}px` }} 
                  dir="rtl"
                >
                  بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
                </span>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  {isRtl ? "الترجمة الافتراضية" : "Default Translation"}
                </Label>
                <Select value={settings.translation} onValueChange={(v) => updateSettings({ translation: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en.sahih">English (Sahih International)</SelectItem>
                    <SelectItem value="ur.jalandhry">Urdu (Jalandhry)</SelectItem>
                    <SelectItem value="fr.hamidullah">French (Hamidullah)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  {isRtl ? "القارئ المفضل" : "Preferred Reciter"}
                </Label>
                <Select value={settings.reciter} onValueChange={(v) => updateSettings({ reciter: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar.alafasy">Mishary Rashid Alafasy</SelectItem>
                    <SelectItem value="ar.abdulbasitmurattal">AbdulBaset AbdulSamad</SelectItem>
                    <SelectItem value="ar.husary">Mahmoud Khalil Al-Husary</SelectItem>
                    <SelectItem value="ar.minshawi">Mohamed Siddiq Al-Minshawi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  {isRtl ? "كتاب التفسير الافتراضي" : "Default Tafsir"}
                </Label>
                <Select value={settings.tafsir.toString()} onValueChange={(v) => updateSettings({ tafsir: Number(v) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Tafsir Al-Muyassar (Arabic)</SelectItem>
                    <SelectItem value="2">Tafsir Al-Jalalayn (Arabic)</SelectItem>
                    <SelectItem value="16">Tafsir Ibn Kathir (English)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
