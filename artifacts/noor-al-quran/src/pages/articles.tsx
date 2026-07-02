import { useSettings } from "@/hooks/use-settings";
import { Card } from "@/components/ui/card";
import { Link, useRoute } from "wouter";
import { ChevronRight, ArrowLeft } from "lucide-react";

const ARTICLES = [
  {
    slug: "five-pillars",
    titleEn: "The Five Pillars of Islam",
    titleAr: "أركان الإسلام الخمسة",
    excerpt: "Understanding the foundational practices that shape a Muslim's life and faith.",
    content: "The Five Pillars of Islam form the foundation of a Muslim's life, practice, and faith. They are the core duties that every Muslim is obligated to fulfill. The first pillar is the Shahada (Declaration of Faith), the sincere recitation that there is no god but Allah, and Muhammad is His messenger. This profound statement encapsulates the essence of monotheism. The second pillar is Salah (Prayer), performing the five daily prayers at their appointed times. This continuous connection with the Creator keeps a believer grounded. The third is Zakat (Charity), giving a prescribed portion of one's wealth to the needy, purifying both the soul and the wealth. The fourth is Sawm (Fasting) during the month of Ramadan, teaching self-discipline, empathy for the poor, and consciousness of God. The fifth is Hajj (Pilgrimage), a once-in-a-lifetime journey to Mecca for those who are physically and financially able. Together, these pillars cultivate a life of purpose, community, and spiritual awareness."
  },
  {
    slug: "significance-of-salah",
    titleEn: "The Significance of Salah",
    titleAr: "أهمية الصلاة",
    excerpt: "How the five daily prayers connect us to our Creator and bring peace to our hearts.",
    content: "Salah, the ritual prayer performed five times a day, is more than just a religious obligation; it is a profound spiritual connection between the servant and the Creator. In a world full of distractions, Salah serves as an anchor, pulling us back to what truly matters. When a believer stands in prayer, they are in a direct conversation with Allah. It is an opportunity to express gratitude, seek forgiveness, and ask for guidance. The physical movements of Salah—standing, bowing, and prostrating—symbolize complete submission and humility before God. The highest point of this submission is in Sujud (prostration), where the believer is physically lowest but spiritually closest to Allah. Maintaining regular prayer instills discipline, time management, and continuous God-consciousness (Taqwa) throughout the day, providing an oasis of peace amidst the turbulence of daily life."
  },
  {
    slug: "understanding-tawakkul",
    titleEn: "Understanding Tawakkul",
    titleAr: "مفهوم التوكل على الله",
    excerpt: "Trusting in Allah's plan while taking necessary actions in our daily lives.",
    content: "Tawakkul is the Islamic concept of complete reliance and trust in Allah's plan. However, true Tawakkul is often misunderstood as fatalism or inaction. The Prophet Muhammad (peace be upon him) beautifully clarified this when a man asked if he should tie his camel or trust in Allah. The Prophet replied: 'Tie her and trust in Allah.' Tawakkul requires us to do our utmost—to study, to work, to seek medical treatment—while simultaneously knowing that the ultimate outcome lies solely in the hands of Allah. When we practice true Tawakkul, we are freed from crippling anxiety and stress about the future. If things go our way, we are grateful. If they don't, we remain patient, knowing that Allah's wisdom far exceeds our own, and what may appear as a setback could be a hidden blessing."
  },
  {
    slug: "etiquette-of-quran",
    titleEn: "Etiquette of Reading Quran",
    titleAr: "آداب تلاوة القرآن",
    excerpt: "The proper manners and spiritual state for engaging with the Word of Allah.",
    content: "The Quran is not merely a book; it is the literal Word of Allah. Therefore, engaging with it requires specific etiquettes (Adab) that reflect our reverence and respect. Before touching the Quran, a Muslim should be in a state of physical purity (Wudu). It is recommended to find a clean, quiet space and face the Qibla if possible. We begin the recitation by seeking refuge in Allah from Satan (Ta'awwudh) and invoking the name of Allah (Basmalah). The recitation itself should be unhurried, measured, and reflective (Tartil). The goal is not just to read words, but to let the meanings penetrate the heart. When reading verses of mercy, one should pause to ask for it; when reading verses of punishment, one should seek refuge. Handling the physical book with care, never placing it on the floor, and giving it our undivided attention are all outward signs of our inward devotion to the divine message."
  },
  {
    slug: "virtues-of-ramadan",
    titleEn: "The Virtues of Ramadan",
    titleAr: "فضائل شهر رمضان",
    excerpt: "Exploring the blessings and transformative power of the holy month of fasting.",
    content: "Ramadan is the crown jewel of the Islamic calendar, a month of unparalleled spiritual opportunity and physical discipline. It is the month in which the Quran was first revealed as a guidance for humanity. Fasting from dawn to sunset is not merely abstaining from food and drink; it is a comprehensive training in self-restraint, intended to cultivate Taqwa (God-consciousness). Through the pangs of hunger, believers develop profound empathy for the less fortunate, inspiring generosity and charitable acts. The nights of Ramadan are alive with Taraweeh prayers and the recitation of the Quran, culminating in the search for Laylat al-Qadr (The Night of Decree), a night described as better than a thousand months. Ramadan is a spiritual reset, a time for repentance, and an opportunity to shed bad habits and emerge with a purified heart and a strengthened connection to Allah."
  },
  {
    slug: "concept-of-sabr",
    titleEn: "The Concept of Sabr",
    titleAr: "مفهوم الصبر",
    excerpt: "Patience and perseverance as core traits of a believer in times of hardship.",
    content: "Sabr, typically translated as patience, is a multifaceted virtue in Islam that encompasses perseverance, endurance, and self-restraint. It is one of the most frequently mentioned qualities in the Quran. Sabr takes three main forms: patience in fulfilling the commands of Allah, patience in abstaining from what Allah has forbidden, and patience in enduring the trials and tribulations of life. A believer understands that life is a test, and hardships are inevitable. True Sabr is not passive resignation; it is maintaining a positive attitude and unwavering faith in Allah amidst difficulties. The Prophet Muhammad (peace be upon him) taught that the real Sabr is demonstrated at the first stroke of calamity. The reward for Sabr is immense, as the Quran promises that 'Indeed, the patient will be given their reward without account.' Through Sabr, adversities become opportunities for spiritual elevation and closeness to the Divine."
  }
];

export default function Articles() {
  const { settings } = useSettings();
  const isRtl = settings.language === "ar";
  const [match, params] = useRoute("/articles/:slug");

  if (match && params?.slug) {
    const article = ARTICLES.find((a) => a.slug === params.slug);
    
    if (!article) return <div>Article not found</div>;

    return (
      <div className="max-w-3xl mx-auto space-y-8 pb-8 animate-in fade-in duration-500">
        <Link href="/articles" className="inline-flex items-center text-emerald hover:text-emerald/80 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {isRtl ? "العودة إلى المقالات" : "Back to Articles"}
        </Link>
        <div className="space-y-4">
          <h1 className={`text-4xl font-bold ${isRtl ? 'font-arabic-ui' : ''}`}>
            {isRtl ? article.titleAr : article.titleEn}
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed">
            {article.excerpt}
          </p>
        </div>
        <div className="h-px bg-border/50 w-full" />
        <div className="prose prose-lg dark:prose-invert max-w-none text-foreground/90 leading-loose">
          <p>{article.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8 animate-in fade-in duration-500">
      <div>
        <h1 className={`text-3xl font-bold ${isRtl ? 'font-arabic-ui' : ''}`}>
          {isRtl ? "المقالات والدروس" : "Articles & Lessons"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {isRtl
            ? "تأملات ودروس في مواضيع إسلامية متنوعة"
            : "Reflections and lessons on various Islamic topics"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {ARTICLES.map((article) => (
          <Link key={article.slug} href={`/articles/${article.slug}`}>
            <Card className="p-6 h-full flex flex-col justify-between bg-card/50 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all hover:-translate-y-1 cursor-pointer">
              <div className="space-y-4">
                <h2 className={`text-2xl font-bold ${isRtl ? 'font-arabic-ui text-right' : ''}`}>
                  {isRtl ? article.titleAr : article.titleEn}
                </h2>
                <p className={`text-muted-foreground ${isRtl ? 'text-right' : ''}`}>
                  {article.excerpt}
                </p>
              </div>
              <div className={`mt-6 flex items-center text-emerald font-medium ${isRtl ? 'justify-end' : ''}`}>
                {isRtl ? "اقرأ المزيد" : "Read More"}
                <ChevronRight className={`w-4 h-4 ${isRtl ? 'mr-1 rotate-180' : 'ml-1'}`} />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
