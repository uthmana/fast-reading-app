import React from "react";
import book_loader from "/public/images/book-loader.gif";

/**
 * overlay = blurred white cover (page board).
 * subtle  = light see-through cover without blur, so a running exercise stays
 *           visible behind it (fullscreen board).
 */
export default function BookLoader({
  variant = "overlay",
}: {
  variant?: "overlay" | "subtle";
}) {
  const backdrop =
    variant === "subtle" ? "bg-white/20" : "bg-white/70 backdrop-blur-sm";
  return (
    <div
      role="status"
      className={`absolute inset-0 z-30 flex items-center justify-center ${backdrop}`}
    >
      <img src={book_loader.src} alt="" className="max-w-20" />
      <span className="sr-only">Yükleniyor</span>
    </div>
  );
}
