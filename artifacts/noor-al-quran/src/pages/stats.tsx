import { useMemo } from "react";
import { statsStore } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { 
  Flame, 
  BookOpen, 
  Clock, 
  Calendar,
  TrendingUp
} from "lucide-react";
import { format, subDays, startOfDay } from "date-fns";
import { ar } from "date-fns/locale";

export default function Stats() {
  const stats = useMemo(() => statsStore.getAll(), []);
  const streak = useMemo(() => statsStore.getCurrentStreak(), []);
  const totals = useMemo(() => statsStore.getTotals(), []);

  const last7DaysData = useMemo(() => {
    const data = [];
    const today = startOfDay(new Date());
    for (let i = 6; i >= 0; i--) {
      const d = subDays(today, i);
      const dateKey = format(d, "yyyy-MM-dd");
      const entry = stats.find((s) => s.date === dateKey);
      data.push({
        date: format(d, "EEE", { locale: ar }),
        fullDate: dateKey,
        ayahs: entry?.ayahsRead || 0,
        minutes: entry?.minutesSpent || 0,
      });
    }
    return data;
  }, [stats]);

  const chartConfig = {
    ayahs: {
      label: "الآيات المقروءة",
      color: "hsl(var(--primary))",
    },
    minutes: {
      label: "دقائق القراءة",
      color: "hsl(var(--accent))",
    },
  };

  return (
    <div className="container mx-auto p-4 space-y-8 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold font-arabic-ui">إحصائيات القراءة</h1>
        <p className="text-muted-foreground">تابع تقدمك اليومي والأسبوعي في قراءة القرآن الكريم.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الاستمرارية (Streak)</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{streak} يوم</div>
            <p className="text-xs text-muted-foreground">أيام متتالية من القراءة</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">إجمالي الآيات</CardTitle>
            <BookOpen className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalAyahs}</div>
            <p className="text-xs text-muted-foreground">آية تم قراءتها إجمالاً</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">وقت القراءة</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalMinutes} دقيقة</div>
            <p className="text-xs text-muted-foreground">إجمالي الوقت المقضي</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">الأيام النشطة</CardTitle>
            <Calendar className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totals.totalDays} يوم</div>
            <p className="text-xs text-muted-foreground">إجمالي أيام استخدام التطبيق</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            نشاط آخر 7 أيام
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ChartContainer config={chartConfig}>
              <BarChart data={last7DaysData}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  tickLine={false} 
                  axisLine={false} 
                  tickMargin={8}
                />
                <YAxis hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar 
                  dataKey="ayahs" 
                  fill="var(--color-ayahs)" 
                  radius={[4, 4, 0, 0]} 
                  name="الآيات"
                />
              </BarChart>
            </ChartContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">توزيع الوقت (آخر 7 أيام)</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="h-[250px] w-full">
              <ChartContainer config={chartConfig}>
                <BarChart data={last7DaysData} layout="vertical">
                  <CartesianGrid horizontal={false} strokeDasharray="3 3" opacity={0.3} />
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="date" 
                    type="category" 
                    tickLine={false} 
                    axisLine={false} 
                    tickMargin={8}
                    width={40}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="minutes" 
                    fill="var(--color-minutes)" 
                    radius={[0, 4, 4, 0]} 
                    name="الدقائق"
                  />
                </BarChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">سجل النشاط الأخير</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.slice(-5).reverse().map((entry) => (
                <div key={entry.date} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">{format(new Date(entry.date), "PPP", { locale: ar })}</p>
                    <p className="text-sm text-muted-foreground">{entry.ayahsRead} آية</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{entry.minutesSpent} دقيقة</p>
                  </div>
                </div>
              ))}
              {stats.length === 0 && (
                <p className="text-center text-muted-foreground py-8">لا يوجد نشاط مسجل بعد. ابدأ القراءة لتظهر إحصائياتك هنا.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
