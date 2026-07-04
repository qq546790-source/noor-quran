import { useEffect } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { toast } from "@/hooks/use-toast";
import { useSettings } from "@/hooks/use-settings";
import { ToastAction } from "@/components/ui/toast";

export function PwaUpdatePrompt() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      registration?.update();
    },
  });

  useEffect(() => {
    if (offlineReady) {
      toast({
        title: isRtl ? "التطبيق جاهز للعمل دون اتصال" : "App ready to work offline",
        description: isRtl
          ? "يمكنك الآن استخدام نور القرآن دون إنترنت."
          : "You can now use Noor Al-Quran without an internet connection.",
      });
      setOfflineReady(false);
    }
  }, [offlineReady, isRtl, setOfflineReady]);

  useEffect(() => {
    if (needRefresh) {
      toast({
        title: isRtl ? "تحديث جديد متوفر" : "New update available",
        description: isRtl
          ? "توجد نسخة جديدة من التطبيق."
          : "A new version of the app is ready.",
        action: (
          <ToastAction
            altText={isRtl ? "تحديث" : "Update"}
            onClick={() => {
              updateServiceWorker(true);
              setNeedRefresh(false);
            }}
          >
            {isRtl ? "تحديث" : "Update"}
          </ToastAction>
        ),
      });
    }
  }, [needRefresh, isRtl, updateServiceWorker, setNeedRefresh]);

  return null;
}
