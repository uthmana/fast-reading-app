"use client";
import React from "react";
import {
  MdGroups,
  MdHowToReg,
  MdBusiness,
  MdPendingActions,
  MdTrendingUp,
  MdPayments,
  MdSchool,
  MdEventBusy,
  MdErrorOutline,
} from "react-icons/md";
import Chart from "./(utils)/components/charts/Chart";
import StatCard from "./(utils)/components/statCard/StatCard";
import TableBuilder from "./(utils)/components/tableBuilder";
import { studyGroupOptions } from "./(utils)/constants/constant";
import { formatNumberLocale } from "./(utils)/helpers";
import { DashboardStats } from "./(utils)/lib/dataModel";

const registrationTypeNames: Record<string, string> = {
  FRANCHISE: "Bayilik",
  TRIAL_CLASS: "Deneme Dersi",
  GENERAL_INFO: "Genel Bilgi",
};

const studyGroupName = (value: string) =>
  studyGroupOptions.find((o) => o.value === value)?.name ?? value;

const fmt = (n: number) => formatNumberLocale(n) || 0;

function Panel({
  title,
  className = "",
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`min-w-0 overflow-hidden rounded-xl border border-brand-tertiary-100 bg-white shadow-sm ${className}`}
    >
      <h2 className="border-b border-brand-tertiary-50 px-4 py-3 font-oswald text-lg text-brand-primary-200">
        {title}
      </h2>
      <div className="p-4">{children}</div>
    </section>
  );
}

function UsageStat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="rounded-lg bg-brand-tertiary-10 px-4 py-5">
      <p className="font-oswald text-4xl text-brand-primary-200">{value}</p>
      <p className="mt-1 text-sm text-gray-500">{label}</p>
    </div>
  );
}

const tableProps = {
  showAddButton: false,
  showEditColumn: false,
  showPagination: false,
  showSearchbar: false,
  showHeader: false,
  // Grid children: let wide tables scroll instead of widening the page.
  className: "min-w-0",
};

export default function DashboardClient({
  data,
}: {
  data: DashboardStats | null;
}) {
  if (!data) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-xl border border-brand-tertiary-100 bg-white px-6 py-12 text-center shadow-sm">
        <MdErrorOutline
          className="h-10 w-10 text-brand-primary-50"
          aria-hidden="true"
        />
        <h2 className="font-oswald text-lg text-brand-primary-200">
          Panel verileri yüklenemedi
        </h2>
        <p className="text-sm text-gray-500">Lütfen daha sonra tekrar deneyin.</p>
      </section>
    );
  }

  const { kpi, monthly } = data;

  return (
    <section className="flex w-full flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<MdGroups className="h-6 w-6" />}
          value={fmt(kpi.students)}
          label="Toplam Öğrenci"
          hint={`+${kpi.newStudentsThisMonth} bu ay`}
        />
        <StatCard
          icon={<MdHowToReg className="h-6 w-6" />}
          value={fmt(kpi.activeStudents)}
          label="Aktif Öğrenci"
          hint={
            kpi.students
              ? `%${Math.round((kpi.activeStudents / kpi.students) * 100)} aktif`
              : undefined
          }
        />
        <StatCard
          icon={<MdBusiness className="h-6 w-6" />}
          value={fmt(kpi.subscribers)}
          label="Kurumlar"
          hint={`+${kpi.newSubscribersThisMonth} bu ay`}
        />
        <StatCard
          icon={<MdSchool className="h-6 w-6" />}
          value={`${fmt(kpi.teachers)} / ${fmt(kpi.classes)}`}
          label="Öğretmen / Sınıf"
        />
        <StatCard
          icon={<MdPendingActions className="h-6 w-6" />}
          value={fmt(kpi.pendingRegistrations)}
          label="Bekleyen Başvurular"
          hint={`Toplam ${fmt(kpi.registrations)} başvuru`}
        />
        <StatCard
          icon={<MdTrendingUp className="h-6 w-6" />}
          value={`%${kpi.conversionRate}`}
          label="Başvuru İşlenme Oranı"
        />
        <StatCard
          icon={<MdPayments className="h-6 w-6" />}
          value={`${fmt(kpi.subscriberRevenue + kpi.studentRevenue)} TL`}
          label="Toplam Gelir"
          hint={`Kurum ${fmt(kpi.subscriberRevenue)} · Öğrenci ${fmt(kpi.studentRevenue)}`}
        />
        <StatCard
          icon={<MdEventBusy className="h-6 w-6" />}
          value={fmt(kpi.expiringSoon)}
          label="30 Gün İçinde Süresi Dolacak"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="Aylık Büyüme (Son 12 Ay)">
          <Chart
            type="area"
            series={[
              { name: "Yeni Öğrenci", data: monthly.students },
              { name: "Yeni Kurum", data: monthly.subscribers },
            ]}
            options={{
              xaxis: { categories: monthly.labels },
              stroke: { curve: "smooth", width: 2 },
              yaxis: { labels: { formatter: (v) => `${Math.round(v)}` } },
            }}
          />
        </Panel>
        <Panel title="Aylık Başvurular (Türe Göre)">
          <Chart
            type="bar"
            series={Object.entries(monthly.registrationsByType).map(
              ([type, counts]) => ({
                name: registrationTypeNames[type] ?? type,
                data: counts,
              }),
            )}
            options={{
              chart: { stacked: true },
              xaxis: { categories: monthly.labels },
              plotOptions: { bar: { columnWidth: "55%", borderRadius: 2 } },
              yaxis: { labels: { formatter: (v) => `${Math.round(v)}` } },
            }}
          />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Panel title="Eğitim Grubuna Göre Öğrenciler">
          <Chart
            type="donut"
            series={data.studentsByStudyGroup.map((g) => g.count)}
            options={{
              labels: data.studentsByStudyGroup.map((g) =>
                studyGroupName(g.studyGroup),
              ),
            }}
          />
        </Panel>
        <Panel title="Başvuru Türleri">
          <Chart
            type="donut"
            series={data.registrationsByType.map((g) => g.count)}
            options={{
              labels: data.registrationsByType.map(
                (g) => registrationTypeNames[g.type] ?? g.type,
              ),
            }}
          />
        </Panel>
        <Panel title="Kullanım (Son 30 Gün)">
          <div className="flex h-[300px] flex-col justify-center gap-4">
            <UsageStat
              value={fmt(kpi.attemptsLast30Days)}
              label="Tamamlanan test / egzersiz"
            />
            <UsageStat
              value={fmt(kpi.avgWpmLast30Days)}
              label="Ortalama okuma hızı (kelime/dk)"
            />
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <TableBuilder
          {...tableProps}
          title="En Büyük Kurumlar"
          tableData={data.topSubscribers}
          columnKey="dashboardSubscriberColumn"
        />
        <TableBuilder
          {...tableProps}
          title="Son Başvurular"
          tableData={data.latestRegistrations}
          columnKey="registrationColumn"
        />
        <TableBuilder
          {...tableProps}
          title="Son Kayıt Olan Öğrenciler"
          tableData={data.latestStudents}
          columnKey="dashboardStudentColumn"
        />
        <TableBuilder
          {...tableProps}
          title="30 Gün İçinde Süresi Dolacak Öğrenciler"
          tableData={data.expiringStudents}
          columnKey="dashboardExpiringColumn"
        />
      </div>
    </section>
  );
}
