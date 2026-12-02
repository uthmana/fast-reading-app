/**
 * Error codes `authorize` throws; NextAuth hands them to the login form as
 * `signIn(...).error`. Kept in their own file so the client can import them
 * without pulling in Prisma.
 */
export const LOGIN_ERRORS = {
  expired: "ACCOUNT_EXPIRED",
  tooManyAttempts: "TOO_MANY_ATTEMPTS",
  server: "SERVER_ERROR",
} as const;
