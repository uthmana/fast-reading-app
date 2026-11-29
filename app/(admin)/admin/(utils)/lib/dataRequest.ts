import prisma from "@/prisma/prisma";
import {
  BillingTypes,
  CategoryTypes,
  ClassesTypes,
  DashboardStats,
  TeacherTypes,
} from "./dataModel";

type Props = {
  role: string;
  subscriberId?: number | undefined | unknown;
};

export const getArticles = async ({ role, subscriberId }: Props) => {
  try {
    const where: any = {
      subscriberId,
    };
    const articles = await prisma.article.findMany({
      ...(role !== "ADMIN" ? where : {}),
      orderBy: { updatedAt: "desc" },
      include: {
        studyGroups: true,
        category: {
          select: { id: true, title: true },
        },
      },
    });
    return articles;
  } catch (error) {
    console.error("Error fetching test articles:", error);
    return [];
  }
};
export const getBillings = async ({
  role,
  subscriberId,
}: Props): Promise<BillingTypes[]> => {
  try {
    const where: any = {
      subscriberId,
    };

    if (role === "ADMIN") {
      const subscribers = await prisma.subscriber.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          users: true,
        },
      });

      const data = subscribers.map((dVal: any) => {
        return {
          id: dVal.id,
          name: dVal?.users.find((item: any) => item.subscriberId === dVal.id)
            ?.name,
          credit: dVal.credit,
          price: dVal.price ?? 0,
          currency: "TL",
          startDate: dVal.createdAt,
        };
      });

      return data;
    }

    const students = await prisma.student.findMany({
      where,
      include: {
        user: true,
        class: true,
        attempts: true,
        Subscriber: true,
        lessons: {
          include: { LessonExercise: true },
        },
      },
      orderBy: {
        user: {
          createdAt: "desc",
        },
      },
    });
    const data = students.map((dVal: any) => {
      const { user, ...rest } = dVal;
      const { id, ...userRest } = user;
      return {
        ...userRest,
        id: rest.id,
        name: userRest.username,
        fee: rest.fee,
        currency: "TL",
        startDate: user.createdAt,
      };
    });

    return data;
  } catch (error) {
    console.error("Error fetching billings:", error);
    return [];
  }
};
export const getCategories = async ({
  role,
  subscriberId,
}: Props): Promise<CategoryTypes[]> => {
  try {
    const where: any = {
      subscriberId,
    };

    const categories = await prisma.category.findMany({
      ...(role !== "ADMIN" ? where : {}),
      orderBy: { updatedAt: "desc" },
      include: {
        studyGroups: true,
      },
    });

    return categories;
  } catch (error) {
    console.error("Error fetching billings:", error);
    return [];
  }
};
export const getClasses = async ({
  role,
  subscriberId,
}: Props): Promise<ClassesTypes[]> => {
  try {
    const where: any = {
      subscriberId,
    };

    const classes = await prisma.class.findMany({
      ...(role !== "ADMIN" ? where : {}),
      orderBy: { createdAt: "desc" },
      include: { students: true, subscriber: true },
    });

    return classes;
  } catch (error) {
    console.error("Error fetching classes:", error);
    return [];
  }
};
export const getRegistrations = async () => {
  try {
    const registrations = await prisma.registration.findMany({
      orderBy: { updatedAt: "desc" },
    });
    return registrations;
  } catch (error) {
    console.error("Error fetching test registrations:", error);
    return [];
  }
};
export const getStudents = async ({ role, subscriberId }: Props) => {
  try {
    const where: any = subscriberId ? { subscriberId } : undefined;

    let students = await prisma.student.findMany({
      ...(role !== "ADMIN" && where ? { where } : {}),
      include: {
        user: true,
        class: true,
        attempts: true,
        lessons: {
          include: { LessonExercise: true },
        },
        Subscriber: true,
      },
      orderBy: {
        user: {
          createdAt: "desc",
        },
      },
    });

    if (!students || !students.length) {
      return [];
    }

    const enhancedData = students?.map((student: any) => {
      const totalLessonExercises = student?.lessons?.flatMap(
        (lesson: any) => lesson.LessonExercise,
      );

      const completedCount = totalLessonExercises.filter(
        (exercise: any) => exercise.isDone,
      ).length;

      const lessonsPercent =
        totalLessonExercises.length > 0
          ? Math.round((completedCount / totalLessonExercises.length) * 100)
          : 0;

      return { ...student, progressPercent: lessonsPercent };
    });

    return enhancedData;
  } catch (error) {
    console.error("Error fetching students:", error);
    return [];
  }
};
export const getTeachers = async ({
  role,
  subscriberId,
}: Props): Promise<TeacherTypes[]> => {
  try {
    const where: any = {
      subscriberId,
    };

    const teachers = await prisma.teacher.findMany({
      ...(role !== "ADMIN" ? where : {}),
      orderBy: { updatedAt: "desc" },
      include: { user: true, subscriber: true },
    });

    return teachers;
  } catch (error) {
    console.error("Error fetching billings:", error);
    return [];
  }
};
export const getUsers = async ({ role, subscriberId }: Props) => {
  try {
    if (role === "TEACHER" || role === "SUBSCRIBER") {
      const where: any = {
        subscriberId,
      };

      const user = await prisma.user.findFirst({
        where,
        include: {
          Subscriber: true,
        },
      });
      return user ? [user] : [];
    } else {
      const users = await prisma.user.findMany({
        where: {
          role: {
            in: ["ADMIN", "SUBSCRIBER"],
          },
        },
        orderBy: { createdAt: "desc" },
        include: {
          Subscriber: true,
        },
      });
      return users.filter(
        (val: any) => val.role === "ADMIN" || val.role === "SUBSCRIBER",
      );
    }
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
};
export const getWords = async ({ role, subscriberId }: Props) => {
  try {
    const where: any = {
      subscriberId,
    };
    const words = await prisma.words.findMany({
      ...(role !== "ADMIN" ? where : {}),
      orderBy: { updatedAt: "desc" },
      include: {
        studyGroups: true,
      },
    });
    return words;
  } catch (error) {
    console.error("Error fetching test words:", error);
    return [];
  }
};

const MONTHS_BACK = 12;
const REGISTRATION_TYPES = ["FRANCHISE", "TRIAL_CLASS", "GENERAL_INFO"] as const;

const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

// Last N months (oldest first), with Turkish short labels like "Kas 26".
const buildMonths = (now: Date) =>
  Array.from({ length: MONTHS_BACK }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (MONTHS_BACK - 1 - i), 1);
    return {
      key: monthKey(d),
      label: d.toLocaleDateString("tr-TR", { month: "short", year: "2-digit" }),
    };
  });

// Count rows per month; months with no rows are 0.
const bucketByMonth = (keys: string[], dates: Date[]) => {
  const counts = new Map(keys.map((k) => [k, 0]));
  for (const d of dates) {
    const k = monthKey(d);
    if (counts.has(k)) counts.set(k, counts.get(k)! + 1);
  }
  return keys.map((k) => counts.get(k)!);
};

const subscriberName = (users: { name: string; role: string }[] = []) =>
  users.find((u) => u.role === "SUBSCRIBER")?.name ?? users[0]?.name ?? "-";

// Global marketing / growth stats. ADMIN only: callers must check the role.
export const getDashboardStats = async (): Promise<DashboardStats | null> => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const seriesStart = new Date(now.getFullYear(), now.getMonth() - (MONTHS_BACK - 1), 1);
    const in30Days = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const ago30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const userName = { select: { name: true } };
    const subscriberSelect = {
      select: { users: { select: { name: true, role: true } } },
    };

    const [
      students,
      activeStudents,
      newStudentsThisMonth,
      subscribers,
      newSubscribersThisMonth,
      teachers,
      classes,
      registrations,
      pendingRegistrations,
      subscriberRevenue,
      studentRevenue,
      expiringSoon,
      attempts30,
      studentDates,
      subscriberDates,
      registrationDates,
      studentsByStudyGroup,
      registrationsByType,
      topSubscribersRaw,
      latestRegistrations,
      latestStudentsRaw,
      expiringStudentsRaw,
    ] = await Promise.all([
      prisma.student.count(),
      prisma.student.count({ where: { active: true } }),
      prisma.student.count({ where: { user: { createdAt: { gte: monthStart } } } }),
      prisma.subscriber.count(),
      prisma.subscriber.count({ where: { createdAt: { gte: monthStart } } }),
      prisma.teacher.count(),
      prisma.class.count(),
      prisma.registration.count(),
      prisma.registration.count({ where: { isProcessed: false } }),
      prisma.subscriber.aggregate({ _sum: { price: true } }),
      prisma.student.aggregate({ _sum: { fee: true } }),
      prisma.student.count({ where: { endDate: { gte: now, lte: in30Days } } }),
      prisma.attempt.aggregate({
        where: { createdAt: { gte: ago30Days } },
        _count: { _all: true },
        _avg: { wpm: true },
      }),
      prisma.user.findMany({
        where: { role: "STUDENT", createdAt: { gte: seriesStart } },
        select: { createdAt: true },
      }),
      prisma.subscriber.findMany({
        where: { createdAt: { gte: seriesStart } },
        select: { createdAt: true },
      }),
      prisma.registration.findMany({
        where: { createdAt: { gte: seriesStart } },
        select: { createdAt: true, type: true },
      }),
      prisma.student.groupBy({ by: ["studyGroup"], _count: { _all: true } }),
      prisma.registration.groupBy({ by: ["type"], _count: { _all: true } }),
      prisma.subscriber.findMany({
        orderBy: { students: { _count: "desc" } },
        take: 10,
        select: {
          id: true,
          credit: true,
          price: true,
          createdAt: true,
          users: { select: { name: true, role: true } },
          _count: { select: { students: true } },
        },
      }),
      prisma.registration.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
      prisma.student.findMany({
        orderBy: { user: { createdAt: "desc" } },
        take: 10,
        select: {
          id: true,
          studyGroup: true,
          user: { select: { name: true, createdAt: true } },
          Subscriber: subscriberSelect,
        },
      }),
      prisma.student.findMany({
        where: { endDate: { gte: now, lte: in30Days } },
        orderBy: { endDate: "asc" },
        take: 10,
        select: {
          id: true,
          studyGroup: true,
          endDate: true,
          user: userName,
          Subscriber: subscriberSelect,
        },
      }),
    ]);

    const months = buildMonths(now);
    const keys = months.map((m) => m.key);
    const registrationsByTypeMonthly = Object.fromEntries(
      REGISTRATION_TYPES.map((t) => [
        t,
        bucketByMonth(
          keys,
          registrationDates.filter((r) => r.type === t).map((r) => r.createdAt),
        ),
      ]),
    ) as DashboardStats["monthly"]["registrationsByType"];

    return {
      kpi: {
        students,
        activeStudents,
        newStudentsThisMonth,
        subscribers,
        newSubscribersThisMonth,
        teachers,
        classes,
        registrations,
        pendingRegistrations,
        conversionRate: registrations
          ? Math.round(((registrations - pendingRegistrations) / registrations) * 100)
          : 0,
        subscriberRevenue: subscriberRevenue._sum.price ?? 0,
        studentRevenue: studentRevenue._sum.fee ?? 0,
        expiringSoon,
        attemptsLast30Days: attempts30._count._all,
        avgWpmLast30Days: Math.round(attempts30._avg.wpm ?? 0),
      },
      monthly: {
        labels: months.map((m) => m.label),
        students: bucketByMonth(keys, studentDates.map((s) => s.createdAt)),
        subscribers: bucketByMonth(keys, subscriberDates.map((s) => s.createdAt)),
        registrationsByType: registrationsByTypeMonthly,
      },
      studentsByStudyGroup: studentsByStudyGroup
        .map((g) => ({ studyGroup: g.studyGroup, count: g._count._all }))
        .sort((a, b) => b.count - a.count),
      registrationsByType: registrationsByType.map((g) => ({
        type: g.type,
        count: g._count._all,
      })),
      topSubscribers: topSubscribersRaw.map((s) => ({
        id: s.id,
        name: subscriberName(s.users),
        students: s._count.students,
        credit: s.credit,
        price: s.price ?? 0,
        createdAt: s.createdAt,
      })),
      latestRegistrations,
      latestStudents: latestStudentsRaw.map((s) => ({
        id: s.id,
        name: s.user.name,
        studyGroup: s.studyGroup,
        subscriber: subscriberName(s.Subscriber?.users),
        createdAt: s.user.createdAt,
      })),
      expiringStudents: expiringStudentsRaw.map((s) => ({
        id: s.id,
        name: s.user.name,
        studyGroup: s.studyGroup,
        subscriber: subscriberName(s.Subscriber?.users),
        endDate: s.endDate,
      })),
    };
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return null;
  }
};
