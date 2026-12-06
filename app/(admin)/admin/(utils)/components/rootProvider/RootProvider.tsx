"use client";

import { SessionProvider } from "next-auth/react";
import { PopupProvider } from "../../providers/popupProvider";
import { ConfirmProvider } from "../../providers/confirmProvider";

export default function RootProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <PopupProvider>
        <ConfirmProvider>{children}</ConfirmProvider>
      </PopupProvider>
    </SessionProvider>
  );
}
