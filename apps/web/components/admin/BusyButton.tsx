import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./ui.module.css";

export function BusyButton({
    busy,
    busyLabel,
    children,
    disabled,
    ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { busy: boolean; busyLabel: string; children: ReactNode }) {
    return (
        <button {...rest} disabled={disabled || busy} aria-busy={busy || undefined}>
            {busy ? (
                <>
                    <span className={styles.dots} aria-hidden="true">
                        <i />
                        <i />
                        <i />
                    </span>
                    {busyLabel}
                </>
            ) : (
                children
            )}
        </button>
    );
}
