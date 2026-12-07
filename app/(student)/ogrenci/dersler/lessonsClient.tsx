import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/app/(auth)/api/auth/authOptions";
import NotFound from "../not-found";
import Lesson from "@/app/(student)/ogrenci/(utils)/components/lessons/lesson/lessonList";
import { getStudentLesson } from "@/app/(student)/ogrenci/(utils)/api/getStudentLesson";
import { getProgressSummary } from "@/app/(student)/ogrenci/(utils)/api/getProgressSummary";
import { getStudentCertificatePath } from "@/app/(certificate)/sertifika/certificateLink";

const MAXIMUM_LESSON_COUNT = 40;

type StudentSession = {
  student: {
    introTestTaken: number;
  } | null;
  Student?: {
    introTestTaken: number;
  };
};

export default async function LessonContent({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);
  const studentId = Number(session?.user?.student?.id) || null;
  // Staff (no student record) preview the default lessons; a student must
  // always resolve to their own.
  if (session?.user?.role === "STUDENT" && !studentId) {
    return <NotFound />;
  }
  let studentLesson = params.id;
  const lessonOrder = Number(params.id ?? 1);

  const { student, Student } = session?.user as StudentSession;
  const _student = student ?? Student;

  if (_student && _student?.introTestTaken < 3) {
    redirect(`/ogrenci`);
  }

  if (Number.isInteger(lessonOrder)) {
    if (lessonOrder < 1 || lessonOrder > MAXIMUM_LESSON_COUNT) {
      redirect(`/ogrenci/dersler/1`);
    }
    studentLesson = lessonOrder?.toString();
  }

  const [currentLesson, progressSummary] = await Promise.all([
    getStudentLesson(studentId, studentLesson),
    getProgressSummary(studentId).then((p) => JSON.parse(JSON.stringify(p))),
  ]);

  if (!currentLesson?.lesson) {
    return <NotFound />;
  }

  // Signed on the server: the certificate page only opens with this link.
  const certificateHref =
    currentLesson.isAllCompleted && studentId
      ? await getStudentCertificatePath(studentId)
      : null;

  return (
    <Lesson
      id={studentLesson}
      session={session as any}
      lessonData={currentLesson}
      certificateHref={certificateHref}
      progressSummary={progressSummary}
    />
  );
}
