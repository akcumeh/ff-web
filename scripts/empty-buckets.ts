import { createInterface } from "node:readline";
import { createClient } from "@supabase/supabase-js";

const BUCKETS = ["originals", "candidates", "public-suits"];

const url = process.env.SUPABASE_DB_URL;
const key = process.env.SUPABASE_SEC_KEY;

if (!url || !key?.startsWith("sb_secret_")) {
    console.error("SUPABASE_DB_URL and SUPABASE_SEC_KEY must be set (see apps/api/.env).");
    process.exit(1);
}

const answer = await new Promise<string>((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question(`This deletes every file in ${BUCKETS.join(", ")} on ${new URL(url).host}.\nType EMPTY to go on: `, (a) => {
        rl.close();
        resolve(a.trim());
    });
});

if (answer !== "EMPTY") {
    console.log("Nothing was deleted.");
    process.exit(0);
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

let failed = false;
for (const bucket of BUCKETS) {
    const { error } = await supabase.storage.emptyBucket(bucket);
    if (error) {
        failed = true;
        console.error(`${bucket}: ${error.message}`);
    } else {
        console.log(`${bucket}: emptied`);
    }
}
process.exit(failed ? 1 : 0);
