"use client";

import { useMemo } from "react";
import LineChart from "@/app/(student)/ogrenci/(utils)/components/Charts/lineChart";
import {
  Card,
  EmptyChart,
} from "@/app/(student)/ogrenci/(utils)/components/card/card";
import {
  percentColor,
  PillLink,
} from "@/app/(student)/ogrenci/(utils)/components/testResults/resultParts";
import {
  buildLevelUpData,
  buildReadingScoreData,
} from "@/app/(student)/ogrenci/(utils)/helpers/readingScore";

const ROUTES = {
  fastReadingTest: "/ogrenci/okuma-anlama-testleri/hizli-okuma-testi",
  fastReadingProgress:
    "/ogrenci/okuma-anlama-testleri/hizli-okuma-testi-gelisim",
  understandingTest: "/ogrenci/okuma-anlama-testleri/anlama-testi",
  understandingProgress: "/ogrenci/okuma-anlama-testleri/anlama-testi-gelisim",
  levelUpTest: "/ogrenci/kelime-egzersizleri/seviye-yukselt",
  levelUpProgress: "/ogrenci/kelime-egzersizleri/seviye-gelisim",
  lessons: "/ogrenci/dersler",
};

// Module-level so the chart options stay memoised between renders.
const formatWpm = (v: number) => `${Math.round(v)} kelime/dk`;
const formatPercent = (v: number) => `%${Math.round(v)}`;

export type LessonSummary = {
  correct?: number;
  done?: number;
  total?: number;
} | null;

/**
 * A student's progress: Hızlı Okuma, Anlama and Seviye line charts plus the
 * lesson completion card, in a 2×2 grid. Used on the student home and, with
 * `readOnly`, in the admin "Eğitim Sonuçları" popup (no links to student
 * pages, neutral wording).
 */
export default function ProgressCharts({
  attempts,
  lessons,
  readOnly = false,
}: {
  /** Raw Attempt rows of any variant, in any order. */
  attempts: any[] | null | undefined;
  lessons: LessonSummary;
  readOnly?: boolean;
}) {
  const { fastReading, understanding } = useMemo(
    () => buildReadingScoreData(attempts),
    [attempts],
  );
  const levelUp = useMemo(() => buildLevelUpData(attempts), [attempts]);

  const link = (href: string, text = "Gelişimi gör") =>
    readOnly ? undefined : <PillLink href={href} text={text} />;
  const empty = (href: string) =>
    readOnly ? (
      <EmptyChart text="Henüz test sonucu yok." href={null} />
    ) : (
      <EmptyChart href={href} />
    );

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card
        title="Hızlı Okuma Gelişimi"
        chart
        action={link(ROUTES.fastReadingProgress)}
      >
        {fastReading.points.length ? (
          <LineChart
            name="Okuma Hızı"
            data={fastReading.points.map((p) => p.wpm)}
            categories={fastReading.points.map((p) => p.date)}
            formatValue={formatWpm}
            min={0}
          />
        ) : (
          empty(ROUTES.fastReadingTest)
        )}
      </Card>
      <Card
        title="Anlama Gelişimi"
        chart
        action={link(ROUTES.understandingProgress)}
      >
        {understanding.points.length ? (
          <LineChart
            name="Anlama"
            data={understanding.points.map((p) => p.correct)}
            categories={understanding.points.map((p) => p.date)}
            formatValue={formatPercent}
            min={0}
            max={100}
          />
        ) : (
          empty(ROUTES.understandingTest)
        )}
      </Card>
      <Card title="Seviye Gelişimi" chart action={link(ROUTES.levelUpProgress)}>
        {levelUp.points.length ? (
          <LineChart
            name="Seviye Geçme Yüzdesi"
            data={levelUp.points.map((p) => p.correct)}
            categories={levelUp.points.map((p) => p.date)}
            formatValue={formatPercent}
            min={0}
            max={100}
          />
        ) : (
          empty(ROUTES.levelUpTest)
        )}
      </Card>
      <Card
        title="Ders İlerlemesi"
        chart
        action={link(ROUTES.lessons, "Derslere git")}
      >
        <LessonProgress
          percent={lessons?.correct ?? 0}
          done={lessons?.done ?? 0}
          total={lessons?.total ?? 0}
          readOnly={readOnly}
        />
      </Card>
    </div>
  );
}

/** Lesson completion: big percentage, exercise count and a progress bar. */
function LessonProgress({
  percent,
  done,
  total,
  readOnly,
}: {
  percent: number;
  done: number;
  total: number;
  readOnly: boolean;
}) {
  const pct = Math.max(0, Math.min(100, percent));

  if (!total) {
    return readOnly ? (
      <EmptyChart text="Atanmış ders yok." href={null} />
    ) : (
      <EmptyChart
        text="Henüz size atanmış bir ders yok."
        href={ROUTES.lessons}
        linkText="Derslere git →"
      />
    );
  }

  return (
    <div className="flex h-full flex-col justify-center gap-5 rounded-lg bg-brand-tertiary-10 p-6">
      <div>
        <p className="font-oswald text-5xl font-semibold tabular-nums text-brand-primary-200">
          %{pct}
        </p>
        <p className="mt-1 text-sm text-gray-600">
          <span className="font-semibold text-brand-primary-200">
            {done} / {total}
          </span>{" "}
          egzersiz tamamlandı
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Ders ilerlemesi"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-3 w-full overflow-hidden rounded-full bg-brand-tertiary-50"
      >
        <div
          className="h-full rounded-full transition-[width]"
          style={{ width: `${pct}%`, backgroundColor: percentColor(pct) }}
        />
      </div>
      <p className="text-sm text-gray-500">
        {done === total
          ? readOnly
            ? "Tüm egzersizler tamamlandı."
            : "Tebrikler, tüm egzersizleri tamamladınız!"
          : `${total - done} egzersiz kaldı.`}
      </p>
    </div>
  );
}
