import { cache } from "react";
import { Role } from "@prisma/client";
import prisma from "@/prisma/prisma";
import { NextAuthOptions, type Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { getInputTypeValue } from "@/app/(ogrenci)/ogrenci/(utils)/helpers/helpers";
import {
  clearFailures,
  lockedFor,
  recordFailure,
} from "@/app/api/(utils)/rateLimit";
import { LOGIN_ERRORS } from "./loginErrors";

type StudentRow = { id: number; studyGroup: string; introTestTaken: number };

/** Only what the app reads from session.user.student. */
const toSessionStudent = ({ id, studyGroup, introTestTaken }: StudentRow) => ({
  id,
  studyGroup,
  introTestTaken,
});

/**
 * The student's current session fields, and whether they may still use the
 * portal (active and not past endDate, as checked at login). A deleted
 * student (no row) is blocked with `student: null`. Null when the query
 * fails: the token is then left as it is.
 * Cached per server render: the layout and the page both read the session.
 */
const loadSessionStudent = cache(async (userId: number) => {
  if (!Number.isInteger(userId)) return null;
  try {
    const student = await prisma.student.findUnique({
      where: { userId },
      select: {
        id: true,
        studyGroup: true,
        introTestTaken: true,
        endDate: true,
        user: { select: { active: true } },
      },
    });
    if (!student) return { student: null, blocked: true };
    const expired = !!student.endDate && student.endDate < new Date();
    return {
      student: toSessionStudent(student),
      blocked: student.user.active === false || expired,
    };
  } catch (error) {
    console.error(error);
    return null;
  }
});

/**
 * Whether a staff account may no longer use the panel: deleted, deactivated,
 * given another role, or (teachers) their Teacher row deactivated or gone.
 * Null when the query fails: the token is then left as it is.
 */
const loadStaffBlocked = cache(
  async (userId: number, role: string): Promise<boolean | null> => {
    if (!Number.isInteger(userId)) return null;
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { active: true, role: true, Teacher: { select: { active: true } } },
      });
      if (!user) return true;
      if (user.active === false || user.role !== role) return true;
      return role === "TEACHER" && user.Teacher?.active !== true;
    } catch (error) {
      console.error(error);
      return null;
    }
  },
);

// Wrong guesses allowed per account before it is locked for the window.
const MAX_LOGIN_FAILURES = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {},
      // Throwing sends the message to the client as `signIn(...).error`
      // (see LOGIN_ERRORS); returning null means "wrong credentials".
      async authorize(credentials: any): Promise<any | null> {
        const { name, password } = credentials ?? {};
        if (typeof name !== "string" || typeof password !== "string") {
          return null;
        }
        if (!name || !password) return null;

        // Wrong guesses are counted per typed identifier and, once the user
        // is known, per account (so switching between username, e-mail and
        // TC no doesn't give extra guesses), whatever the IP.
        const nameKey = `login:name:${name.trim().toLocaleLowerCase("tr")}`;
        const isLocked = (key: string) =>
          lockedFor(key, MAX_LOGIN_FAILURES) > 0;
        if (isLocked(nameKey)) {
          throw new Error(LOGIN_ERRORS.tooManyAttempts);
        }

        const where: any = getInputTypeValue(name);
        if (!where) return null;

        let user;
        try {
          user = await prisma.user.findUnique({
            where,
            include: {
              Student: {
                include: {
                  Subscriber: true,
                },
              },
              Subscriber: true,
              Teacher: {
                include: {
                  subscriber: true,
                },
              },
            },
          });
        } catch (error) {
          console.error(error);
          throw new Error(LOGIN_ERRORS.server);
        }

        const userKey = user ? `login:user:${user.id}` : null;
        if (userKey && isLocked(userKey)) {
          throw new Error(LOGIN_ERRORS.tooManyAttempts);
        }

        //const isValid = await bcrypt.compare(password, user.password);
        if (!user || password !== user.password) {
          for (const key of [nameKey, userKey]) {
            if (key) recordFailure(key, MAX_LOGIN_FAILURES, LOGIN_LOCK_MS);
          }
          return null;
        }
        clearFailures(nameKey);
        if (userKey) clearFailures(userKey);

        // Same rule as loadStaffBlocked, so a teacher isn't let in only to
        // be blocked on the next request.
        if (
          user.active === false ||
          (user.role === "TEACHER" && user.Teacher?.active !== true)
        ) {
          throw new Error(LOGIN_ERRORS.expired);
        }

        if (user.Student?.endDate) {
          const endDate = new Date(user.Student.endDate);
          if (endDate < new Date()) {
            throw new Error(LOGIN_ERRORS.expired);
          }
        }

        let subscriberId: any = user.Subscriber?.id ?? null;
        if (user.role === "STUDENT" && user.Student)
          subscriberId = user.Student.Subscriber?.id;
        if (user.role === "TEACHER" && user.Teacher)
          subscriberId = user.Teacher.subscriber?.id;

        return {
          id: user.id,
          email: user.email,
          role: user.role as Role,
          name: user.name ?? "",
          username: user.username ?? "",
          student: user.Student ? toSessionStudent(user.Student) : null,
          subscriberId,
        };
      },
    }),
  ],
  pages: {
    signIn: "/admin",
    signOut: "/",
  },
  session: {
    strategy: "jwt",
    maxAge: 1 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.email = user.email;
        token.name = user.name;
        token.username = user.username;
        token.id = user.id;
        token.student = user.student ?? null;
        token.subscriberId = user.subscriberId;
      }

      // A student's record can change while they're logged in (intro test,
      // study group, deactivation, end date): read it again so the session
      // never acts on a stale copy.
      if (token.role === "STUDENT" && token.id) {
        const fresh = await loadSessionStudent(Number(token.id));
        if (fresh) {
          if (fresh.student) token.student = fresh.student;
          token.blocked = fresh.blocked;
        }
      } else if (token.role && token.id) {
        // Staff too: a deactivated or deleted account loses the panel and
        // the API on its next request, not when the token expires.
        const blocked = await loadStaffBlocked(
          Number(token.id),
          String(token.role),
        );
        if (blocked !== null) token.blocked = blocked;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.username = token.username as string;
        session.user.id = token.id as string;
        session.user.student =
          (token.student as Session["user"]["student"]) ?? null;
        session.user.subscriberId = token.subscriberId as number;
        session.user.blocked = token.blocked === true;
      }

      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
};
