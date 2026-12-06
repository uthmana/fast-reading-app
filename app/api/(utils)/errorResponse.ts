import { NextResponse } from "next/server";
import { extractPrismaErrMsg } from "@/prisma/prismaExtractErrMsg/prismaExtractErrMsg";

/**
 * JSON error response for a failed Prisma call: `{ error }` with the Turkish
 * user message. Prisma's own text (table, column, query) is only added as
 * `details` outside production; log the error itself before calling this.
 */
export function prismaErrorResponse(error: unknown, status = 500) {
  const { userMessage, technicalMessage } = extractPrismaErrMsg(error);
  return NextResponse.json(
    {
      error: userMessage,
      ...(process.env.NODE_ENV !== "production"
        ? { details: technicalMessage }
        : {}),
    },
    { status },
  );
}
