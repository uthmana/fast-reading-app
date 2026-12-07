import prisma from "@/prisma/prisma";
import {
  scopeContentWhere,
  type AuthUser,
} from "@/app/(auth)/api/auth/apiAuth";
import { withoutAnswers } from "@/app/(student)/ogrenci/(utils)/helpers/readingTest";

type Props = {
  user?: AuthUser;
  hasQuestion?: boolean;
};

/**
 * A random article with questions for the user's study group, from the
 * global articles or the user's own kurum. Answers are removed: the test is
 * scored by /api/attempts.
 */
export const getTestArticle = async ({ user, hasQuestion = true }: Props) => {
  if (!user) return null;

  const studyGroup = user.student?.studyGroup;
  const where = scopeContentWhere(user, {
    hasQuestion,
    ...(studyGroup ? { studyGroups: { some: { studyGroup } } } : {}),
  });

  try {
    const total = await prisma.article.count({ where });
    if (total === 0) {
      return null;
    }
    const randomIndex = Math.floor(Math.random() * total);
    const testArticle = await prisma.article.findFirst({
      where,
      skip: randomIndex,
      select: { id: true, title: true, description: true, tests: true },
      orderBy: { id: "asc" },
    });

    return testArticle && withoutAnswers(testArticle);
  } catch (error) {
    console.error(error);
    return null;
  }
};
