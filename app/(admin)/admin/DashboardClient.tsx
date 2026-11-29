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
    <div className={`rounded border bg-white p-4 shadow ${className}`}>
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      {children}
    </div>
  );
}

const tableProps = {
  showAddButton: false,
  showEditColumn: false,
  showPagination: false,
  showSearchbar: false,
  showHeader: false,
};

export default function DashboardClient({
  data,
}: {
  data: DashboardStats | null;
}) {
  if (!data) {
    return (
      <section className="p-6 text-center text-gray-600">
        Panel verileri yüklenemedi. Lütfen daha sonra tekrar deneyin.
      </section>
    );
  }

  const { kpi, monthly } = data;

  return (
    <section className="flex w-full flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<MdGroups className="h-7 w-7" />}
          value={fmt(kpi.students)}
          label="Toplam Öğrenci"
          hint={`+${kpi.newStudentsThisMonth} bu ay`}
        />
        <StatCard
          icon={<MdHowToReg className="h-7 w-7" />}
          value={fmt(kpi.activeStudents)}
          label="Aktif Öğrenci"
          hint={
            kpi.students
              ? `%${Math.round((kpi.activeStudents / kpi.students) * 100)} aktif`
              : undefined
          }
        />
        <StatCard
          icon={<MdBusiness className="h-7 w-7" />}
          value={fmt(kpi.subscribers)}
          label="Kurumlar"
          hint={`+${kpi.newSubscribersThisMonth} bu ay`}
        />
        <StatCard
          icon={<MdSchool className="h-7 w-7" />}
          value={`${fmt(kpi.teachers)} / ${fmt(kpi.classes)}`}
          label="Öğretmen / Sınıf"
        />
        <StatCard
          icon={<MdPendingActions className="h-7 w-7" />}
          value={fmt(kpi.pendingRegistrations)}
          label="Bekleyen Başvurular"
          hint={`Toplam ${fmt(kpi.registrations)} başvuru`}
        />
        <StatCard
          icon={<MdTrendingUp className="h-7 w-7" />}
          value={`%${kpi.conversionRate}`}
          label="Başvuru İşlenme Oranı"
        />
        <StatCard
          icon={<MdPayments className="h-7 w-7" />}
          value={`${fmt(kpi.subscriberRevenue + kpi.studentRevenue)} TL`}
          label="Toplam Gelir"
          hint={`Kurum ${fmt(kpi.subscriberRevenue)} · Öğrenci ${fmt(kpi.studentRevenue)}`}
        />
        <StatCard
          icon={<MdEventBusy className="h-7 w-7" />}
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
          <div className="flex h-[300px] flex-col justify-center gap-6">
            <div>
              <p className="text-4xl font-semibold">
                {fmt(kpi.attemptsLast30Days)}
              </p>
              <p className="text-gray-600">Tamamlanan test / egzersiz</p>
            </div>
            <div>
              <p className="text-4xl font-semibold">
                {fmt(kpi.avgWpmLast30Days)}
              </p>
              <p className="text-gray-600">Ortalama okuma hızı (kelime/dk)</p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="En Büyük Kurumlar">
          <TableBuilder
            {...tableProps}
            tableData={data.topSubscribers}
            columnKey="dashboardSubscriberColumn"
          />
        </Panel>
        <Panel title="Son Başvurular">
          <TableBuilder
            {...tableProps}
            tableData={data.latestRegistrations}
            columnKey="registrationColumn"
          />
        </Panel>
        <Panel title="Son Kayıt Olan Öğrenciler">
          <TableBuilder
            {...tableProps}
            tableData={data.latestStudents}
            columnKey="dashboardStudentColumn"
          />
        </Panel>
        <Panel title="30 Gün İçinde Süresi Dolacak Öğrenciler">
          <TableBuilder
            {...tableProps}
            tableData={data.expiringStudents}
            columnKey="dashboardExpiringColumn"
          />
        </Panel>
      </div>
    </section>
  );
}
