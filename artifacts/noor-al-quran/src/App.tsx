import { useEffect, useRef } from "react";
import { Switch, Route, useLocation, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ClerkProvider, SignIn, SignUp, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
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
import Community from "@/pages/community";
import Khatma from "@/pages/khatma";

const queryClient = new QueryClient();

// REQUIRED — copy verbatim. Resolves the key from window.location.hostname so the
// same build serves multiple Clerk custom domains. Do not inline the env var, leave
// publishableKey undefined, or replace publishableKeyFromHost with anything else.
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

// REQUIRED — copy verbatim. Empty in dev (Clerk hits dev FAPI directly), auto-set
// in prod. Do NOT gate on import.meta.env.PROD / NODE_ENV — the empty dev value
// is intentional, and any branching breaks the prod proxy.
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

// Clerk passes full paths to routerPush/routerReplace, but wouter's
// setLocation prepends the base — strip it to avoid doubling.
function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "hsl(158 40% 44%)",
    colorForeground: "hsl(222 30% 16%)",
    colorMutedForeground: "hsl(215 14% 40%)",
    colorDanger: "hsl(0 70% 55%)",
    colorBackground: "hsl(0 0% 100%)",
    colorInput: "hsl(40 20% 94%)",
    colorInputForeground: "hsl(222 30% 16%)",
    colorNeutral: "hsl(40 20% 87%)",
    fontFamily: "'Almarai', 'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-[hsl(222,30%,16%)] font-bold",
    headerSubtitle: "text-[hsl(215,14%,40%)]",
    socialButtonsBlockButtonText: "text-[hsl(222,30%,16%)] font-medium",
    formFieldLabel: "text-[hsl(222,30%,16%)] font-medium",
    footerActionLink: "text-[hsl(158,40%,38%)] font-semibold",
    footerActionText: "text-[hsl(215,14%,40%)]",
    dividerText: "text-[hsl(215,14%,40%)]",
    identityPreviewEditButton: "text-[hsl(158,40%,38%)]",
    formFieldSuccessText: "text-[hsl(158,40%,38%)]",
    alertText: "text-[hsl(0,70%,45%)]",
    logoBox: "mx-auto mb-2",
    logoImage: "h-12 w-12 rounded-xl",
    socialButtonsBlockButton: "border border-[hsl(40,20%,87%)] hover:bg-[hsl(40,30%,96%)]",
    formButtonPrimary: "bg-[hsl(158,40%,44%)] hover:bg-[hsl(158,40%,38%)] text-white",
    formFieldInput: "border border-[hsl(40,20%,87%)] focus:border-[hsl(158,40%,44%)]",
    footerAction: "text-center",
    dividerLine: "bg-[hsl(40,20%,87%)]",
    alert: "border border-[hsl(0,70%,80%)] bg-[hsl(0,70%,97%)]",
    otpCodeFieldInput: "border border-[hsl(40,20%,87%)]",
    formFieldRow: "mb-3",
    main: "gap-4",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background islamic-pattern px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background islamic-pattern px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

// Helps user's webview stay up-to-date when the signed-in user changes by invalidating the QueryClient cache.
function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function AppRoutes() {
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
        <Route path="/khatma" component={Khatma} />
        <Route path="/asma-ul-husna" component={AsmaUlHusna} />
        <Route path="/hadith" component={Hadith} />
        <Route path="/articles" component={Articles} />
        <Route path="/articles/:slug" component={Articles} />
        <Route path="/bookmarks" component={Bookmarks} />
        <Route path="/community" component={Community} />
        <Route path="/zakat" component={Zakat} />
        <Route path="/inheritance" component={Inheritance} />
        <Route path="/settings" component={SettingsPage} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "أهلاً بعودتك",
            subtitle: "سجّل الدخول للوصول إلى مجتمعك وتقدّمك",
          },
        },
        signUp: {
          start: {
            title: "أنشئ حسابك",
            subtitle: "انضم إلى مجتمع نور القرآن",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route>
            <AppRoutes />
          </Route>
        </Switch>
        <PwaUpdatePrompt />
        <Toaster />
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <TooltipProvider>
      <WouterRouter base={basePath}>
        <ClerkProviderWithRoutes />
      </WouterRouter>
    </TooltipProvider>
  );
}

export default App;
