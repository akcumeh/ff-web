import type { ReactNode } from "react";
import styles from "@/components/site/site.module.css";

export default function Template({ children }: { children: ReactNode }) {
    return <div className={styles.pageIn}>{children}</div>;
}
