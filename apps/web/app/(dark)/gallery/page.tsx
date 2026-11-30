import type { Metadata } from "next";
import Link from "next/link";
import { SuitStyle } from "@ff/shared";
import { getSuits } from "@/lib/catalogue";
import { buildMetadata } from "@/lib/metadata";
import { Carousel } from "@/components/site/Carousel";
import { SuitCardLink } from "@/components/site/SuitCardLink";
import { SuitGrid } from "@/components/site/SuitGrid";
import site from "@/components/site/site.module.css";
import styles from "@/components/site/pages.module.css";
import { GalleryFilters } from "./GalleryFilters";

export const metadata: Metadata = buildMetadata({
    title: "Gallery",
    description: "Ladies' London style and Turkey style suits. See what we have now.",
    path: "/gallery",
});

type Search = { style?: string; months?: string; view?: string; cursor?: string };

const STYLES = [
    { value: undefined, label: "All styles" },
    { value: "london", label: "London style" },
    { value: "turkey", label: "Turkey style" },
] as const;

const RANGES = [
    { value: undefined, label: "Any time" },
    { value: "6", label: "Last 6 months" },
    { value: "12", label: "Last 12 months" },
] as const;

function hrefWith(current: Search, change: Partial<Search>): string {
    const next = { ...current, ...change, cursor: undefined };
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) qs.set(k, v);
    return qs.size ? `/gallery?${qs}` : "/gallery";
}

function olderHref(base: string, cursor: string): string {
    return `${base}${base.includes("?") ? "&" : "?"}cursor=${encodeURIComponent(cursor)}`;
}

export default async function GalleryPage({ searchParams }: { searchParams: Promise<Search> }) {
    const raw = await searchParams;
    const style = SuitStyle.safeParse(raw.style).data;
    const months = raw.months === "6" || raw.months === "12" ? raw.months : undefined;
    const view = raw.view === "grid" ? "grid" : "carousel";
    const current: Search = { style, months, view: view === "grid" ? "grid" : undefined };

    const styleLabelNow = STYLES.find((s) => s.value === style)?.label ?? "All styles";
    const rangeLabelNow = RANGES.find((r) => r.value === months)?.label ?? "Any time";

    const list = await getSuits({ style, months: months ? Number(months) : undefined, limit: 24, cursor: raw.cursor });

    return (
        <div className={site.container}>
            <section className={styles.section} aria-labelledby="gallery-title">
                <h1 id="gallery-title" className={styles.h1}>
                    Our suits
                </h1>
                <p className={styles.body}>Swipe through our suits, or tap Grid to see them all at once.</p>

                <GalleryFilters
                    summary={`${styleLabelNow}, ${rangeLabelNow.toLowerCase()}`}
                    styleOptions={STYLES.map((s) => ({ label: s.label, href: hrefWith(current, { style: s.value }), current: style === s.value }))}
                    rangeOptions={RANGES.map((r) => ({ label: r.label, href: hrefWith(current, { months: r.value }), current: months === r.value }))}
                    viewOptions={[
                        { label: "Swipe", href: hrefWith(current, { view: undefined }), current: view === "carousel" },
                        { label: "Grid", href: hrefWith(current, { view: "grid" }), current: view === "grid" },
                    ]}
                >
                    {list === null && <p className={styles.notice}>The suits could not load just now. Please refresh the page.</p>}
                    {list && list.items.length === 0 && <p className={styles.notice}>No suits here. Try another style or a longer time.</p>}

                    {list && list.items.length > 0 && view === "carousel" && (
                        <Carousel label="Suits. Use the left and right arrow keys to move">
                            {list.items.map((s, i) => (
                                <li key={s.id}>
                                    <SuitCardLink suit={s} priority={i < 2} />
                                </li>
                            ))}
                        </Carousel>
                    )}

                    {list && list.items.length > 0 && view === "grid" && (
                        <SuitGrid>
                            {list.items.map((s, i) => (
                                <li key={s.id}>
                                    <SuitCardLink suit={s} priority={i < 4} />
                                </li>
                            ))}
                        </SuitGrid>
                    )}

                    {list?.next_cursor && (
                        <Link href={olderHref(hrefWith(current, {}), list.next_cursor)} className={styles.textLink}>
                            Older designs
                        </Link>
                    )}
                </GalleryFilters>
            </section>
        </div>
    );
}
