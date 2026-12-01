"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  formatDateTime,
  mapStudyGroup,
} from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";
import {
  MdGroups,
  MdHourglassBottom,
  MdHourglassTop,
  MdPlayCircle,
} from "react-icons/md";

import SpeedGauge, {
  GAUGE_COLORS,
} from "@/app/(ogrenci)/ogrenci/(utils)/components/speedGauge/speedGauge";
import Button from "@/app/(ogrenci)/ogrenci/(utils)/components/button/button";
import LineChart from "@/app/(ogrenci)/ogrenci/(utils)/components/Charts/lineChart";
import Widget from "@/app/(ogrenci)/ogrenci/(utils)/components/widget/widget";
import {
  Card,
  EmptyChart,
} from "@/app/(ogrenci)/ogrenci/(utils)/components/card/card";
import {
  percentColor,
  PillLink,
} from "@/app/(ogrenci)/ogrenci/(utils)/components/testResults/resultParts";
import {
  buildLevelUpData,
  buildReadingScoreData,
} from "@/app/(ogrenci)/ogrenci/(utils)/helpers/readingScore";
import Popup from "./components/popup/popup";
import { fetchData } from "./lib/fetchData/fetchData";

export default function HomeClient({ user, progressSummary }: any) {
  const [isShowTermsAgreedPopUp, setIsShowTermsAgreedPopUp] = useState(false);
  const [isShowIntroTestPopUp, setIsShowIntroTestPopUp] = useState(false);
  const [isTermsPolicy, setIsTermsPolicy] = useState(false);

  useEffect(() => {
    // check termsAgreed and introTestTaken
    if (!user?.Student) return;
    if (!user.Student.termsAgreed) {
      setIsShowTermsAgreedPopUp(true);
      setIsShowIntroTestPopUp(false);
      return;
    }

    if (user.Student.termsAgreed && user.Student.introTestTaken < 3) {
      setIsShowIntroTestPopUp(true);
    }
  }, [user?.Student?.termsAgreed, user?.Student?.introTestTaken]);

  const attempts = user?.Student?.attempts;
  const { fastReading, understanding } = useMemo(
    () => buildReadingScoreData(attempts),
    [attempts],
  );
  const levelUp = useMemo(() => buildLevelUpData(attempts), [attempts]);

  const handleUserPolicy = async () => {
    const { Student } = user;
    const studentData = { ...Student, termsAgreed: true };
    try {
      setIsTermsPolicy(true);
      const res = await fetchData({
        apiPath: "/api/students",
        method: "PUT",
        payload: studentData,
      });
      if (res && res.introTestTaken < 3) {
        setIsShowTermsAgreedPopUp(false);
        setIsShowIntroTestPopUp(true);
        return;
      }
      setIsShowTermsAgreedPopUp(false);
      setIsShowIntroTestPopUp(false);
      setIsTermsPolicy(false);
    } catch (error) {
      console.error("Error updating termsAgreed status:", error);
      setIsShowTermsAgreedPopUp(false);
      setIsShowIntroTestPopUp(false);
      setIsTermsPolicy(false);
    }
  };

  const lessonsPercent = progressSummary?.lessons?.correct || 0;
  const startDate = formatDateTime(user?.Student?.startDate);
  const endDate = formatDateTime(user?.Student?.endDate);

  return (
    <section className="flex w-full flex-col gap-5 p-3 lg:p-5">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-primary-200 via-brand-primary-150 to-brand-primary-100 px-5 py-6 text-white shadow-sm sm:px-8 sm:py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-primary-50/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-brand-secondary-300/20 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-oswald text-2xl leading-tight sm:text-3xl">
              <span className="font-light text-white/80">Hoş geldin, </span>
              <span className="font-semibold">{user?.name}</span>
            </h1>
            <p className="mt-2 text-sm text-white/70">
              Bugün okuma hızını bir adım daha ileri taşımaya hazır mısın?
            </p>
          </div>
          <Link
            href="/ogrenci/dersler"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-secondary-300 px-5 py-3 font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-brand-secondary-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <MdPlayCircle className="h-6 w-6" aria-hidden="true" />
            Eğitime Başla
          </Link>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Widget
          icon={<MdGroups className="h-7 w-7" aria-hidden="true" />}
          description="Eğitim Grubunuz"
          title={
            user?.Student ? mapStudyGroup(user?.Student?.studyGroup) : null
          }
        />
        <Widget
          icon={<MdHourglassTop className="h-7 w-7" aria-hidden="true" />}
          description="Eğitim Başlangıç"
          title={startDate}
        />
        <Widget
          icon={<MdHourglassBottom className="h-7 w-7" aria-hidden="true" />}
          description="Eğitim Bitiş"
          title={endDate}
        />
      </div>

      {/* Gauges */}
      <Card
        title="Genel Durumunuz"
        action={
          <ul
            aria-label="Renk açıklaması"
            className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500"
          >
            {GAUGE_LEGEND.map(({ color, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                {label}
              </li>
            ))}
          </ul>
        }
      >
        <div className="grid gap-8 sm:grid-cols-3 sm:gap-4">
          <SpeedGauge
            label="Dersler"
            unit="%"
            prefixUnit
            max={100}
            value={lessonsPercent}
          />
          <SpeedGauge
            label="Okuma Hızınız"
            unit="kl/dk"
            max={1500}
            value={progressSummary?.fastReadingProgress?.wpm}
            zones={READING_ZONES}
          />
          <SpeedGauge
            label="Anlama Oranınız"
            unit="%"
            prefixUnit
            max={100}
            value={progressSummary?.fastUnderstandingProgress?.correct}
          />
        </div>
      </Card>

      {/* Progress charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          title="Hızlı Okuma Gelişimi"
          chart
          action={
            <PillLink href={ROUTES.fastReadingProgress} text="Gelişimi gör" />
          }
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
            <EmptyChart href={ROUTES.fastReadingTest} />
          )}
        </Card>
        <Card
          title="Anlama Gelişimi"
          chart
          action={
            <PillLink href={ROUTES.understandingProgress} text="Gelişimi gör" />
          }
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
            <EmptyChart href={ROUTES.understandingTest} />
          )}
        </Card>
        <Card
          title="Seviye Gelişimi"
          chart
          action={
            <PillLink href={ROUTES.levelUpProgress} text="Gelişimi gör" />
          }
        >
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
            <EmptyChart href={ROUTES.levelUpTest} />
          )}
        </Card>
        <Card
          title="Ders İlerlemesi"
          chart
          action={<PillLink href={ROUTES.lessons} text="Derslere git" />}
        >
          <LessonProgress
            percent={lessonsPercent}
            done={progressSummary?.lessons?.done ?? 0}
            total={progressSummary?.lessons?.total ?? 0}
          />
        </Card>
      </div>

      {isShowTermsAgreedPopUp ? (
        <Popup
          overlayClass="z-[51]"
          showCloseIcon={false}
          show={isShowTermsAgreedPopUp}
          onClose={() => setIsShowTermsAgreedPopUp(false)}
          bodyClass="!py-0"
        >
          <h1 className="mb-5 border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-8 py-4 font-oswald text-xl font-semibold text-brand-primary-200">
            Kullanım Sözleşmesi
          </h1>
          <div className="space-y-5 px-8 pb-8 text-justify text-sm leading-relaxed text-gray-700">
            <p>
              HappyBrains Etkin Hızlı Okuma (MY&EHO) yazılımına ilişkin telif
              hakkı ve bu yazılımda yer alan bilgilerin ve yazılımların telif
              hakları HappyBrains'a aittir. Tüm hakları saklıdır. Bu yazılımda
              yer alan bilgi ve yazılım yeniden üretilemez, çoğaltılamaz,
              kopyalanamaz, aktarılamaz, dağıtılamaz, depolanamaz,
              değiştirilemez, indirilemez veya HappyBrains önceden yazılı bir
              onay vermeden herhangi bir ticari amaçla, başka şekillerde
              kullanılamaz.
            </p>
            <p>
              Bu bilgi veya yazılım hiçbir koşulda üçüncü şahıslara tedarik
              edilemez. Aksi takdirde Telif Hakları kanunu gereğince hukuki
              işlem başlatıcaktır. Bu yazılım eğitim amaçlı hazırlanmış olup,
              kullanıcılara hediye edilmiştir.
            </p>
            <Button
              isSubmiting={isTermsPolicy}
              loading={isTermsPolicy}
              text="Okudum Onayladım"
              onClick={handleUserPolicy}
              className="!bg-brand-primary-100 hover:!bg-brand-primary-150 transition-colors"
            />
          </div>
        </Popup>
      ) : null}

      {isShowIntroTestPopUp ? (
        <Popup
          overlayClass="z-[51]"
          showCloseIcon={false}
          show={isShowIntroTestPopUp}
          onClose={() => setIsShowIntroTestPopUp(false)}
          bodyClass="block !py-0 w-full"
        >
          <h1 className="mb-5 border-b border-brand-tertiary-100 bg-brand-tertiary-10 px-8 py-4 font-oswald text-xl font-semibold text-brand-primary-200">
            Seviye Belirleme Testi
          </h1>

          <div className="space-y-5 px-8 pb-8 text-justify text-sm leading-relaxed text-gray-700">
            <p>
              Hızlı Okuma uygulamasına hoş geldiniz! Eğitim programımıza
              başlamadan önce, okuma hızınızı ve anlama becerilerinizi
              değerlendirmek için kısa bir seviye belirleme testi yapmanızı
              öneriyoruz. Bu test, mevcut okuma seviyenizi anlamamıza ve size en
              uygun eğitim materyallerini sunmamıza yardımcı olacaktır.
            </p>
            <p>
              Üç farklı test (test1, test2, test3), okuma hızınızı ve anlama
              becerilerinizi ölçmek için tasarlanmıştır. Testi tamamladıktan
              sonra sonuçlarınızı analiz edecek ve eğitim programınızı
              kişiselleştireceğiz. Bu sayede öğrenme deneyiminizi optimize
              ederek hedeflerinize daha hızlı ulaşmanıza yardımcı olacağız.
            </p>
            <p>Hazırsanız, BAŞLA butonuna basarak hemen başlayabilirsiniz.</p>
            <Link
              href={`/ogrenci/okuma-anlama-testleri/anlama-testi?introtest=${(
                user?.Student.introTestTaken + 1
              ).toString()}`}
              className="block"
            >
              <Button
                icon={<MdPlayCircle className="w-6 h-6 text-white" />}
                text="TEST BAŞLA"
                className="!bg-brand-primary-100 hover:!bg-brand-primary-150 transition-colors"
              />
            </Link>
          </div>
        </Popup>
      ) : null}
    </section>
  );
}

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

/** Lesson completion: big percentage, exercise count and a progress bar. */
function LessonProgress({
  percent,
  done,
  total,
}: {
  percent: number;
  done: number;
  total: number;
}) {
  const pct = Math.max(0, Math.min(100, percent));

  if (!total) {
    return (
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
          ? "Tebrikler, tüm egzersizleri tamamladınız!"
          : `${total - done} egzersiz kaldı.`}
      </p>
    </div>
  );
}

const GAUGE_LEGEND = [
  { color: GAUGE_COLORS.low, label: "Çok zayıf, geliştirin" },
  { color: GAUGE_COLORS.mid, label: "Biraz daha gayret" },
  { color: GAUGE_COLORS.high, label: "Çok güzel, devam et" },
];

const READING_ZONES = [
  { to: 100, color: GAUGE_COLORS.low, label: "Çok zayıf, geliştirin" },
  { to: 200, color: GAUGE_COLORS.mid, label: "Biraz daha gayret" },
  { to: 1500, color: GAUGE_COLORS.high, label: "Çok güzel, devam et" },
];
