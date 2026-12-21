import prisma from "@/prisma/prisma";
import { Prisma } from "@prisma/client";
import {
  BillingTypes,
  CategoryTypes,
  ClassesTypes,
  DashboardStats,
  TeacherTypes,
} from "./dataModel";
import type { ListParams } from "./listParams";
import { VIDEO_LOCKED_MENU_LINKS } from "@/app/(student)/ogrenci/(utils)/helpers/menuVideos";
import {
  exerciseSlug,
  LESSON_CONFIG_FIELDS,
} from "../constants/lessonConfig";
import { getDefaultLessonIds } from "@/app/api/(utils)/defaultLessons";

type Props = {
  role: string;
  subscriberId?: number | undefined | unknown;
};

// Category/Article have no Subscriber relation: attach the kurum name
// ("Genel" for global rows) with one extra query.
const withSubscriberNames = async <T extends { subscriberId: number | null }>(
  rows: T[],
): Promise<(T & { subscriberName: string })[]> => {
  const ids = Array.from(
    new Set(
      rows.map((r) => r.subscriberId).filter((id): id is number => id != null),
    ),
  );
  const subscribers = ids.length
    ? await prisma.subscriber.findMany({
        where: { id: { in: ids } },
        select: {
          id: true,
          users: { where: { role: "SUBSCRIBER" }, select: { name: true } },
        },
      })
    : [];
  const names = new Map(
    subscribers.map((s) => [s.id, s.users?.[0]?.name ?? "-"]),
  );
  return rows.map((row) => ({
    ...row,
    subscriberName:
      row.subscriberId == null ? "Genel" : (names.get(row.subscriberId) ?? "-"),
  }));
};

// ADMIN: one row per kurum (credit, price). SUBSCRIBER: their students'
// fees. TEACHER: fees of students in their own classes (same scope as
// getStudents). Only the billing columns are selected: no user record, so
// no passwords.
export const getBillings = async ({
  role,
  subscriberId,
  userId,
}: Props & { userId?: number }): Promise<BillingTypes[]> => {
  try {
    if (role === "ADMIN") {
      const subscribers = await prisma.subscriber.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          credit: true,
          price: true,
          createdAt: true,
          users: { where: { role: "SUBSCRIBER" }, select: { name: true } },
        },
      });

      return subscribers.map((sub) => ({
        id: sub.id,
        name: sub.users?.[0]?.name,
        credit: sub.credit,
        price: sub.price ?? 0,
        currency: "TL",
        startDate: sub.createdAt,
      }));
    }

    // Without a subscriber the filter would be dropped and match everyone.
    if (typeof subscriberId !== "number") return [];

    let where: Prisma.StudentWhereInput;
    if (role === "SUBSCRIBER") {
      where = { subscriberId };
    } else if (role === "TEACHER" && userId) {
      where = { subscriberId, class: { teacher: { userId } } };
    } else {
      return [];
    }

    const students = await prisma.student.findMany({
      where,
      select: {
        id: true,
        fee: true,
        user: { select: { username: true, createdAt: true } },
      },
      orderBy: { user: { createdAt: "desc" } },
    });

    return students.map((student) => ({
      id: student.id,
      name: student.user.username,
      fee: student.fee,
      currency: "TL",
      startDate: student.user.createdAt,
    }));
  } catch (error) {
    console.error("Error fetching billings:", error);
    return [];
  }
};
// ADMIN: all categories (every kurum + global). SUBSCRIBER/TEACHER: only
// their kurum's categories (global ones are hidden here, not editable).
export const getCategories = async ({
  role,
  subscriberId,
}: Props): Promise<CategoryTypes[]> => {
  try {
    let where: Prisma.CategoryWhereInput;
    if (role === "ADMIN") {
      where = {};
    } else if (
      (role === "SUBSCRIBER" || role === "TEACHER") &&
      typeof subscriberId === "number"
    ) {
      where = { subscriberId };
    } else {
      return [];
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        studyGroups: true,
      },
    });

    return await withSubscriberNames(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
};
// ADMIN: all classes. SUBSCRIBER: classes of their kurum.
// TEACHER: classes assigned to them.
export const getClasses = async ({
  role,
  subscriberId,
  userId,
}: Props & { userId?: number }): Promise<ClassesTypes[]> => {
  try {
    let where: Prisma.ClassWhereInput;
    if (role === "ADMIN") {
      where = {};
    } else if (role === "SUBSCRIBER" && typeof subscriberId === "number") {
      where = { subscriberId };
    } else if (role === "TEACHER" && userId) {
      where = { teacher: { userId } };
    } else {
      return [];
    }

    const classes = await prisma.class.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        // The table only shows how many students a class has.
        _count: { select: { students: true } },
        subscriber: {
          select: {
            users: { where: { role: "SUBSCRIBER" }, select: { name: true } },
          },
        },
      },
    });

    return classes.map(({ _count, ...item }) => ({
      ...item,
      students: _count.students,
      subscriberName: item.subscriber?.users?.[0]?.name ?? "-",
    }));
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
// The default course lessons (see `getDefaultLessonIds`), copied to every
// new student. Exercises in id order, which is the order students see.
export const getDefaultLessons = async () => {
  try {
    const ids = await getDefaultLessonIds();
    return await prisma.lesson.findMany({
      where: { id: { in: ids } },
      orderBy: { order: "asc" },
      select: {
        id: true,
        title: true,
        description: true,
        order: true,
        isLocked: true,
        LessonExercise: {
          orderBy: { id: "asc" },
          select: {
            id: true,
            title: true,
            pathName: true,
            minDuration: true,
            config: true,
          },
        },
      },
    });
  } catch (error) {
    console.error("Error fetching default lessons:", error);
    return [];
  }
};

export type LessonCatalogItem = { pathName: string; title: string };

// Exercises a lesson can contain: the active student menu entries that are
// exercises or tests (a slug in LESSON_CONFIG_FIELDS). A lesson exercise's
// title and path always come from here.
export const getLessonExerciseCatalog = async (): Promise<
  LessonCatalogItem[]
> => {
  try {
    const items = await prisma.menuSubItem.findMany({
      where: { isActive: true, menuItem: { isActive: true } },
      orderBy: [{ menuItem: { order: "asc" } }, { order: "asc" }],
      select: { name: true, link: true },
    });
    const seen = new Set<string>();
    const catalog: LessonCatalogItem[] = [];
    for (const item of items) {
      const pathName = item.link.replace(/^\/ogrenci/, "");
      const slug = exerciseSlug(pathName);
      if (!(slug in LESSON_CONFIG_FIELDS) || seen.has(slug)) continue;
      seen.add(slug);
      catalog.push({ pathName, title: item.name });
    }
    return catalog;
  } catch (error) {
    console.error("Error fetching lesson exercise catalog:", error);
    return [];
  }
};

// Intro video and description of each student menu section (global, ADMIN).
export const getMenuVideos = async () => {
  try {
    return await prisma.menuItem.findMany({
      where: { isActive: true, link: { notIn: VIDEO_LOCKED_MENU_LINKS } },
      orderBy: { order: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        icon: true,
        youtubeId: true,
      },
    });
  } catch (error) {
    console.error("Error fetching menu videos:", error);
    return [];
  }
};
// ADMIN: all students. SUBSCRIBER: students of their kurum.
// TEACHER: students in classes assigned to them.
export const getStudents = async ({
  role,
  subscriberId,
  userId,
}: Props & { userId?: number }) => {
  try {
    let where: Prisma.StudentWhereInput;
    if (role === "ADMIN") {
      where = {};
    } else if (role === "SUBSCRIBER" && typeof subscriberId === "number") {
      where = { subscriberId };
    } else if (role === "TEACHER" && userId) {
      where = { class: { teacher: { userId } } };
    } else {
      return [];
    }

    // Only what the table and the edit form read. Attempts load on demand
    // in the "Eğitim Sonuçları" popup (/api/progressSummary?attempts=true),
    // and lessons only carry `isDone` for the progress column.
    const students = await prisma.student.findMany({
      where,
      include: {
        user: true,
        class: { select: { name: true } },
        lessons: {
          select: { LessonExercise: { select: { isDone: true } } },
        },
        Subscriber: {
          select: {
            users: { where: { role: "SUBSCRIBER" }, select: { name: true } },
          },
        },
      },
      orderBy: {
        user: {
          createdAt: "desc",
        },
      },
    });

    return students.map(({ lessons, ...student }) => {
      const exercises = lessons.flatMap((lesson) => lesson.LessonExercise);
      const completedCount = exercises.filter((e) => e.isDone).length;
      const progressPercent =
        exercises.length > 0
          ? Math.round((completedCount / exercises.length) * 100)
          : 0;

      return { ...student, progressPercent };
    });
  } catch (error) {
    console.error("Error fetching students:", error);
    return [];
  }
};
// ADMIN: all teachers. SUBSCRIBER: teachers of their kurum.
// TEACHER: only their own teacher row.
export const getTeachers = async ({
  role,
  subscriberId,
  userId,
}: Props & { userId?: number }): Promise<TeacherTypes[]> => {
  try {
    let where: Prisma.TeacherWhereInput;
    if (role === "ADMIN") {
      where = {};
    } else if (role === "SUBSCRIBER" && typeof subscriberId === "number") {
      where = { subscriberId };
    } else if (role === "TEACHER" && userId) {
      where = { userId };
    } else {
      return [];
    }

    const teachers = await prisma.teacher.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: {
        user: true,
        subscriber: {
          select: {
            users: { where: { role: "SUBSCRIBER" }, select: { name: true } },
          },
        },
      },
    });

    return teachers;
  } catch (error) {
    console.error("Error fetching teachers:", error);
    return [];
  }
};
// ADMIN: all admins, subscribers and teachers.
// SUBSCRIBER: their own account plus their teachers.
// TEACHER: only their own account.
export const getUsers = async ({
  role,
  subscriberId,
  userId,
}: Props & { userId?: number }) => {
  try {
    let where: Prisma.UserWhereInput;
    if (role === "ADMIN") {
      where = { role: { in: ["ADMIN", "SUBSCRIBER", "TEACHER"] } };
    } else if (role === "SUBSCRIBER" && userId) {
      where = {
        OR: [
          { id: userId },
          ...(typeof subscriberId === "number"
            ? [{ role: "TEACHER" as const, Teacher: { subscriberId } }]
            : []),
        ],
      };
    } else if (role === "TEACHER" && userId) {
      where = { id: userId, role: "TEACHER" };
    } else {
      return [];
    }

    return await prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      // The credit cell and the user form read only these.
      include: {
        Subscriber: { select: { id: true, credit: true, price: true } },
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return [];
  }
};
// ---------------------------------------------------------------- paged lists
// Words and Articles are too many to send whole: the table pages, searches
// and sorts on the server (see `parseListParams`). The same query without
// `page` feeds the Excel export.

/** Columns the Words table can sort by (the others are relation columns). */
export const WORDS_SORTABLE = ["id", "word", "similarWord", "wpc", "lpw"];
/** Columns the Articles table can sort by. */
export const ARTICLES_SORTABLE = ["id", "title", "hasQuestion", "active"];

type ListQuery = Pick<ListParams, "q" | "sort" | "dir"> & {
  /** Omitted: every matching row (Excel export). */
  page?: number;
  size?: number;
};

export type Paged<T> = { rows: T[]; total: number; page: number };

// ADMIN: every kurum + global. SUBSCRIBER/TEACHER: only their kurum's rows
// (global ones are hidden here, not editable). Null: nothing to show.
const contentScope = ({ role, subscriberId }: Props) => {
  if (role === "ADMIN") return {};
  if (
    (role === "SUBSCRIBER" || role === "TEACHER") &&
    typeof subscriberId === "number"
  ) {
    return { subscriberId };
  }
  return null;
};

/**
 * Runs a paged query: count and rows together. A page past the end (e.g.
 * after deleting the last rows) falls back to the last page.
 */
async function pagedQuery<T>(
  query: ListQuery,
  count: () => Promise<number>,
  findPage: (args: { skip?: number; take?: number }) => Promise<T[]>,
): Promise<Paged<T>> {
  if (!query.page || !query.size) {
    const rows = await findPage({});
    return { rows, total: rows.length, page: 1 };
  }
  const { size } = query;
  let page = query.page;
  const [total, rows] = await Promise.all([
    count(),
    findPage({ skip: (page - 1) * size, take: size }),
  ]);
  const lastPage = Math.max(1, Math.ceil(total / size));
  if (page > lastPage) {
    page = lastPage;
    return {
      rows: await findPage({ skip: (page - 1) * size, take: size }),
      total,
      page,
    };
  }
  return { rows, total, page };
}

const EMPTY_PAGE = { rows: [], total: 0, page: 1 };

/** The chosen column (already allow-listed), then id for a stable order. */
const listOrder = <T,>({ sort, dir }: ListQuery): T[] => {
  if (sort === "id") return [{ id: dir } as T];
  if (sort) return [{ [sort]: dir } as T, { id: "desc" } as T];
  return [{ updatedAt: "desc" } as T, { id: "desc" } as T];
};

export const getWords = async (
  props: Props,
  query: ListQuery,
): Promise<Paged<any>> => {
  const scope = contentScope(props);
  if (!scope) return EMPTY_PAGE;
  try {
    const where: Prisma.WordsWhereInput = {
      ...scope,
      ...(query.q
        ? {
            OR: [
              { word: { contains: query.q } },
              { similarWord: { contains: query.q } },
            ],
          }
        : null),
    };
    const orderBy = listOrder<Prisma.WordsOrderByWithRelationInput>(query);

    const result = await pagedQuery(
      query,
      () => prisma.words.count({ where }),
      (page) =>
        prisma.words.findMany({
          where,
          orderBy,
          ...page,
          select: {
            id: true,
            word: true,
            similarWord: true,
            wpc: true,
            lpw: true,
            subscriberId: true,
            studyGroups: { select: { group: true } },
          },
        }),
    );
    return { ...result, rows: await withSubscriberNames(result.rows) };
  } catch (error) {
    console.error("Error fetching words:", error);
    return EMPTY_PAGE;
  }
};

export const getArticles = async (
  props: Props,
  query: ListQuery,
): Promise<Paged<any>> => {
  const scope = contentScope(props);
  if (!scope) return EMPTY_PAGE;
  try {
    const where: Prisma.ArticleWhereInput = {
      ...scope,
      ...(query.q
        ? {
            OR: [
              { title: { contains: query.q } },
              { category: { title: { contains: query.q } } },
            ],
          }
        : null),
    };
    const orderBy = listOrder<Prisma.ArticleOrderByWithRelationInput>(query);

    // No text or test questions: the edit and test popups load the full
    // article by id (`/api/articles?id=`).
    const result = await pagedQuery(
      query,
      () => prisma.article.count({ where }),
      (page) =>
        prisma.article.findMany({
          where,
          orderBy,
          ...page,
          select: {
            id: true,
            title: true,
            active: true,
            hasQuestion: true,
            subscriberId: true,
            categoryId: true,
            studyGroups: { select: { studyGroup: true } },
            category: { select: { id: true, title: true } },
          },
        }),
    );
    return { ...result, rows: await withSubscriberNames(result.rows) };
  } catch (error) {
    console.error("Error fetching articles:", error);
    return EMPTY_PAGE;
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

// Navbar credit badge: the caller's subscriber credit; null for ADMIN.
export const getSubscriberCredit = async ({
  role,
  subscriberId,
}: Props): Promise<number | null> => {
  if (role === "ADMIN" || typeof subscriberId !== "number") return null;
  try {
    const subscriber = await prisma.subscriber.findUnique({
      where: { id: subscriberId },
      select: { credit: true },
    });
    return subscriber?.credit ?? null;
  } catch (error) {
    console.error("Error fetching subscriber credit:", error);
    return null;
  }
};
