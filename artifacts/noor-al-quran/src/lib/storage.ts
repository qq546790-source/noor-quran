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
} as const;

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
