import { Bone, LoadingNote } from "@/components/site/Skeletons";
import styles from "./admin.module.css";
import s from "@/components/site/skeleton.module.css";

export default function Loading() {
    return (
        <main id="main" className={styles.page}>
            <LoadingNote text="Loading" />
            <Bone className={s.title} />
            <Bone className={s.row} />
            <Bone className={s.row} />
            <Bone className={s.row} />
            <Bone className={s.row} />
        </main>
    );
}
