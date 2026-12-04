import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

/**
 * The student fields kept in the session. Refreshed from the database on
 * every session read (authOptions jwt callback), so keep it small.
 */
type SessionStudent = {
  id: number;
  studyGroup: string;
  introTestTaken: number;
};

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      name: string;
      username: string;
      student: SessionStudent | null;
      subscriberId?: number;
      /** A student deactivated or past endDate since logging in. */
      blocked?: boolean;
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    id: string;
    role: string;
    name?: string;
    username?: string;
    student?: SessionStudent | null;
    subscriberId?: number;
  }
}
