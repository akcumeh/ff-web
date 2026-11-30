import { Bone, LoadingNote } from "@/components/site/Skeletons";
import site from "@/components/site/site.module.css";
import s from "@/components/site/skeleton.module.css";

export default function Loading() {
    return (
        <div className={site.container}>
            <LoadingNote text="Loading the suit" />
            <div className={s.layout}>
                <Bone className={s.photo} />
                <div>
                    <Bone className={s.title} />
                    <Bone className={`${s.line} ${s.short}`} />
                    <Bone className={s.line} />
                    <Bone className={s.line} />
                    <Bone className={s.button} />
                </div>
            </div>
        </div>
    );
}
