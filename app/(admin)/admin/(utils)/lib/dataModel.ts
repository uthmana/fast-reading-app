import { $Enums } from "@prisma/client";
import { JsonValue } from "@prisma/client/runtime/library";

export type AdminRouteTypes = (
  | {
      name: string;
      path: string;
      icon: JSX.Element;
      children: {
        name: string;
        path: string;
      }[];
    }
  | {
      name: string;
      path: string;
      icon: JSX.Element;
      children?: undefined;
    }
)[];

export type AuthDataTypes = {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  userData:
    | ({
        id: string;
        role: string;
        name: string;
        username: string;
        student: any;
        subscriberId?: number | undefined;
      } & {
        name?: string | null | undefined;
        email?: string | null | undefined;
        image?: string | null | undefined;
      })
    | undefined;
  canViewMenu: boolean;
  hasPermission: boolean;
};

export type ArticleTypes = {
  id: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  subscriberId: number | null | undefined;
  title: string;
  description: string;
  hasQuestion: boolean;
  tests: JsonValue;
  categoryId: number;
  subscriberName?: string;
} | null;

export type BillingTypes = {
  id: any;
  name: any;
  /** ADMIN rows (one per kurum). */
  credit?: any;
  price?: any;
  /** SUBSCRIBER/TEACHER rows (one per student). */
  fee?: any;
  currency: string;
  startDate: any;
};

export type CategoryTypes = {
  id: number;
  createdAt: Date;
  updatedAt: Date | null;
  subscriberId: number | null;
  title: string;
  description: string | null;
  subscriberName?: string;
};

export type ClassesTypes = {
  name: string;
  id: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  subscriberId: number | null;
  studyGroup: $Enums.StudyGroup;
  teacherId: number | null;
};

export type WordsTypes = {
  subscriberId: number | null;
  id: number;
  createdAt: Date;
  updatedAt: Date | null;
  word: string;
  similarWord: string | null;
  wpc: number;
  lpw: number;
  subscriberName?: string;
};

export type RegistrationTypes = {
  name: string;
  id: number;
  email: string;
  createdAt: Date;
  updatedAt: Date | null;
  studyGroup: string | null;
  phone: string | null;
  type: $Enums.RegistrationType;
  companyInfo: string | null;
  message: string | null;
  isProcessed: boolean;
};

export type TeacherTypes = {
  subscriberId: number;
  id: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date | null;
  userId: number;
};

export type MonthlySeries = { labels: string[]; counts: number[] };

export type DashboardStats = {
  kpi: {
    students: number;
    activeStudents: number;
    newStudentsThisMonth: number;
    subscribers: number;
    newSubscribersThisMonth: number;
    teachers: number;
    classes: number;
    registrations: number;
    pendingRegistrations: number;
    conversionRate: number; // 0-100
    subscriberRevenue: number;
    studentRevenue: number;
    expiringSoon: number;
    attemptsLast30Days: number;
    avgWpmLast30Days: number;
  };
  monthly: {
    labels: string[];
    students: number[];
    subscribers: number[];
    registrationsByType: Record<$Enums.RegistrationType, number[]>;
  };
  studentsByStudyGroup: { studyGroup: $Enums.StudyGroup; count: number }[];
  registrationsByType: { type: $Enums.RegistrationType; count: number }[];
  topSubscribers: {
    id: number;
    name: string;
    students: number;
    credit: number;
    price: number;
    createdAt: Date;
  }[];
  latestRegistrations: RegistrationTypes[];
  latestStudents: {
    id: number;
    name: string;
    studyGroup: $Enums.StudyGroup;
    subscriber: string;
    createdAt: Date;
  }[];
  expiringStudents: {
    id: number;
    name: string;
    studyGroup: $Enums.StudyGroup;
    subscriber: string;
    endDate: Date | null;
  }[];
};
