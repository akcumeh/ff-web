"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { adminCall } from "@/lib/admin-client";
import { BusyButton } from "@/components/admin/BusyButton";
import { useToast } from "@/components/admin/Toaster";
import styles from "../admin.module.css";

export function SnapshotForm() {
    const router = useRouter();
    const toast = useToast();
    const [value, setValue] = useState("");
    const [busy, setBusy] = useState(false);

    async function save(e: FormEvent) {
        e.preventDefault();
        const followers = Number(value);
        if (!Number.isInteger(followers) || followers < 0) {
            toast.show("Type the number only, for example 250.", "error");
            return;
        }
        setBusy(true);
        const res = await adminCall("POST", "/snapshots", { platform: "whatsapp", taken_on: new Date().toISOString().slice(0, 10), followers });
        setBusy(false);
        if (!res.ok) {
            toast.show(res.message, "error");
            return;
        }
        toast.show("Follower count saved.");
        router.refresh();
    }

    return (
        <form onSubmit={save} className={styles.inline} noValidate>
            <div className={styles.field}>
                <label htmlFor="wa-count" className={styles.label}>WhatsApp followers today</label>
                <input id="wa-count" inputMode="numeric" className={styles.input} value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <BusyButton type="submit" className={styles.secondary} busy={busy} busyLabel="Saving">Save</BusyButton>
        </form>
    );
}
