// Typed localStorage helpers shared across the app for all local-only,
// account-free persistence (bookmarks, notes, history, tasbih, ramadan tracker).

export interface Bookmark {
  id: string; // `${surahNumber}:${ayahNumber}`
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabicText: string;
  createdAt: string;
}

export interface AyahNote {
  id: string; // `${surahNumber}:${ayahNumber}`
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  note: string;
  updatedAt: string;
}

export interface HistoryEntry {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  visitedAt: string;
}

export interface TasbihCounter {
  id: string;
  label: string;
  count: number;
  target: number;
}

export interface RamadanProgress {
  year: number;
  completedSurahs: number[];
  completedJuz: number[];
}

export interface MemorizedAyah {
  id: string; // `${surahNumber}:${ayahNumber}`
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  arabicText: string;
  addedAt: string;
  lastReviewedAt: string | null;
  reviewCount: number;
  nextReviewAt: string; // ISO date; spaced-repetition schedule
}

export interface DailyActivityEntry {
  date: string; // YYYY-MM-DD
  ayahsRead: number;
  minutesSpent: number;
}

export interface DailyVerseState {
  lastShownDate: string | null; // YYYY-MM-DD
  surahNumber: number;
  ayahNumber: number;
}

export interface KhatmaPlan {
  id: string;
  createdAt: string;
  totalDays: number;
  startDate: string; // YYYY-MM-DD
  dailyTargetPages: number;
  completedDays: string[]; // YYYY-MM-DD entries marked done
  lastCompletedSurah: number;
  lastCompletedAyah: number;
}

export interface HadithFavorite {
  id: string; // `${collectionSlug}:${hadithnumber}`
  collectionSlug: string;
  collectionNameAr: string;
  hadithnumber: number;
  arabicText: string;
  createdAt: string;
}

export interface CustomAdhkarItem {
  id: string;
  arabicText: string;
  translationText?: string;
  targetCount: number;
  category: "morning" | "evening" | "custom";
  reminderTime: string | null; // "HH:MM" or null
  createdAt: string;
}

function readItem<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeItem<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function readList<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, value: T[]) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

const KEYS = {
  bookmarks: "noor_bookmarks",
  notes: "noor_notes",
  history: "noor_history",
  tasbih: "noor_tasbih_counters",
  ramadan: "noor_ramadan_progress",
  memorization: "noor_memorization",
  dailyActivity: "noor_daily_activity",
  dailyVerse: "noor_daily_verse",
  khatma: "noor_khatma_plan",
  customAdhkar: "noor_custom_adhkar",
  hadithFavorites: "noor_hadith_favorites",
  dailyHadith: "noor_daily_hadith",
  prayerLocation: "noor_prayer_location",
} as const;

const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30, 60];

export const memorizationStore = {
  getAll(): MemorizedAyah[] {
    return readList<MemorizedAyah>(KEYS.memorization);
  },
  isMemorized(surahNumber: number, ayahNumber: number): boolean {
    return this.getAll().some(
      (m) => m.surahNumber === surahNumber && m.ayahNumber === ayahNumber,
    );
  },
  add(entry: Pick<MemorizedAyah, "surahNumber" | "surahName" | "ayahNumber" | "arabicText">): MemorizedAyah[] {
    const id = `${entry.surahNumber}:${entry.ayahNumber}`;
    const all = this.getAll();
    if (all.some((m) => m.id === id)) return all;
    const now = new Date();
    const next: MemorizedAyah = {
      ...entry,
      id,
      addedAt: now.toISOString(),
      lastReviewedAt: null,
      reviewCount: 0,
      nextReviewAt: now.toISOString(),
    };
    const updated = [...all, next];
    writeList(KEYS.memorization, updated);
    return updated;
  },
  remove(id: string): MemorizedAyah[] {
    const next = this.getAll().filter((m) => m.id !== id);
    writeList(KEYS.memorization, next);
    return next;
  },
  markReviewed(id: string): MemorizedAyah[] {
    const now = new Date();
    const next = this.getAll().map((m) => {
      if (m.id !== id) return m;
      const reviewCount = m.reviewCount + 1;
      const intervalDays = REVIEW_INTERVALS_DAYS[Math.min(reviewCount - 1, REVIEW_INTERVALS_DAYS.length - 1)];
      const nextReviewAt = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000).toISOString();
      return { ...m, reviewCount, lastReviewedAt: now.toISOString(), nextReviewAt };
    });
    writeList(KEYS.memorization, next);
    return next;
  },
  getDueForReview(): MemorizedAyah[] {
    const now = new Date().toISOString();
    return this.getAll().filter((m) => m.nextReviewAt <= now);
  },
};

export const statsStore = {
  getAll(): DailyActivityEntry[] {
    return readList<DailyActivityEntry>(KEYS.dailyActivity);
  },
  recordActivity(ayahsRead: number, minutesSpent: number): DailyActivityEntry[] {
    const today = new Date().toISOString().slice(0, 10);
    const all = this.getAll();
    const existing = all.find((e) => e.date === today);
    const next = existing
      ? all.map((e) =>
          e.date === today
            ? { ...e, ayahsRead: e.ayahsRead + ayahsRead, minutesSpent: e.minutesSpent + minutesSpent }
            : e,
        )
      : [...all, { date: today, ayahsRead, minutesSpent }];
    writeList(KEYS.dailyActivity, next);
    return next;
  },
  getCurrentStreak(): number {
    const all = this.getAll();
    const dates = new Set(all.map((e) => e.date));
    let streak = 0;
    const cursor = new Date();
    while (true) {
      const key = cursor.toISOString().slice(0, 10);
      if (dates.has(key)) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  },
  getTotals(): { totalAyahs: number; totalMinutes: number; totalDays: number } {
    const all = this.getAll();
    return {
      totalAyahs: all.reduce((sum, e) => sum + e.ayahsRead, 0),
      totalMinutes: all.reduce((sum, e) => sum + e.minutesSpent, 0),
      totalDays: all.length,
    };
  },
};

export const dailyVerseStore = {
  get(): DailyVerseState | null {
    return readItem<DailyVerseState>(KEYS.dailyVerse);
  },
  shouldShowToday(): boolean {
    const state = this.get();
    const today = new Date().toISOString().slice(0, 10);
    return !state || state.lastShownDate !== today;
  },
  markShown(surahNumber: number, ayahNumber: number): void {
    const today = new Date().toISOString().slice(0, 10);
    writeItem(KEYS.dailyVerse, { lastShownDate: today, surahNumber, ayahNumber });
  },
};

export const bookmarksStore = {
  getAll(): Bookmark[] {
    return readList<Bookmark>(KEYS.bookmarks);
  },
  isBookmarked(surahNumber: number, ayahNumber: number): boolean {
    return this.getAll().some(
      (b) => b.surahNumber === surahNumber && b.ayahNumber === ayahNumber,
    );
  },
  toggle(bookmark: Omit<Bookmark, "id" | "createdAt">): Bookmark[] {
    const id = `${bookmark.surahNumber}:${bookmark.ayahNumber}`;
    const all = this.getAll();
    const exists = all.find((b) => b.id === id);
    const next = exists
      ? all.filter((b) => b.id !== id)
      : [...all, { ...bookmark, id, createdAt: new Date().toISOString() }];
    writeList(KEYS.bookmarks, next);
    return next;
  },
  remove(id: string): Bookmark[] {
    const next = this.getAll().filter((b) => b.id !== id);
    writeList(KEYS.bookmarks, next);
    return next;
  },
};

export const notesStore = {
  getAll(): AyahNote[] {
    return readList<AyahNote>(KEYS.notes);
  },
  getForAyah(surahNumber: number, ayahNumber: number): AyahNote | undefined {
    return this.getAll().find(
      (n) => n.surahNumber === surahNumber && n.ayahNumber === ayahNumber,
    );
  },
  save(note: Omit<AyahNote, "id" | "updatedAt">): AyahNote[] {
    const id = `${note.surahNumber}:${note.ayahNumber}`;
    const all = this.getAll().filter((n) => n.id !== id);
    const next = [...all, { ...note, id, updatedAt: new Date().toISOString() }];
    writeList(KEYS.notes, next);
    return next;
  },
  remove(id: string): AyahNote[] {
    const next = this.getAll().filter((n) => n.id !== id);
    writeList(KEYS.notes, next);
    return next;
  },
};

export const historyStore = {
  getAll(): HistoryEntry[] {
    return readList<HistoryEntry>(KEYS.history);
  },
  record(entry: Omit<HistoryEntry, "visitedAt">): HistoryEntry[] {
    const all = this.getAll().filter(
      (h) => !(h.surahNumber === entry.surahNumber && h.ayahNumber === entry.ayahNumber),
    );
    const next = [{ ...entry, visitedAt: new Date().toISOString() }, ...all].slice(0, 100);
    writeList(KEYS.history, next);
    return next;
  },
  clear(): void {
    writeList(KEYS.history, []);
  },
};

export const tasbihStore = {
  getAll(): TasbihCounter[] {
    const existing = readList<TasbihCounter>(KEYS.tasbih);
    if (existing.length > 0) return existing;
    const defaults: TasbihCounter[] = [
      { id: "subhanallah", label: "سُبْحَانَ اللَّهِ", count: 0, target: 33 },
      { id: "alhamdulillah", label: "الْحَمْدُ لِلَّهِ", count: 0, target: 33 },
      { id: "allahuakbar", label: "اللَّهُ أَكْبَرُ", count: 0, target: 34 },
    ];
    writeList(KEYS.tasbih, defaults);
    return defaults;
  },
  increment(id: string): TasbihCounter[] {
    const next = this.getAll().map((c) => (c.id === id ? { ...c, count: c.count + 1 } : c));
    writeList(KEYS.tasbih, next);
    return next;
  },
  reset(id: string): TasbihCounter[] {
    const next = this.getAll().map((c) => (c.id === id ? { ...c, count: 0 } : c));
    writeList(KEYS.tasbih, next);
    return next;
  },
  addCustom(label: string, target: number): TasbihCounter[] {
    const next = [
      ...this.getAll(),
      { id: `custom-${Date.now()}`, label, count: 0, target },
    ];
    writeList(KEYS.tasbih, next);
    return next;
  },
};

const TOTAL_QURAN_PAGES = 604;

export const khatmaStore = {
  get(): KhatmaPlan | null {
    return readItem<KhatmaPlan>(KEYS.khatma);
  },
  create(totalDays: number): KhatmaPlan {
    const plan: KhatmaPlan = {
      id: `khatma-${Date.now()}`,
      createdAt: new Date().toISOString(),
      totalDays,
      startDate: new Date().toISOString().slice(0, 10),
      dailyTargetPages: Math.ceil(TOTAL_QURAN_PAGES / totalDays),
      completedDays: [],
      lastCompletedSurah: 0,
      lastCompletedAyah: 0,
    };
    writeItem(KEYS.khatma, plan);
    return plan;
  },
  markTodayDone(surahNumber: number, ayahNumber: number): KhatmaPlan | null {
    const plan = this.get();
    if (!plan) return null;
    const today = new Date().toISOString().slice(0, 10);
    const completedDays = plan.completedDays.includes(today)
      ? plan.completedDays
      : [...plan.completedDays, today];
    const next: KhatmaPlan = {
      ...plan,
      completedDays,
      lastCompletedSurah: surahNumber,
      lastCompletedAyah: ayahNumber,
    };
    writeItem(KEYS.khatma, next);
    return next;
  },
  reset(): void {
    window.localStorage.removeItem(KEYS.khatma);
  },
  getProgressPercent(plan: KhatmaPlan): number {
    return Math.min(100, Math.round((plan.completedDays.length / plan.totalDays) * 100));
  },
  getDaysElapsed(plan: KhatmaPlan): number {
    const start = new Date(plan.startDate);
    const now = new Date();
    return Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
  },
};

export const customAdhkarStore = {
  getAll(): CustomAdhkarItem[] {
    return readList<CustomAdhkarItem>(KEYS.customAdhkar);
  },
  add(item: Omit<CustomAdhkarItem, "id" | "createdAt">): CustomAdhkarItem[] {
    const next = [
      ...this.getAll(),
      { ...item, id: `adhkar-${Date.now()}`, createdAt: new Date().toISOString() },
    ];
    writeList(KEYS.customAdhkar, next);
    return next;
  },
  update(id: string, updates: Partial<Omit<CustomAdhkarItem, "id" | "createdAt">>): CustomAdhkarItem[] {
    const next = this.getAll().map((a) => (a.id === id ? { ...a, ...updates } : a));
    writeList(KEYS.customAdhkar, next);
    return next;
  },
  remove(id: string): CustomAdhkarItem[] {
    const next = this.getAll().filter((a) => a.id !== id);
    writeList(KEYS.customAdhkar, next);
    return next;
  },
  getDueReminders(): CustomAdhkarItem[] {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return this.getAll().filter((a) => a.reminderTime === currentTime);
  },
};

export const hadithFavoritesStore = {
  getAll(): HadithFavorite[] {
    return readList<HadithFavorite>(KEYS.hadithFavorites);
  },
  isFavorite(collectionSlug: string, hadithnumber: number): boolean {
    return this.getAll().some(
      (f) => f.collectionSlug === collectionSlug && f.hadithnumber === hadithnumber,
    );
  },
  toggle(favorite: Omit<HadithFavorite, "id" | "createdAt">): HadithFavorite[] {
    const id = `${favorite.collectionSlug}:${favorite.hadithnumber}`;
    const all = this.getAll();
    const exists = all.find((f) => f.id === id);
    const next = exists
      ? all.filter((f) => f.id !== id)
      : [...all, { ...favorite, id, createdAt: new Date().toISOString() }];
    writeList(KEYS.hadithFavorites, next);
    return next;
  },
  remove(id: string): HadithFavorite[] {
    const next = this.getAll().filter((f) => f.id !== id);
    writeList(KEYS.hadithFavorites, next);
    return next;
  },
};

export interface DailyHadithState {
  lastShownDate: string | null; // YYYY-MM-DD
  collectionSlug: string;
  hadithnumber: number;
}

export const dailyHadithStore = {
  get(): DailyHadithState | null {
    return readItem<DailyHadithState>(KEYS.dailyHadith);
  },
  shouldShowToday(): boolean {
    const state = this.get();
    const today = new Date().toISOString().slice(0, 10);
    return !state || state.lastShownDate !== today;
  },
  markShown(collectionSlug: string, hadithnumber: number): void {
    const today = new Date().toISOString().slice(0, 10);
    writeItem(KEYS.dailyHadith, { lastShownDate: today, collectionSlug, hadithnumber });
  },
};

export interface CachedPrayerLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  placeName: string | null;
  source: "gps" | "manual";
  updatedAt: string;
}

export const prayerLocationStore = {
  get(): CachedPrayerLocation | null {
    return readItem<CachedPrayerLocation>(KEYS.prayerLocation);
  },
  set(location: Omit<CachedPrayerLocation, "updatedAt">): void {
    writeItem(KEYS.prayerLocation, { ...location, updatedAt: new Date().toISOString() });
  },
  clear(): void {
    window.localStorage.removeItem(KEYS.prayerLocation);
  },
};

export const ramadanStore = {
  get(year: number): RamadanProgress {
    const raw = window.localStorage.getItem(KEYS.ramadan);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as RamadanProgress;
        if (parsed.year === year) return parsed;
      } catch {
        // fall through to default
      }
    }
    return { year, completedSurahs: [], completedJuz: [] };
  },
  toggleSurah(year: number, surahNumber: number): RamadanProgress {
    const current = this.get(year);
    const completedSurahs = current.completedSurahs.includes(surahNumber)
      ? current.completedSurahs.filter((s) => s !== surahNumber)
      : [...current.completedSurahs, surahNumber];
    const next = { ...current, completedSurahs };
    window.localStorage.setItem(KEYS.ramadan, JSON.stringify(next));
    return next;
  },
  toggleJuz(year: number, juzNumber: number): RamadanProgress {
    const current = this.get(year);
    const completedJuz = current.completedJuz.includes(juzNumber)
      ? current.completedJuz.filter((j) => j !== juzNumber)
      : [...current.completedJuz, juzNumber];
    const next = { ...current, completedJuz };
    window.localStorage.setItem(KEYS.ramadan, JSON.stringify(next));
    return next;
  },
};
