"use client";

import Link from "next/link";
import { useEffect } from "react";
import s from "./skeleton.module.css";
import pages from "./pages.module.css";

export function ErrorView({ error, retry, home }: { error: unknown; retry: () => void; home: { href: string; label: string } }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className={s.errorBox} role="alert">
            <h1 className={pages.h1}>Something went wrong</h1>
            <p className={pages.body}>This page did not load. Check your internet connection, then try again.</p>
            <div className={s.errorActions}>
                <button type="button" className={s.retry} onClick={() => retry()}>
                    Try again
                </button>
                <Link href={home.href} className={s.homeLink}>
                    {home.label}
                </Link>
            </div>
        </div>
    );
}
