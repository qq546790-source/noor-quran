// Real Hadith data client.
//
// Source: fawazahmed0/hadith-api (https://github.com/fawazahmed0/hadith-api),
// a community-maintained, open (MIT-licensed), static JSON mirror of the
// classical Hadith collections (originally compiled/verified against
// sunnah.com and other trusted scholarly sources). Served for free over the
// jsDelivr CDN, no API key required. Original Arabic text is preserved
// exactly as published by the source edition — this app does not generate,
// translate, or rewrite any Hadith text.
//
// Attribution: data courtesy of fawazahmed0/hadith-api (MIT License).

const CDN_BASE = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1";

export interface HadithCollectionMeta {
  slug: string; // e.g. "bukhari"
  nameAr: string;
  nameEn: string;
  arabicEdition: string; // edition id for Arabic text, e.g. "ara-bukhari"
}

// The 11 collections requested by the product spec, mapped to the
// corresponding fawazahmed0/hadith-api "book" slugs + Arabic edition ids.
export const HADITH_COLLECTIONS: HadithCollectionMeta[] = [
  { slug: "bukhari", nameAr: "صحيح البخاري", nameEn: "Sahih al-Bukhari", arabicEdition: "ara-bukhari" },
  { slug: "muslim", nameAr: "صحيح مسلم", nameEn: "Sahih Muslim", arabicEdition: "ara-muslim" },
  { slug: "abudawud", nameAr: "سنن أبي داود", nameEn: "Sunan Abi Dawood", arabicEdition: "ara-abudawud" },
  { slug: "tirmidhi", nameAr: "جامع الترمذي", nameEn: "Jami' al-Tirmidhi", arabicEdition: "ara-tirmidhi" },
  { slug: "nasai", nameAr: "سنن النسائي", nameEn: "Sunan an-Nasa'i", arabicEdition: "ara-nasai" },
  { slug: "ibnmajah", nameAr: "سنن ابن ماجه", nameEn: "Sunan Ibn Majah", arabicEdition: "ara-ibnmajah" },
  { slug: "malik", nameAr: "موطأ مالك", nameEn: "Muwatta Malik", arabicEdition: "ara-malik" },
  { slug: "riyadussalihin", nameAr: "رياض الصالحين", nameEn: "Riyad as-Salihin", arabicEdition: "ara-riyadussalihin" },
  { slug: "adab", nameAr: "الأدب المفرد", nameEn: "Al-Adab Al-Mufrad", arabicEdition: "ara-adab" },
  { slug: "hisnalmuslim", nameAr: "حصن المسلم", nameEn: "Hisn al-Muslim", arabicEdition: "ara-hisnalmuslim" },
  { slug: "nawawi40", nameAr: "الأربعون النووية", nameEn: "40 Hadith Nawawi", arabicEdition: "ara-nawawi40" },
];

export interface HadithGrade {
  name: string;
  grade: string;
}

export interface HadithEntry {
  hadithnumber: number;
  arabicnumber: number;
  text: string;
  grades: HadithGrade[];
  reference: { book: number; hadith: number };
}

export interface HadithEditionData {
  metadata: {
    name: string;
    sections: Record<string, string>;
    last_hadithnumber: number;
    section_details?: Record<
      string,
      { hadithnumber_first: number; hadithnumber_last: number; arabicnumber_first: number; arabicnumber_last: number }
    >;
  };
  hadiths: HadithEntry[];
}

const editionCache = new Map<string, Promise<HadithEditionData>>();

async function fetchEdition(edition: string): Promise<HadithEditionData> {
  if (!editionCache.has(edition)) {
    const promise = fetch(`${CDN_BASE}/editions/${edition}.min.json`).then((res) => {
      if (!res.ok) throw new Error(`Failed to load hadith edition "${edition}" (${res.status})`);
      return res.json() as Promise<HadithEditionData>;
    });
    editionCache.set(edition, promise);
    promise.catch(() => editionCache.delete(edition));
  }
  return editionCache.get(edition)!;
}

export async function getCollection(slug: string): Promise<HadithEditionData> {
  const collection = HADITH_COLLECTIONS.find((c) => c.slug === slug);
  if (!collection) throw new Error(`Unknown hadith collection: ${slug}`);
  return fetchEdition(collection.arabicEdition);
}

export function getSectionLabel(data: HadithEditionData, sectionNumber: number): string {
  return data.metadata.sections[String(sectionNumber)] || "";
}

export function getSectionForHadith(data: HadithEditionData, hadithnumber: number): number {
  if (!data.metadata.section_details) return 0;
  for (const [section, range] of Object.entries(data.metadata.section_details)) {
    if (hadithnumber >= range.hadithnumber_first && hadithnumber <= range.hadithnumber_last) {
      return Number(section);
    }
  }
  return 0;
}

export function getSectionsList(data: HadithEditionData): { number: number; label: string; count: number }[] {
  if (!data.metadata.section_details) return [];
  return Object.entries(data.metadata.section_details)
    .map(([section, range]) => ({
      number: Number(section),
      label: getSectionLabel(data, Number(section)),
      count: range.hadithnumber_last >= range.hadithnumber_first ? range.hadithnumber_last - range.hadithnumber_first + 1 : 0,
    }))
    .filter((s) => s.number !== 0 && s.count > 0);
}

export function searchHadiths(data: HadithEditionData, query: string): HadithEntry[] {
  const q = query.trim();
  if (!q) return data.hadiths;
  return data.hadiths.filter((h) => h.text.includes(q) || String(h.hadithnumber) === q || String(h.arabicnumber) === q);
}

export const HADITH_SOURCE_ATTRIBUTION =
  "المصدر: fawazahmed0/hadith-api (رخصة MIT) — نص عربي أصلي دون أي تعديل أو صياغة آلية";
