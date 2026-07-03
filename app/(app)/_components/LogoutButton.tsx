"use client";

import { useTransition } from "react";
import { logoutAction } from "@/app/actions/auth";

export function LogoutButton({ className = "" }: { className?: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className={`flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-error transition-colors ${className}`}
      onClick={() => start(() => logoutAction())}
      disabled={pending}
      aria-label="Keluar"
    >
      <span
        className="material-symbols-outlined"
        style={{ fontSize: "20px" }}
      >
        logout
      </span>
    </button>
  );
}
