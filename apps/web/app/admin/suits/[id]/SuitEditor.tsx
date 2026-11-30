"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { formatNaira, type AdminSuitDetail } from "@ff/shared";
import { adminCall } from "@/lib/admin-client";
import { BusyButton } from "@/components/admin/BusyButton";
import { useToast } from "@/components/admin/Toaster";
import { useLeaveWarning } from "@/components/admin/useLeaveWarning";
import { VariantsField, draftsToInput, type VariantDraft } from "../VariantsField";
import { AnatomyField, anatomyForSave } from "../AnatomyField";
import { AiPanel } from "./AiPanel";
import styles from "../../admin.module.css";

function toDrafts(suit: AdminSuitDetail): VariantDraft[] {
    const map = new Map<string, VariantDraft>();
    for (const v of suit.variants) {
        const d = map.get(v.colour) ?? { colour: v.colour, hex: v.colour_hex ?? "", sizes: [] };
        d.sizes.push(v.size);
        map.set(v.colour, d);
    }
    return [...map.values()];
}

type Draft = {
    title: string;
    description: string;
    price: string;
    variants: VariantDraft[];
    anatomy: AdminSuitDetail["anatomy"];
};

type Result<T> = { ok: true; data: T } | { ok: false; message: string; fields: Record<string, string> };

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function Changed({ show }: { show: boolean }) {
    return show ? <span className={styles.changed}>Changed</span> : null;
}

function focusFirstError() {
    requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
}

export function SuitEditor({ suit, siteUrl }: { suit: AdminSuitDetail; siteUrl: string }) {
    const router = useRouter();
    const toast = useToast();
    const [saved, setSaved] = useState<Draft>(() => ({
        title: suit.title,
        description: suit.description ?? "",
        price: String(suit.price_kobo / 100),
        variants: toDrafts(suit),
        anatomy: suit.anatomy,
    }));
    const [draft, setDraft] = useState<Draft>(saved);
    const [fields, setFields] = useState<Record<string, string>>({});
    const [busy, setBusy] = useState<string | null>(null);

    const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));
    const changed = {
        title: draft.title !== saved.title,
        description: draft.description !== saved.description,
        price: draft.price !== saved.price,
        variants: !same(draft.variants, saved.variants),
        anatomy: !same(draft.anatomy, saved.anatomy),
    };
    const dirty = Object.values(changed).some(Boolean);
    useLeaveWarning(dirty);

    async function run<T>(action: string, call: () => Promise<Result<T>>, done: string): Promise<boolean> {
        setBusy(action);
        setFields({});
        const r = await call();
        setBusy(null);
        if (!r.ok) {
            setFields(r.fields);
            toast.show(r.message, "error");
            focusFirstError();
            return false;
        }
        toast.show(done);
        router.refresh();
        return true;
    }

    async function save(e: FormEvent) {
        e.preventDefault();
        if (!dirty) return;
        const naira = Number(draft.price.replace(/[,\s]/g, ""));
        if (!Number.isFinite(naira) || naira <= 0) {
            setFields({ price_kobo: "Enter the price in naira" });
            toast.show("The price needs fixing.", "error");
            focusFirstError();
            return;
        }
        const snapshot = draft;
        const ok = await run(
            "save",
            () =>
                adminCall("PATCH", `/suits/${suit.id}`, {
                    title: snapshot.title,
                    description: snapshot.description.trim() || null,
                    price_kobo: Math.round(naira * 100),
                    variants: draftsToInput(snapshot.variants),
                    anatomy: anatomyForSave(snapshot.anatomy),
                }),
            "Changes saved.",
        );
        if (ok) setSaved(snapshot);
    }

    const toggleStock = (id: string, inStock: boolean) =>
        run(`stock:${id}`, () => adminCall("PATCH", `/suits/${suit.id}`, { variant_updates: [{ id, in_stock: inStock }] }), inStock ? "Marked as in stock." : "Marked as sold out.");

    const chooseCover = (img: { id: string; kind: string }) => {
        const ref = img.kind === "candidate" ? { candidate_image_id: img.id } : { original_image_id: img.id };
        void run(`cover:${img.id}`, () => adminCall("POST", `/suits/${suit.id}/select-image`, ref), "Photo chosen.");
    };

    const publish = () => {
        if (dirty) {
            toast.show("Save your changes first, then publish.", "error");
            return;
        }
        void run("publish", () => adminCall("POST", `/suits/${suit.id}/publish`, {}), "Published. It is on the site now.");
    };
    const archive = () => void run("archive", () => adminCall("POST", `/suits/${suit.id}/archive`, {}), "Taken off the site.");

    const fieldError = (key: string) => fields[key] ?? Object.entries(fields).find(([k]) => k.startsWith(`${key}.`))?.[1];
    const choosable = suit.images.filter((i) => i.kind === "original" || i.kind === "candidate");
    const finalCover = suit.images.find((i) => i.kind === "final" && i.is_cover);
    const anyBusy = busy !== null;

    return (
        <div className={styles.wide}>
            {(fields.cover || fields.variants) && (
                <ul className={styles.error}>
                    {fields.cover && <li>{fields.cover}</li>}
                    {fields.variants && <li>{fields.variants}</li>}
                </ul>
            )}

            <div className={styles.actions}>
                {suit.status !== "published" && (
                    <BusyButton type="button" className={styles.primary} onClick={publish} busy={busy === "publish"} busyLabel="Publishing" disabled={anyBusy}>
                        Publish
                    </BusyButton>
                )}
                {suit.status === "published" && (
                    <>
                        <a href={`${siteUrl}/suits/${suit.slug}`} target="_blank" rel="noopener" className={styles.link}>See it on the site</a>
                        <BusyButton type="button" className={styles.secondary} onClick={archive} busy={busy === "archive"} busyLabel="Taking it down" disabled={anyBusy}>
                            Take off the site
                        </BusyButton>
                    </>
                )}
            </div>

            <AiPanel suitId={suit.id} hasOriginals={choosable.some((i) => i.kind === "original")} />

            <fieldset className={styles.fieldset}>
                <legend className={styles.legend}>Photo on the site</legend>
                {finalCover && (
                    <p className={styles.hint}>The site shows the photo marked below. Choose another and publish again to change it.</p>
                )}
                <div className={styles.images}>
                    {suit.images.filter((i) => i.kind === "final").map((img) => (
                        <figure key={img.id} className={styles.thumb} data-cover={img.is_cover}>
                            <img src={img.url} alt={img.alt_text ?? ""} />
                            <figcaption className={styles.hint}>On the site now</figcaption>
                        </figure>
                    ))}
                    {choosable.map((img) => (
                        <figure key={img.id} className={styles.thumb} data-cover={img.is_cover}>
                            <img src={img.url} alt={img.alt_text || (img.kind === "candidate" ? "AI draft" : "Uploaded photo")} />
                            <figcaption className={styles.hint}>{img.kind === "candidate" ? "AI draft" : "Your photo"}</figcaption>
                            {img.is_cover ? (
                                <span className={styles.hint}>Chosen</span>
                            ) : (
                                <BusyButton type="button" className={styles.secondary} onClick={() => chooseCover(img)} busy={busy === `cover:${img.id}`} busyLabel="Choosing" disabled={anyBusy}>
                                    Use this photo
                                </BusyButton>
                            )}
                        </figure>
                    ))}
                </div>
            </fieldset>

            <fieldset className={styles.fieldset}>
                <legend className={styles.legend}>In stock</legend>
                <ul className={styles.list}>
                    {suit.variants.map((v) => (
                        <li key={v.id}>
                            <label className={styles.choice} aria-busy={busy === `stock:${v.id}` || undefined}>
                                <input type="checkbox" checked={v.in_stock} disabled={anyBusy} onChange={(e) => toggleStock(v.id, e.target.checked)} />
                                {v.colour}, size {v.size}
                            </label>
                        </li>
                    ))}
                </ul>
            </fieldset>

            <form onSubmit={save} className={styles.wide} noValidate>
                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Details</legend>
                    <div className={styles.field}>
                        <label htmlFor="title" className={styles.label}>Title <Changed show={changed.title} /></label>
                        <input id="title" className={styles.input} value={draft.title} onChange={(e) => set("title", e.target.value)} maxLength={80} aria-invalid={Boolean(fields.title)} aria-describedby={fields.title ? "title-error" : undefined} />
                        {fields.title && <p id="title-error" className={styles.error}>{fields.title}</p>}
                    </div>
                    <div className={styles.field}>
                        <label htmlFor="description" className={styles.label}>Description (optional) <Changed show={changed.description} /></label>
                        <textarea id="description" className={styles.textarea} value={draft.description} onChange={(e) => set("description", e.target.value)} maxLength={600} />
                    </div>
                    <div className={styles.field}>
                        <label htmlFor="price" className={styles.label}>Price in naira (now {formatNaira(suit.price_kobo)}) <Changed show={changed.price} /></label>
                        <input id="price" inputMode="numeric" className={styles.input} value={draft.price} onChange={(e) => set("price", e.target.value)} aria-invalid={Boolean(fields.price_kobo)} aria-describedby={fields.price_kobo ? "price-error" : undefined} />
                        {fields.price_kobo && <p id="price-error" className={styles.error}>{fields.price_kobo}</p>}
                    </div>
                </fieldset>
                <div>
                    <Changed show={changed.variants} />
                    <VariantsField rows={draft.variants} onChange={(rows) => set("variants", rows)} error={fieldError("variants")} />
                </div>
                <div>
                    <Changed show={changed.anatomy} />
                    <AnatomyField value={draft.anatomy} onChange={(a) => set("anatomy", a)} />
                </div>
                <div className={styles.saveBar} data-dirty={dirty || undefined}>
                    <p className={styles.saveNote}>{dirty ? "You have changes that are not saved." : "All changes saved."}</p>
                    <div className={styles.actions}>
                        {dirty && (
                            <button type="button" className={styles.ghost} onClick={() => { setDraft(saved); setFields({}); }} disabled={anyBusy}>
                                Undo changes
                            </button>
                        )}
                        <BusyButton type="submit" className={dirty ? styles.primary : styles.secondary} busy={busy === "save"} busyLabel="Saving" disabled={!dirty || anyBusy}>
                            Save changes
                        </BusyButton>
                    </div>
                </div>
            </form>
        </div>
    );
}
