"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import styles from "./ui.module.css";

type Kind = "ok" | "error";
type Toast = { id: number; message: string; kind: Kind };
type ToastApi = { show: (message: string, kind?: Kind) => void };

const ToastContext = createContext<ToastApi | null>(null);

const OK_MS = 4000;
const MAX = 3;

export function useToast(): ToastApi {
    const api = useContext(ToastContext);
    if (!api) throw new Error("useToast must be used inside ToastProvider");
    return api;
}

function Item({ toast, close }: { toast: Toast; close: (id: number) => void }) {
    useEffect(() => {
        if (toast.kind !== "ok") return;
        const t = setTimeout(() => close(toast.id), OK_MS);
        return () => clearTimeout(t);
    }, [toast, close]);

    return (
        <div className={styles.toast} data-kind={toast.kind}>
            <p className={styles.toastText}>{toast.message}</p>
            <button type="button" className={styles.toastClose} onClick={() => close(toast.id)}>
                Close
            </button>
        </div>
    );
}

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const next = useRef(1);

    const show = useCallback((message: string, kind: Kind = "ok") => {
        const id = next.current++;
        setToasts((list) => [...list.filter((t) => t.message !== message), { id, message, kind }].slice(-MAX));
    }, []);

    const close = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
    const api = useMemo(() => ({ show }), [show]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className={styles.toasts}>
                <div role="status" aria-live="polite">
                    {toasts.filter((t) => t.kind === "ok").map((t) => (
                        <Item key={t.id} toast={t} close={close} />
                    ))}
                </div>
                <div role="alert" aria-live="assertive">
                    {toasts.filter((t) => t.kind === "error").map((t) => (
                        <Item key={t.id} toast={t} close={close} />
                    ))}
                </div>
            </div>
        </ToastContext.Provider>
    );
}
