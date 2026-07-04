import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookMarked,
  Search,
  Heart,
  Copy,
  Share2,
  ChevronLeft,
  ChevronRight,
  ScrollText,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import {
  HADITH_COLLECTIONS,
  HADITH_SOURCE_ATTRIBUTION,
  getCollection,
  getSectionsList,
  getSectionForHadith,
  searchHadiths,
  type HadithEntry,
} from "@/lib/hadith-api";
import { hadithFavoritesStore, type HadithFavorite } from "@/lib/storage";

const PAGE_SIZE = 10;

export default function Hadith() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";

  const [view, setView] = useState<"collections" | "browse" | "favorites">("collections");
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [favorites, setFavorites] = useState<HadithFavorite[]>([]);

  useEffect(() => {
    setFavorites(hadithFavoritesStore.getAll());
  }, []);

  const activeCollection = HADITH_COLLECTIONS.find((c) => c.slug === activeSlug);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["hadith-collection", activeSlug],
    queryFn: () => getCollection(activeSlug!),
    enabled: !!activeSlug,
    staleTime: Infinity,
  });

  const sections = useMemo(() => (data ? getSectionsList(data) : []), [data]);

  const filteredHadiths: HadithEntry[] = useMemo(() => {
    if (!data) return [];
    let list = searchHadiths(data, query);
    if (activeSection !== null && !query) {
      list = list.filter((h) => getSectionForHadith(data, h.hadithnumber) === activeSection);
    }
    return list;
  }, [data, query, activeSection]);

  const pagedHadiths = filteredHadiths.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filteredHadiths.length / PAGE_SIZE));

  const openCollection = (slug: string) => {
    setActiveSlug(slug);
    setActiveSection(null);
    setQuery("");
    setPage(0);
    setView("browse");
  };

  const goBack = () => {
    setView("collections");
    setActiveSlug(null);
    setActiveSection(null);
    setQuery("");
    setPage(0);
  };

  const toggleFavorite = (hadith: HadithEntry) => {
    if (!activeCollection) return;
    const next = hadithFavoritesStore.toggle({
      collectionSlug: activeCollection.slug,
      collectionNameAr: activeCollection.nameAr,
      hadithnumber: hadith.hadithnumber,
      arabicText: hadith.text,
    });
    setFavorites(next);
  };

  const isFavorite = (slug: string, num: number) => favorites.some((f) => f.collectionSlug === slug && f.hadithnumber === num);

  const handleCopy = async (text: string, source: string) => {
    try {
      await navigator.clipboard.writeText(`${text}\n\n— ${source}`);
      toast.success(isRtl ? "تم نسخ الحديث" : "Hadith copied");
    } catch {
      toast.error(isRtl ? "تعذر النسخ" : "Copy failed");
    }
  };

  const handleShare = async (text: string, source: string) => {
    const shareText = `${text}\n\n— ${source}`;
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText, title: source });
      } catch {
        // user cancelled share sheet; no-op
      }
    } else {
      handleCopy(text, source);
    }
  };

  const sourceLabel = (slug: string, num: number) => {
    const c = HADITH_COLLECTIONS.find((c) => c.slug === slug);
    return isRtl ? `${c?.nameAr ?? slug} - رقم ${num}` : `${c?.nameEn ?? slug} #${num}`;
  };

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className={`text-3xl font-bold flex items-center gap-3 ${isRtl ? "font-arabic-ui" : ""}`}>
            <span className="w-11 h-11 rounded-2xl gradient-primary flex items-center justify-center text-primary-foreground shadow-md shadow-primary/25">
              <ScrollText className="w-5 h-5" />
            </span>
            {isRtl ? "الحديث النبوي" : "Hadith Collection"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isRtl
              ? "الأحاديث النبوية الصحيحة الكاملة من المصادر الموثوقة"
              : "The complete authentic Hadith collections from trusted sources"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={view === "favorites" ? "default" : "outline"}
            className="gap-2"
            data-testid="button-view-favorites"
            onClick={() => setView(view === "favorites" ? "collections" : "favorites")}
          >
            <Heart className={`w-4 h-4 ${view === "favorites" ? "fill-current" : ""}`} />
            {isRtl ? "المفضلة" : "Favorites"} ({favorites.length})
          </Button>
        </div>
      </div>

      {view === "favorites" && (
        <div className="space-y-4">
          {favorites.length === 0 ? (
            <Card className="p-10 text-center card-premium">
              <Heart className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">
                {isRtl ? "لا توجد أحاديث في المفضلة بعد" : "No favorite hadiths yet"}
              </p>
            </Card>
          ) : (
            favorites.map((f) => (
              <Card key={f.id} className="p-6 card-premium">
                <div className="space-y-4">
                  <p className="text-xl leading-loose font-quran text-right" dir="rtl">
                    {f.arabicText}
                  </p>
                  <div className="h-px w-full bg-border/50" />
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-sm text-emerald font-medium">{f.collectionNameAr} - {f.hadithnumber}</p>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-copy-favorite-${f.id}`}
                        onClick={() => handleCopy(f.arabicText, f.collectionNameAr)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-share-favorite-${f.id}`}
                        onClick={() => handleShare(f.arabicText, f.collectionNameAr)}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-remove-favorite-${f.id}`}
                        aria-label={isRtl ? "إزالة من المفضلة" : "Remove favorite"}
                        onClick={() => setFavorites(hadithFavoritesStore.remove(f.id))}
                      >
                        <Heart className="w-4 h-4 fill-primary text-primary" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {view === "collections" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HADITH_COLLECTIONS.map((c) => (
            <Card
              key={c.slug}
              onClick={() => openCollection(c.slug)}
              className="p-5 card-premium cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 shrink-0 rounded-xl gradient-accent flex items-center justify-center text-primary-foreground shadow-sm">
                  <BookMarked className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className={`font-bold text-lg truncate ${isRtl ? "font-arabic-ui" : ""}`}>
                    {isRtl ? c.nameAr : c.nameEn}
                  </h3>
                  <p className="text-xs text-muted-foreground truncate">{isRtl ? c.nameEn : c.nameAr}</p>
                </div>
                <ChevronLeft className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform group-hover:${isRtl ? "-translate-x-1" : "translate-x-1"} ${isRtl ? "" : "rotate-180"}`} />
              </div>
            </Card>
          ))}
          <Card className="p-5 col-span-full bg-muted/30 border-dashed">
            <p className="text-xs text-muted-foreground text-center">{HADITH_SOURCE_ATTRIBUTION}</p>
          </Card>
        </div>
      )}

      {view === "browse" && activeCollection && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={goBack}>
              <ArrowRight className={`w-5 h-5 ${isRtl ? "" : "rotate-180"}`} />
            </Button>
            <h2 className={`text-2xl font-bold ${isRtl ? "font-arabic-ui" : ""}`}>
              {isRtl ? activeCollection.nameAr : activeCollection.nameEn}
            </h2>
          </div>

          <div className="relative">
            <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder={isRtl ? "ابحث في نص الحديث أو رقمه..." : "Search hadith text or number..."}
              className="ps-9"
            />
          </div>

          {sections.length > 0 && !query && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Badge
                onClick={() => { setActiveSection(null); setPage(0); }}
                variant={activeSection === null ? "default" : "outline"}
                className="cursor-pointer shrink-0 px-3 py-1.5"
              >
                {isRtl ? "الكل" : "All"}
              </Badge>
              {sections.map((s) => (
                <Badge
                  key={s.number}
                  onClick={() => { setActiveSection(s.number); setPage(0); }}
                  variant={activeSection === s.number ? "default" : "outline"}
                  className="cursor-pointer shrink-0 px-3 py-1.5 whitespace-nowrap"
                >
                  {s.label} ({s.count})
                </Badge>
              ))}
            </div>
          )}

          {isLoading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40 w-full rounded-2xl" />)}
            </div>
          )}

          {isError && (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">
                {isRtl ? "تعذر تحميل الأحاديث حاليًا، حاول لاحقًا" : "Could not load hadiths right now, please try again later"}
              </p>
            </Card>
          )}

          {!isLoading && !isError && (
            <>
              <div className="space-y-4">
                {pagedHadiths.map((h) => {
                  const fav = isFavorite(activeCollection.slug, h.hadithnumber);
                  return (
                    <Card key={h.hadithnumber} className="p-6 card-premium">
                      <div className="space-y-5">
                        <p className="text-2xl leading-loose font-quran text-right" dir="rtl">
                          {h.text}
                        </p>
                        {h.grades.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {h.grades.map((g, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {g.name}: {g.grade}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <div className="h-px w-full bg-border/50" />
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <p className="text-sm text-emerald font-medium">
                            {sourceLabel(activeCollection.slug, h.hadithnumber)}
                          </p>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`button-copy-hadith-${h.hadithnumber}`}
                              onClick={() => handleCopy(h.text, sourceLabel(activeCollection.slug, h.hadithnumber))}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`button-share-hadith-${h.hadithnumber}`}
                              onClick={() => handleShare(h.text, sourceLabel(activeCollection.slug, h.hadithnumber))}
                            >
                              <Share2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              data-testid={`button-favorite-hadith-${h.hadithnumber}`}
                              aria-label={isRtl ? "إضافة إلى المفضلة" : "Toggle favorite"}
                              onClick={() => toggleFavorite(h)}
                            >
                              <Heart className={`w-4 h-4 ${fav ? "fill-primary text-primary" : ""}`} />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
                {pagedHadiths.length === 0 && (
                  <Card className="p-8 text-center">
                    <p className="text-muted-foreground">{isRtl ? "لا توجد نتائج" : "No results found"}</p>
                  </Card>
                )}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4">
                  <Button variant="outline" size="icon" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                    <ChevronRight className={`w-4 h-4 ${isRtl ? "" : "rotate-180"}`} />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {page + 1} / {totalPages}
                  </span>
                  <Button variant="outline" size="icon" disabled={page >= totalPages - 1} onClick={() => setPage((p) => p + 1)}>
                    <ChevronLeft className={`w-4 h-4 ${isRtl ? "" : "rotate-180"}`} />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
