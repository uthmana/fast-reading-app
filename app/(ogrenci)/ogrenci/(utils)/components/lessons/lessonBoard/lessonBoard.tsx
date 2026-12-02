"use client";

interface LessonBoardProps {
  className?: string;
  children?: React.ReactNode;
}

export default function LessonBoard({
  className = "",
  children,
}: LessonBoardProps) {
  return (
    <div className={`mb-7 flex w-full min-w-0 flex-col gap-4 ${className}`}>
      {children}
    </div>
  );
}
