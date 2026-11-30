"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminCall } from "@/lib/admin-client";
import { BusyButton } from "@/components/admin/BusyButton";
import { useToast } from "@/components/admin/Toaster";
import styles from "../../admin.module.css";

export type Post = { id: string; platform: "telegram" | "whatsapp_pack"; status: "pending" | "posted" | "failed"; error: string | null };

export function ChannelStatus({ posts }: { posts: Post[] }) {
    const router = useRouter();
    const toast = useToast();
    const [busy, setBusy] = useState(false);
    if (posts.length === 0) return null;

    async function retry(id: string) {
        setBusy(true);
        const res = await adminCall<Post>("POST", `/posts/${id}/retry`, {});
        setBusy(false);
        if (!res.ok) toast.show(res.message, "error");
        else if (res.data.status === "posted") toast.show("Posted to Telegram.");
        else toast.show(`Telegram still failed: ${res.data.error ?? "unknown"}`, "error");
        router.refresh();
    }

    const tg = posts.find((p) => p.platform === "telegram");
    const pack = posts.find((p) => p.platform === "whatsapp_pack");

    return (
        <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Channels</legend>
            {tg && (
                <div className={styles.actions}>
                    <span>Telegram:</span>
                    {tg.status === "posted" && <span className={styles.status}>Posted</span>}
                    {tg.status === "pending" && <span className={styles.status}>Waiting</span>}
                    {tg.status === "failed" && (
                        <>
                            <span className={styles.badge}>Telegram failed</span>
                            <BusyButton type="button" className={styles.secondary} onClick={() => retry(tg.id)} busy={busy} busyLabel="Posting">Retry</BusyButton>
                            {tg.error && <span className={styles.hint}>{tg.error}</span>}
                        </>
                    )}
                </div>
            )}
            {pack && (
                <div className={styles.actions}>
                    <span>WhatsApp channel:</span>
                    {pack.status === "posted" ? (
                        <span className={styles.status}>Posted</span>
                    ) : (
                        <Link href="/admin/posts" className={styles.link}>Waiting for you to post it</Link>
                    )}
                </div>
            )}
        </fieldset>
    );
}
