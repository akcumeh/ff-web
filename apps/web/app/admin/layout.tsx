import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/admin/Toaster";

export const metadata: Metadata = {
    title: "Admin | Frankie Suits",
    robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
    return <ToastProvider>{children}</ToastProvider>;
}
