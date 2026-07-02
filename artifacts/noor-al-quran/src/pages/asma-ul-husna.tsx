import { useState } from "react";
import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

// Complete list of 99 Names of Allah
const ASMA_UL_HUSNA = [
  { id: 1, name: "الرَّحْمَنُ", transliteration: "Ar-Rahman", meaning: "The Beneficent" },
  { id: 2, name: "الرَّحِيمُ", transliteration: "Ar-Raheem", meaning: "The Merciful" },
  { id: 3, name: "الْمَلِكُ", transliteration: "Al-Malik", meaning: "The King / Sovereign" },
  { id: 4, name: "الْقُدُّوسُ", transliteration: "Al-Quddus", meaning: "The Most Holy" },
  { id: 5, name: "السَّلاَمُ", transliteration: "As-Salam", meaning: "The Source of Peace" },
  { id: 6, name: "الْمُؤْمِنُ", transliteration: "Al-Mu'min", meaning: "The Granter of Security" },
  { id: 7, name: "الْمُهَيْمِنُ", transliteration: "Al-Muhaymin", meaning: "The Protector" },
  { id: 8, name: "الْعَزِيزُ", transliteration: "Al-Aziz", meaning: "The Mighty" },
  { id: 9, name: "الْجَبَّارُ", transliteration: "Al-Jabbar", meaning: "The Compeller" },
  { id: 10, name: "الْمُتَكَبِّرُ", transliteration: "Al-Mutakabbir", meaning: "The Supreme" },
  { id: 11, name: "الْخَالِقُ", transliteration: "Al-Khaliq", meaning: "The Creator" },
  { id: 12, name: "الْبَارِئُ", transliteration: "Al-Bari'", meaning: "The Maker" },
  { id: 13, name: "الْمُصَوِّرُ", transliteration: "Al-Musawwir", meaning: "The Fashioner" },
  { id: 14, name: "الْغَفَّارُ", transliteration: "Al-Ghaffar", meaning: "The All-Forgiving" },
  { id: 15, name: "الْقَهَّارُ", transliteration: "Al-Qahhar", meaning: "The Subduer" },
  { id: 16, name: "الْوَهَّابُ", transliteration: "Al-Wahhab", meaning: "The Bestower" },
  { id: 17, name: "الرَّزَّاقُ", transliteration: "Ar-Razzaq", meaning: "The Provider" },
  { id: 18, name: "الْفَتَّاحُ", transliteration: "Al-Fattah", meaning: "The Opener" },
  { id: 19, name: "اَلْعَلِيْمُ", transliteration: "Al-Alim", meaning: "The All-Knowing" },
  { id: 20, name: "الْقَابِضُ", transliteration: "Al-Qabid", meaning: "The Withholder" },
  { id: 21, name: "الْبَاسِطُ", transliteration: "Al-Basit", meaning: "The Extender" },
  { id: 22, name: "الْخَافِضُ", transliteration: "Al-Khafid", meaning: "The Reducer" },
  { id: 23, name: "الرَّافِعُ", transliteration: "Ar-Rafi'", meaning: "The Exalter" },
  { id: 24, name: "الْمُعِزُّ", transliteration: "Al-Mu'izz", meaning: "The Honorer" },
  { id: 25, name: "المُذِلُّ", transliteration: "Al-Mudhill", meaning: "The Dishonorer" },
  { id: 26, name: "السَّمِيعُ", transliteration: "As-Sami'", meaning: "The All-Hearing" },
  { id: 27, name: "الْبَصِيرُ", transliteration: "Al-Basir", meaning: "The All-Seeing" },
  { id: 28, name: "الْحَكَمُ", transliteration: "Al-Hakam", meaning: "The Judge" },
  { id: 29, name: "الْعَدْلُ", transliteration: "Al-Adl", meaning: "The Just" },
  { id: 30, name: "اللَّطِيفُ", transliteration: "Al-Latif", meaning: "The Subtle One" },
  { id: 31, name: "الْخَبِيرُ", transliteration: "Al-Khabir", meaning: "The Aware" },
  { id: 32, name: "الْحَلِيمُ", transliteration: "Al-Halim", meaning: "The Forbearing" },
  { id: 33, name: "الْعَظِيمُ", transliteration: "Al-Azim", meaning: "The Great One" },
  { id: 34, name: "الْغَفُورُ", transliteration: "Al-Ghafur", meaning: "The All-Forgiving" },
  { id: 35, name: "الشَّكُورُ", transliteration: "Ash-Shakur", meaning: "The Appreciative" },
  { id: 36, name: "الْعَلِيُّ", transliteration: "Al-Ali", meaning: "The Most High" },
  { id: 37, name: "الْكَبِيرُ", transliteration: "Al-Kabir", meaning: "The Great" },
  { id: 38, name: "الْحَفِيظُ", transliteration: "Al-Hafiz", meaning: "The Preserver" },
  { id: 39, name: "المُقيِت", transliteration: "Al-Muqit", meaning: "The Maintainer" },
  { id: 40, name: "الْحسِيبُ", transliteration: "Al-Hasib", meaning: "The Reckoner" },
  { id: 41, name: "الْجَلِيلُ", transliteration: "Al-Jalil", meaning: "The Majestic" },
  { id: 42, name: "الْكَرِيمُ", transliteration: "Al-Karim", meaning: "The Generous" },
  { id: 43, name: "الرَّقِيبُ", transliteration: "Ar-Raqib", meaning: "The Watchful" },
  { id: 44, name: "الْمُجِيبُ", transliteration: "Al-Mujib", meaning: "The Responsive" },
  { id: 45, name: "الْوَاسِعُ", transliteration: "Al-Wasi'", meaning: "The All-Encompassing" },
  { id: 46, name: "الْحَكِيمُ", transliteration: "Al-Hakim", meaning: "The Wise" },
  { id: 47, name: "الْوَدُودُ", transliteration: "Al-Wadud", meaning: "The Loving" },
  { id: 48, name: "الْمَجِيدُ", transliteration: "Al-Majid", meaning: "The Glorious" },
  { id: 49, name: "الْبَاعِثُ", transliteration: "Al-Ba'ith", meaning: "The Resurrector" },
  { id: 50, name: "الشَّهِيدُ", transliteration: "Ash-Shahid", meaning: "The Witness" },
  { id: 51, name: "الْحَقُّ", transliteration: "Al-Haqq", meaning: "The Truth" },
  { id: 52, name: "الْوَكِيلُ", transliteration: "Al-Wakil", meaning: "The Trustee" },
  { id: 53, name: "الْقَوِيُّ", transliteration: "Al-Qawi", meaning: "The Strong" },
  { id: 54, name: "الْمَتِينُ", transliteration: "Al-Matin", meaning: "The Firm" },
  { id: 55, name: "الْوَلِيُّ", transliteration: "Al-Wali", meaning: "The Protecting Friend" },
  { id: 56, name: "الْحَمِيدُ", transliteration: "Al-Hamid", meaning: "The Praiseworthy" },
  { id: 57, name: "الْمُحْصِي", transliteration: "Al-Muhsi", meaning: "The Calculator" },
  { id: 58, name: "الْمُبْدِئُ", transliteration: "Al-Mubdi", meaning: "The Originator" },
  { id: 59, name: "الْمُعِيدُ", transliteration: "Al-Mu'id", meaning: "The Restorer" },
  { id: 60, name: "الْمُحْيِي", transliteration: "Al-Muhyi", meaning: "The Giver of Life" },
  { id: 61, name: "اَلْمُمِيتُ", transliteration: "Al-Mumit", meaning: "The Creator of Death" },
  { id: 62, name: "الْحَيُّ", transliteration: "Al-Hayy", meaning: "The Ever Living" },
  { id: 63, name: "الْقَيُّومُ", transliteration: "Al-Qayyum", meaning: "The Self-Subsisting" },
  { id: 64, name: "الْوَاجِدُ", transliteration: "Al-Wajid", meaning: "The Finder" },
  { id: 65, name: "الْمَاجِدُ", transliteration: "Al-Majid", meaning: "The Noble" },
  { id: 66, name: "الْواحِدُ", transliteration: "Al-Wahid", meaning: "The Unique" },
  { id: 67, name: "اَلاَحَدُ", transliteration: "Al-Ahad", meaning: "The One" },
  { id: 68, name: "الصَّمَدُ", transliteration: "As-Samad", meaning: "The Eternal" },
  { id: 69, name: "الْقَادِرُ", transliteration: "Al-Qadir", meaning: "The Able" },
  { id: 70, name: "الْمُقْتَدِرُ", transliteration: "Al-Muqtadir", meaning: "The Powerful" },
  { id: 71, name: "الْمُقَدِّمُ", transliteration: "Al-Muqaddim", meaning: "The Expediter" },
  { id: 72, name: "الْمُؤَخِّرُ", transliteration: "Al-Mu'akhkhir", meaning: "The Delayer" },
  { id: 73, name: "الأوَّلُ", transliteration: "Al-Awwal", meaning: "The First" },
  { id: 74, name: "الآخِرُ", transliteration: "Al-Akhir", meaning: "The Last" },
  { id: 75, name: "الظَّاهِرُ", transliteration: "Az-Zahir", meaning: "The Manifest" },
  { id: 76, name: "الْبَاطِنُ", transliteration: "Al-Batin", meaning: "The Hidden" },
  { id: 77, name: "الْوَالِي", transliteration: "Al-Wali", meaning: "The Patron" },
  { id: 78, name: "الْمُتَعَالِي", transliteration: "Al-Muta'ali", meaning: "The Most High" },
  { id: 79, name: "الْبَرُّ", transliteration: "Al-Barr", meaning: "The Source of Goodness" },
  { id: 80, name: "التَّوَابُ", transliteration: "At-Tawwab", meaning: "The Acceptor of Repentance" },
  { id: 81, name: "الْمُنْتَقِمُ", transliteration: "Al-Muntaqim", meaning: "The Avenger" },
  { id: 82, name: "العَفُوُّ", transliteration: "Al-'Afuww", meaning: "The Pardoner" },
  { id: 83, name: "الرَّؤُوفُ", transliteration: "Ar-Ra'uf", meaning: "The Compassionate" },
  { id: 84, name: "مَالِكُ الْمُلْكِ", transliteration: "Malik-ul-Mulk", meaning: "The Owner of Sovereignty" },
  { id: 85, name: "ذُوالْجَلاَلِ وَالإكْرَامِ", transliteration: "Dhu-al-Jalal wa-al-Ikram", meaning: "The Lord of Majesty and Bounty" },
  { id: 86, name: "الْمُقْسِطُ", transliteration: "Al-Muqsit", meaning: "The Equitable" },
  { id: 87, name: "الْجَامِعُ", transliteration: "Al-Jami'", meaning: "The Gatherer" },
  { id: 88, name: "الْغَنِيُّ", transliteration: "Al-Ghani", meaning: "The Self-Sufficient" },
  { id: 89, name: "الْمُغْنِي", transliteration: "Al-Mughni", meaning: "The Enricher" },
  { id: 90, name: "اَلْمَانِعُ", transliteration: "Al-Mani'", meaning: "The Preventer" },
  { id: 91, name: "الضَّارَّ", transliteration: "Ad-Darr", meaning: "The Distresser" },
  { id: 92, name: "النَّافِعُ", transliteration: "An-Nafi'", meaning: "The Propitious" },
  { id: 93, name: "النُّورُ", transliteration: "An-Nur", meaning: "The Light" },
  { id: 94, name: "الْهَادِي", transliteration: "Al-Hadi", meaning: "The Guide" },
  { id: 95, name: "الْبَدِيعُ", transliteration: "Al-Badi", meaning: "The Incomparable" },
  { id: 96, name: "اَلْبَاقِي", transliteration: "Al-Baqi", meaning: "The Everlasting" },
  { id: 97, name: "الْوَارِثُ", transliteration: "Al-Warith", meaning: "The Supreme Inheritor" },
  { id: 98, name: "الرَّشِيدُ", transliteration: "Ar-Rashid", meaning: "The Guide to the Right Path" },
  { id: 99, name: "الصَّبُورُ", transliteration: "As-Sabur", meaning: "The Patient" }
];

export default function AsmaUlHusna() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const [search, setSearch] = useState("");

  const filteredNames = ASMA_UL_HUSNA.filter(
    (n) =>
      n.meaning.toLowerCase().includes(search.toLowerCase()) ||
      n.transliteration.toLowerCase().includes(search.toLowerCase()) ||
      n.name.includes(search)
  );

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className={`text-3xl font-bold ${isRtl ? 'font-arabic-ui' : ''}`}>
            {isRtl ? "أسماء الله الحسنى" : "99 Names of Allah"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {isRtl
              ? "تعرف على أسماء الله الحسنى ومعانيها"
              : "Learn the 99 Names of Allah and their meanings"}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
            <Search className="h-4 w-4" />
          </div>
          <Input
            type="search"
            placeholder={isRtl ? "ابحث بالاسم أو المعنى..." : "Search by name or meaning..."}
            className="pl-10 bg-card/50 backdrop-blur-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filteredNames.map((n) => (
          <Card key={n.id} className="p-6 flex flex-col items-center justify-center text-center gap-4 border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-lg transition-all">
            <div className="text-muted-foreground text-sm font-medium opacity-50 absolute top-4 left-4">
              {n.id}
            </div>
            <div className="mt-2 text-4xl font-quran text-emerald py-4" dir="rtl">
              {n.name}
            </div>
            <div className="space-y-1">
              <div className="font-semibold text-lg text-foreground">{n.transliteration}</div>
              <div className="text-sm text-muted-foreground">{n.meaning}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
