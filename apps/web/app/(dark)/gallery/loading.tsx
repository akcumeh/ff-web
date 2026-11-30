import { Bone, CardSkeleton, LoadingNote } from "@/components/site/Skeletons";
import site from "@/components/site/site.module.css";
import pages from "@/components/site/pages.module.css";
import s from "@/components/site/skeleton.module.css";

export default function Loading() {
    return (
        <div className={`${site.container} ${pages.section}`}>
            <LoadingNote text="Loading our suits" />
            <Bone className={s.title} />
            <Bone className={s.line} />
            <Bone className={s.button} />
            <div className={s.single}>
                <CardSkeleton />
            </div>
        </div>
    );
}
