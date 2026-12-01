"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ReactNode, useEffect, useMemo, useState } from "react";
import {
  formatDateTime,
  mapStudyGroup,
} from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";
import {
  MdGroups,
  MdHourglassBottom,
  MdHourglassTop,
  MdInsights,
  MdPlayCircle,
} from "react-icons/md";

import Button from "@/app/(ogrenci)/ogrenci/(utils)/components/button/button";
import PieChart from "@/app/(ogrenci)/ogrenci/(utils)/components/Charts/pieChart";
import Widget from "@/app/(ogrenci)/ogrenci/(utils)/components/widget/widget";
import BarChart from "@/app/(ogrenci)/ogrenci/(utils)/components/Charts/barChart";
import { companyInfo } from "@/app/(ogrenci)/ogrenci/(utils)/constants/constants";
import Popup from "./components/popup/popup";
import { fetchData } from "./lib/fetchData/fetchData";

const SpeedGauge = dynamic(
  () =>
    import("@/app/(ogrenci)/ogrenci/(utils)/components/speedGauge/speedGauge"),
  {
    ssr: false,
  },
);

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

  const buildData = (
    key: "wpm" | "correct" | "wpc" | "wpf",
    variant: string,
  ) => {
    const filtered = formatted.filter((i: any) => i.variant === variant);
    return {
      data: filtered.map((i: any) => i[key]),
      categories: filtered.map((i: any) => i.category),
    };
  };

  const attempts = user?.Student?.attempts || [];
  const formatted = attempts?.map(
    ({ wpm, createdAt, correct, variant, wpf }: any) => ({
      wpm,
      wpf,
      correct,
      variant,
      category: formatDateTime(createdAt),
    }),
  );

  const fastReadingData = useMemo(() => {
    if (!attempts?.length) return { data: [], categories: [] };
    return buildData("wpm", "FASTREADING");
  }, [attempts]);

  const fastVisionData = useMemo(() => {
    if (!attempts?.length) return { data: [], categories: [] };
    return buildData("wpf", "FASTVISION");
  }, [attempts]);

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

  const readingWpm = progressSummary?.fastReadingProgress?.wpm ?? 0;
  const lessonsPercent = progressSummary?.lessons?.correct || 0;
  const understandingPercent =
    progressSummary?.fastUnderstandingProgress?.correct || 0;
  const startDate = formatDateTime(user?.Student?.startDate);
  const endDate = formatDateTime(user?.Student?.endDate);

  const pieOptions = (labels: string[]) => ({
    chart: { id: "basic-pie", type: "pie" },
    labels,
    colors: [companyInfo.chartColor, "#D6E4F0"],
    legend: { position: "bottom" },
  });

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
        <div className="grid min-h-[180px] gap-4 sm:grid-cols-3">
          <SpeedGauge
            title="Dersler %${value}"
            max={100}
            value={lessonsPercent}
            needleColor={companyInfo.chartColor}
          />
          <SpeedGauge
            title={`Okuma Hızınız ${readingWpm} kl/dk`}
            max={1500}
            value={readingWpm > 1500 ? 1500 : readingWpm}
            ranges={{ red: [0, 200], blue: [100, 500], green: [500, 1500] }}
            segmentsList={[
              { start: 0, end: 100, color: "#ff1d00" },
              { start: 100, end: 200, color: "#1c7ff3" },
              { start: 200, end: 500, color: "#0cc042" },
              { start: 500, end: 750, color: "#0cc042" },
              { start: 750, end: 1000, color: "#0cc042" },
              { start: 1000, end: 1500, color: "#0cc042" },
            ]}
            needleColor={companyInfo.chartColor}
          />
          <SpeedGauge
            title="Anlama Hızınız %${value}"
            max={100}
            value={understandingPercent}
            needleColor={companyInfo.chartColor}
          />
        </div>
      </Card>

      {/* Bar charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Seviye Gelişim Durumunuz" chart>
          {fastVisionData.data.length ? (
            <BarChart
              chartData={[
                {
                  name: "Görme Alanı (kelime/çerçeve)",
                  data: fastVisionData.data,
                },
              ]}
              chartOptions={{
                chart: { id: "basic-bar" },
                colors: [companyInfo.chartColor],
                xaxis: { categories: fastVisionData.categories },
              }}
            />
          ) : (
            <EmptyChart />
          )}
        </Card>
        <Card title="Hızlı Okuma Gelişim Durumunuz" chart>
          {fastReadingData.data.length ? (
            <BarChart
              chartData={[{ name: "Okuma Hızı", data: fastReadingData.data }]}
              chartOptions={{
                chart: { id: "basic-bar" },
                colors: [companyInfo.chartColor],
                xaxis: { categories: fastReadingData.categories },
              }}
            />
          ) : (
            <EmptyChart />
          )}
        </Card>
      </div>

      {/* Pie charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Yapılan Ödev Grafiği" chart>
          <PieChart
            chartOptions={pieOptions(["Yapılan Ders", "Yapılmayan Ders"])}
            chartData={[lessonsPercent, 100 - lessonsPercent]}
          />
        </Card>
        <Card title="Anlama Oranı" chart>
          <PieChart
            chartOptions={pieOptions(["Anlama Oranı", "Anlama Oranı Dışında"])}
            chartData={[understandingPercent, 100 - understandingPercent]}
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

const GAUGE_LEGEND = [
  { color: "#ff1d00", label: "Çok zayıf, geliştirin" },
  { color: "#1c7ff3", label: "Başarmak için biraz daha gayret" },
  { color: "#0cc042", label: "Çok güzel, devam et" },
];

function Card({
  title,
  action,
  chart = false,
  children,
}: {
  title: string;
  /** Optional content on the right of the header (e.g. a legend). */
  action?: ReactNode;
  chart?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex flex-col rounded-xl border border-brand-tertiary-100 bg-white p-5 shadow-sm ${
        chart ? "h-[400px]" : ""
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="font-oswald text-lg font-normal text-brand-primary-200">
          {title}
        </h2>
        {action}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-brand-tertiary-100 bg-brand-tertiary-10 p-6 text-center">
      <MdInsights
        className="h-10 w-10 text-brand-primary-50"
        aria-hidden="true"
      />
      <p className="text-sm text-gray-600">Henüz test sonucunuz yok.</p>
      <Link
        href="/ogrenci/okuma-anlama-testleri"
        className="text-sm font-semibold text-brand-primary-100 hover:underline"
      >
        Teste başla →
      </Link>
    </div>
  );
}
