"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type MouseEvent, type ReactNode } from "react";
import styles from "./gallery.module.css";

export type FilterOption = { label: string; href: string; current: boolean };

function Group({ title, options, onPick }: { title: string; options: FilterOption[]; onPick: (e: MouseEvent<HTMLAnchorElement>, href: string) => void }) {
    return (
        <div className={styles.group}>
            <p className={styles.groupTitle}>{title}</p>
            <ul className={styles.options}>
                {options.map((o) => (
                    <li key={o.label}>
                        <Link href={o.href} scroll={false} className={styles.option} aria-current={o.current ? "true" : undefined} onClick={(e) => onPick(e, o.href)}>
                            {o.label}
                            {o.current && (
                                <svg className={styles.tick} viewBox="0 0 16 16" aria-hidden="true">
                                    <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" />
                                </svg>
                            )}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function GalleryFilters({
    summary,
    styleOptions,
    rangeOptions,
    viewOptions,
    children,
}: {
    summary: string;
    styleOptions: FilterOption[];
    rangeOptions: FilterOption[];
    viewOptions: [FilterOption, FilterOption];
    children: ReactNode;
}) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);
    const close = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) return;
        close.current?.focus();
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            setOpen(false);
            button.current?.focus();
        };
        const onPointer = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPointer);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPointer);
        };
    }, [open]);

    const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        setOpen(false);
        startTransition(() => router.push(href, { scroll: false }));
    };

    const [swipe, grid] = viewOptions;
    return (
        <>
            <div className={styles.bar}>
                <div ref={root} className={styles.filterWrap}>
                    <button ref={button} type="button" className={styles.filterButton} aria-expanded={open} aria-controls="gallery-filters" onClick={() => setOpen(!open)}>
                        <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M3 5h14M6 10h8M9 15h2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
                        </svg>
                        {pending ? (
                            <span className={styles.loading}>
                                <span className={styles.dots} aria-hidden="true">
                                    <i />
                                    <i />
                                    <i />
                                </span>
                                Loading suits
                            </span>
                        ) : (
                            <span>Filter: {summary}</span>
                        )}
                    </button>
                    <div className={styles.backdrop} data-open={open || undefined} aria-hidden="true" />
                    <div id="gallery-filters" className={styles.panel} data-open={open || undefined}>
                        <div className={styles.panelHead}>
                            <p className={styles.panelTitle}>Filter suits</p>
                            <button
                                ref={close}
                                type="button"
                                className={styles.closeButton}
                                onClick={() => {
                                    setOpen(false);
                                    button.current?.focus();
                                }}
                            >
                                Close
                            </button>
                        </div>
                        <Group title="Style" options={styleOptions} onPick={go} />
                        <Group title="When" options={rangeOptions} onPick={go} />
                    </div>
                </div>

                <ul className={styles.views} aria-label="How to show the suits">
                    <li>
                        <Link href={swipe.href} scroll={false} className={styles.view} aria-current={swipe.current ? "true" : undefined} onClick={(e) => go(e, swipe.href)}>
                            <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
                                <rect x="6" y="3" width="8" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" />
                                <path d="M2 6v8M18 6v8" stroke="currentColor" strokeWidth="1.6" />
                            </svg>
                            {swipe.label}
                        </Link>
                    </li>
                    <li>
                        <Link href={grid.href} scroll={false} className={styles.view} aria-current={grid.current ? "true" : undefined} onClick={(e) => go(e, grid.href)}>
                            <svg className={styles.icon} viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" fill="none" stroke="currentColor" strokeWidth="1.6" />
                            </svg>
                            {grid.label}
                        </Link>
                    </li>
                </ul>
            </div>
            <div className={styles.results} aria-busy={pending || undefined} data-pending={pending || undefined}>
                {children}
            </div>
        </>
    );
}
