import ProgressCharts, {
  type LessonSummary,
} from "@/app/(ogrenci)/ogrenci/(utils)/components/progressCharts/progressCharts";

/** A student's progress charts for the "Eğitim Sonuçları" popup. */
export default function StudentResult({
  data: { attempts, lessons },
}: {
  data: {
    /** The student's Attempt rows, any variant and order. */
    attempts?: any[];
    /** `lessons` from /api/progressSummary. */
    lessons?: LessonSummary;
  };
}) {
  return (
    <div className="h-full w-full overflow-y-auto px-4 sm:px-8">
      <ProgressCharts attempts={attempts} lessons={lessons ?? null} readOnly />
    </div>
  );
}
