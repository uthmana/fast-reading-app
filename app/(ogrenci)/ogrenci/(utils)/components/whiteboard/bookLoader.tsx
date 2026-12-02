import React from "react";
import book_loader from "/public/images/book-loader.gif";

export default function BookLoader() {
  return (
    <div
      role="status"
      className="absolute inset-0 z-30 flex items-center justify-center bg-white/70 backdrop-blur-sm"
    >
      <img src={book_loader.src} alt="" className="max-w-20" />
      <span className="sr-only">Yükleniyor</span>
    </div>
  );
}
