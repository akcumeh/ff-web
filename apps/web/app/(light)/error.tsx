"use client";

import { ErrorView } from "@/components/site/ErrorView";
import site from "@/components/site/site.module.css";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <div className={site.container}>
            <ErrorView error={error} retry={retry} home={{ href: "/", label: "Go to the home page" }} />
        </div>
    );
}
