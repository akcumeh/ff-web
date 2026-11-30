"use client";

import { useEffect, useRef, useState } from "react";
import type { Img } from "@ff/shared";

export function SuitImage({
    img,
    sizes,
    priority = false,
    fade = false,
    className,
}: {
    img: Img;
    sizes: string;
    priority?: boolean;
    fade?: boolean;
    className?: string;
}) {
    const ref = useRef<HTMLImageElement>(null);
    const [waiting, setWaiting] = useState(false);

    useEffect(() => {
        if (fade && ref.current && !ref.current.complete) setWaiting(true);
    }, [fade]);

    const largest = img.srcset.at(-1);
    if (!largest) return null;
    return (
        <img
            ref={ref}
            src={largest.url}
            srcSet={img.srcset.map((s) => `${s.url} ${s.w}w`).join(", ")}
            sizes={sizes}
            width={img.width}
            height={img.height}
            alt={img.alt}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className={className}
            data-loading={waiting || undefined}
            onLoad={() => setWaiting(false)}
            onError={() => setWaiting(false)}
            style={!fade && img.blur ? { backgroundImage: `url(${img.blur})`, backgroundSize: "cover" } : undefined}
        />
    );
}
