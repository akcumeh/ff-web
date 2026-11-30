"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import styles from "./site.module.css";

const LINKS = [
    { href: "/", label: "Home" },
    { href: "/gallery", label: "Our suits" },
    { href: "/wholesale", label: "Buy in bulk" },
    { href: "/about", label: "About us" },
];

export function NavLinks({ showTryon }: { showTryon: boolean }) {
    const path = usePathname();
    const [openOn, setOpenOn] = useState<string | null>(null);
    const open = openOn === path;
    const root = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            setOpenOn(null);
            button.current?.focus();
        };
        const onPointer = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpenOn(null);
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPointer);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPointer);
        };
    }, [open]);

    const links = showTryon ? [...LINKS.slice(0, 2), { href: "/changing-room", label: "Try a suit on" }, ...LINKS.slice(2)] : LINKS;
    return (
        <div ref={root}>
            <button
                ref={button}
                type="button"
                className={styles.menuButton}
                aria-expanded={open}
                aria-controls="site-menu"
                onClick={() => setOpenOn(open ? null : path)}
            >
                Menu
            </button>
            <ul id="site-menu" className={styles.navList} data-open={open || undefined}>
                {links.map((l) => {
                    const current = l.href === "/" ? path === "/" : path.startsWith(l.href);
                    return (
                        <li key={l.href}>
                            <Link href={l.href} aria-current={current ? "page" : undefined} onClick={() => setOpenOn(null)}>{l.label}</Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
