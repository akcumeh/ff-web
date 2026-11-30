"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./suits.module.css";

export function SuitGrid({ children }: { children: ReactNode }) {
    const list = useRef<HTMLUListElement>(null);

    useEffect(() => {
        const el = list.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const below = ([...el.children] as HTMLElement[]).filter((li) => li.getBoundingClientRect().top > window.innerHeight);
        if (!below.length) return;
        below.forEach((li) => (li.dataset.reveal = "wait"));
        const observer = new IntersectionObserver(
            (entries) => {
                let order = 0;
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    const li = entry.target as HTMLElement;
                    li.style.setProperty("--i", String(order++));
                    li.dataset.reveal = "show";
                    observer.unobserve(li);
                }
            },
            { rootMargin: "0px 0px -8% 0px" },
        );
        below.forEach((li) => observer.observe(li));
        return () => observer.disconnect();
    }, [children]);

    return (
        <ul ref={list} className={styles.grid}>
            {children}
        </ul>
    );
}
