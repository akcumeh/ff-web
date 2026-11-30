import cards from "./suits.module.css";
import s from "./skeleton.module.css";

export function Bone({ className = "" }: { className?: string }) {
    return <span className={`${s.bone} ${className}`} aria-hidden="true" />;
}

export function CardSkeleton() {
    return (
        <div className={s.card}>
            <Bone className={s.photo} />
            <Bone className={s.cardLine} />
            <Bone className={`${s.cardLine} ${s.short}`} />
        </div>
    );
}

export function CardGridSkeleton({ count = 4 }: { count?: number }) {
    return (
        <ul className={cards.grid} aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (
                <li key={i}>
                    <CardSkeleton />
                </li>
            ))}
        </ul>
    );
}

export function LoadingNote({ text }: { text: string }) {
    return (
        <p role="status" className={s.srOnly}>
            {text}
        </p>
    );
}
