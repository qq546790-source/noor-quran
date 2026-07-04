import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import { PwaUpdatePrompt } from "@/components/pwa-update-prompt";

// Pages
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import QuranIndex from "@/pages/quran-index";
import QuranReader from "@/pages/quran-reader";
import QuranSearch from "@/pages/search";
import PrayerTimes from "@/pages/prayer-times";
import Qibla from "@/pages/qibla";
import Adhkar from "@/pages/adhkar";
import Duas from "@/pages/duas";
import Tasbih from "@/pages/tasbih";
import Ramadan from "@/pages/ramadan";
import AsmaUlHusna from "@/pages/asma-ul-husna";
import Hadith from "@/pages/hadith";
import Articles from "@/pages/articles";
import Bookmarks from "@/pages/bookmarks";
import Zakat from "@/pages/zakat";
import Inheritance from "@/pages/inheritance";
import SettingsPage from "@/pages/settings";
import Memorization from "@/pages/memorization";
import Stats from "@/pages/stats";

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/quran" component={QuranIndex} />
        <Route path="/quran/:surahNumber" component={QuranReader} />
        <Route path="/search" component={QuranSearch} />
        <Route path="/prayer-times" component={PrayerTimes} />
        <Route path="/qibla" component={Qibla} />
        <Route path="/memorization" component={Memorization} />
        <Route path="/stats" component={Stats} />
        <Route path="/adhkar" component={Adhkar} />
        <Route path="/duas" component={Duas} />
        <Route path="/tasbih" component={Tasbih} />
        <Route path="/ramadan" component={Ramadan} />
        <Route path="/asma-ul-husna" component={AsmaUlHusna} />
        <Route path="/hadith" component={Hadith} />
        <Route path="/articles" component={Articles} />
        <Route path="/articles/:slug" component={Articles} />
        <Route path="/bookmarks" component={Bookmarks} />
        <Route path="/zakat" component={Zakat} />
        <Route path="/inheritance" component={Inheritance} />
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <PwaUpdatePrompt />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
