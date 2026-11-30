"use client";

import { ErrorView } from "@/components/site/ErrorView";
import styles from "./admin.module.css";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <main id="main" className={styles.page}>
            <ErrorView error={error} retry={retry} home={{ href: "/admin", label: "Go to admin home" }} />
        </main>
    );
}
