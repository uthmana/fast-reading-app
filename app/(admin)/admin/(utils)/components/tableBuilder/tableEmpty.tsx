"use client";

import { MdInbox } from "react-icons/md";

export default function TableEmpty(props: { text?: string }) {
  const { text = "Tabloda yeni veri bulunmamaktadır." } = props;

  return (
    <div className="sticky left-0 flex w-full flex-col items-center justify-center gap-2 px-4 py-10 text-center">
      <MdInbox className="h-10 w-10 text-brand-primary-50" aria-hidden="true" />
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
}
