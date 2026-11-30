"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import styles from "./suits.module.css";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Carousel({ label, children }: { label: string; children: ReactNode }) {
    const track = useRef<HTMLUListElement>(null);
    const drag = useRef<{ x: number; left: number; moved: number } | null>(null);
    const [active, setActive] = useState(0);
    const [count, setCount] = useState(0);

    const update = useCallback(() => {
        const el = track.current;
        if (!el) return;
        const items = [...el.children] as HTMLElement[];
        setCount(items.length);
        const centre = el.scrollLeft + el.clientWidth / 2;
        const width = el.clientWidth || 1;
        const still = reducedMotion();
        let best = 0;
        let bestDistance = Infinity;
        items.forEach((li, i) => {
            const d = (li.offsetLeft + li.offsetWidth / 2 - centre) / width;
            const ad = Math.abs(d);
            if (ad < bestDistance) {
                bestDistance = ad;
                best = i;
            }
            if (!still) {
                li.style.setProperty("--d", Math.max(-1.3, Math.min(1.3, d)).toFixed(3));
                li.style.setProperty("--a", Math.min(1, ad).toFixed(3));
            }
        });
        setActive(best);
    }, []);

    useEffect(() => {
        const el = track.current;
        if (!el) return;
        [...el.children].forEach((li, i) => (li as HTMLElement).style.setProperty("--i", String(i)));
        update();
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(update);
        };
        el.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        return () => {
            cancelAnimationFrame(frame);
            el.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, [update, children]);

    const centreOn = (li: HTMLElement) => {
        const el = track.current;
        if (!el) return;
        el.scrollTo({ left: li.offsetLeft + li.offsetWidth / 2 - el.clientWidth / 2, behavior: reducedMotion() ? "auto" : "smooth" });
    };

    const step = (dir: 1 | -1) => {
        const items = [...(track.current?.children ?? [])] as HTMLElement[];
        const next = items[Math.max(0, Math.min(items.length - 1, active + dir))];
        if (next) centreOn(next);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
        if (e.key === "ArrowRight") {
            e.preventDefault();
            step(1);
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            step(-1);
        }
    };

    const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
        const el = track.current;
        if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
        drag.current = { x: e.clientX, left: el.scrollLeft, moved: 0 };
    };

    const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
        const el = track.current;
        const d = drag.current;
        if (!el || !d) return;
        const dx = e.clientX - d.x;
        d.moved = Math.max(d.moved, Math.abs(dx));
        if (d.moved > 5 && !el.dataset.drag) {
            el.dataset.drag = "true";
            el.setPointerCapture(e.pointerId);
        }
        if (el.dataset.drag) el.scrollLeft = d.left - dx;
    };

    const endDrag = () => {
        const el = track.current;
        if (!el || !drag.current) return;
        const dragged = Boolean(el.dataset.drag);
        delete el.dataset.drag;
        if (!dragged) {
            drag.current = null;
            return;
        }
        const centre = el.scrollLeft + el.clientWidth / 2;
        const items = [...el.children] as HTMLElement[];
        const nearest = items.reduce((a, b) => (Math.abs(b.offsetLeft + b.offsetWidth / 2 - centre) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - centre) ? b : a), items[0]!);
        centreOn(nearest);
    };

    const onClickCapture = (e: MouseEvent) => {
        if (drag.current && drag.current.moved > 5) {
            e.preventDefault();
            e.stopPropagation();
        }
        drag.current = null;
    };

    return (
        <div className={styles.stage}>
            <ul
                ref={track}
                className={styles.track}
                tabIndex={0}
                aria-label={label}
                onKeyDown={onKeyDown}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onClickCapture={onClickCapture}
            >
                {children}
            </ul>
            <div className={styles.rail}>
                <div className={styles.arrows}>
                    <button type="button" className={styles.arrow} onClick={() => step(-1)} disabled={active === 0} aria-label="Previous suit">&larr;</button>
                    <button type="button" className={styles.arrow} onClick={() => step(1)} disabled={active >= count - 1} aria-label="Next suit">&rarr;</button>
                </div>
                <div className={styles.progress} aria-hidden="true">
                    <span style={{ width: count ? `${((active + 1) / count) * 100}%` : "0%" }} />
                </div>
                <p className={styles.count} aria-live="polite">{count ? `${active + 1} of ${count}` : ""}</p>
            </div>
        </div>
    );
}
