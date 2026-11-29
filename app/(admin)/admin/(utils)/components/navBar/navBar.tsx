"use client";

import { MdCreditScore } from "react-icons/md";
import { Session } from "next-auth";
import Profile from "../profile/profile";
import Icon from "../icons/Icon";
import { roleMapped } from "../../constants/constant";

export default function NavBar({
  toggleSidebar,
  userData,
  credit,
}: {
  toggleSidebar: () => void;
  userData?: Session["user"];
  /** Subscriber credit; null for ADMIN or when unknown. */
  credit?: number | null;
}) {
  return (
    <header className="w-full h-[60px] flex items-center justify-between px-4 bg-white shadow-md sticky top-0 z-20">
      <div className="flex gap-4 items-center">
        <button
          onClick={toggleSidebar}
          className="text-gray-700 hover:text-black"
          aria-label="Toggle sidebar"
        >
          <Icon name="menu" className="w-6 h-6 text-gray-600" />
        </button>
        {credit != null && userData?.role !== "ADMIN" ? (
          <div className="bg-green-500 hover:bg-green-600 text-sm h-[60px] px-3 flex flex-col justify-center items-center text-white">
            <MdCreditScore className="w-5 h-5" />
            <b>{credit || 0} Kredi</b>
          </div>
        ) : null}
      </div>

      <div className="flex items-center gap-2  py-4">
        <p className="text-sm">
          {userData?.role ? roleMapped[userData?.role] : ""}
        </p>
        <Profile user={userData} />
      </div>
    </header>
  );
}
