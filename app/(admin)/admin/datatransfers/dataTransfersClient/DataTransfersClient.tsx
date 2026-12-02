"use client";

import AllDataSection from "./AllDataSection";
import SingleTypeSection from "./SingleTypeSection";

export default function DataTransfersClient() {
  return (
    <div className="flex min-w-0 flex-col gap-8">
      <AllDataSection />
      <SingleTypeSection />
    </div>
  );
}
