"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminCall } from "@/lib/admin-client";
import { BusyButton } from "@/components/admin/BusyButton";
import { useToast } from "@/components/admin/Toaster";
import styles from "../admin.module.css";

export type Pack = { id: string; suit_ref: string; suit_title: string; caption: string; image_url: string | null };

export function PackCard({ pack, channelUrl }: { pack: Pack; channelUrl: string | null }) {
    const router = useRouter();
    const toast = useToast();
    const [busy, setBusy] = useState<"image" | "posted" | null>(null);

    async function saveImage() {
        if (!pack.image_url) return;
        setBusy("image");
        try {
            const blob = await (await fetch(pack.image_url)).blob();
            const file = new File([blob], `${pack.suit_ref}.jpg`, { type: "image/jpeg" });
            if (navigator.canShare?.({ files: [file] })) {
                await navigator.share({ files: [file] });
                toast.show("Image shared. Save it to your photos or send it to the channel.");
                return;
            }
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = file.name;
            a.click();
            URL.revokeObjectURL(url);
            toast.show("Image saved to your downloads.");
        } catch {
            toast.show("Could not get the image. Press and hold it to save it instead.", "error");
        } finally {
            setBusy(null);
        }
    }

    async function copyCaption() {
        try {
            await navigator.clipboard.writeText(pack.caption);
            toast.show("Caption copied.");
        } catch {
            toast.show("Could not copy. Press and hold the caption to copy it.", "error");
        }
    }

    async function markPosted() {
        setBusy("posted");
        const res = await adminCall("POST", `/posts/${pack.id}/mark-posted`, {});
        setBusy(null);
        if (!res.ok) {
            toast.show(res.message, "error");
            return;
        }
        toast.show(`Marked ${pack.suit_ref} as posted.`);
        router.refresh();
    }

    return (
        <article className={styles.packCard} aria-labelledby={`pack-${pack.id}`}>
            <h2 id={`pack-${pack.id}`} className={styles.label}>{pack.suit_ref}: {pack.suit_title}</h2>
            {pack.image_url && <img src={pack.image_url} alt={`Photo for ${pack.suit_ref}`} className={styles.packImage} />}
            <label htmlFor={`caption-${pack.id}`} className={styles.label}>Caption</label>
            <textarea id={`caption-${pack.id}`} className={styles.textarea} readOnly value={pack.caption} rows={6} />
            <div className={styles.actions}>
                <BusyButton type="button" className={styles.secondary} onClick={saveImage} busy={busy === "image"} busyLabel="Getting image" disabled={!pack.image_url}>Save image</BusyButton>
                <button type="button" className={styles.secondary} onClick={copyCaption}>Copy caption</button>
                {channelUrl && (
                    <a href={channelUrl} target="_blank" rel="noopener" className={styles.secondary}>Open channel</a>
                )}
                <BusyButton type="button" className={styles.primary} onClick={markPosted} busy={busy === "posted"} busyLabel="Saving">I posted it</BusyButton>
            </div>
        </article>
    );
}
