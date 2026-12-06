import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";

// Prisma codes caused by the request rather than the server.
const NOT_FOUND = ["P2001", "P2015", "P2018", "P2025"];
const CONFLICT = ["P2002", "P2003", "P2014"];
const BAD_INPUT = ["P2000", "P2005", "P2006", "P2007", "P2011", "P2012", "P2013", "P2019", "P2020"];

/** HTTP status for a failed Prisma call: 404/409/400 for request problems, else 500. */
export function prismaErrorStatus(error: unknown) {
  if (error instanceof Prisma.PrismaClientValidationError) return 400;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (NOT_FOUND.includes(error.code)) return 404;
    if (CONFLICT.includes(error.code)) return 409;
    if (BAD_INPUT.includes(error.code)) return 400;
  }
  return 500;
}

/**
 * JSON error response for a failed Prisma call: `{ error }` with the Turkish
 * message for what really went wrong (a duplicate, a missing or still linked
 * record, …), never a guess. The status follows the cause unless given.
 * Prisma's own text (table, column, query) is only added as `details`
 * outside production; log the error itself before calling this.
 */
export function prismaErrorResponse(error: unknown, status?: number) {
  const { userMessage, technicalMessage } = extractPrismaErrMsg(error);
  return NextResponse.json(
    {
      error: userMessage,
      ...(process.env.NODE_ENV !== "production"
        ? { details: technicalMessage }
        : {}),
    },
    { status: status ?? prismaErrorStatus(error) },
  );
}
