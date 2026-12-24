import type { FC } from "react";
import { SwitchHorizontal01 } from "@untitledui/icons";
import { JOBS as FOUR_JOBS } from "../09-dec-24-four-jobs/jobs";
import type { Job as FourJob } from "../09-dec-24-four-jobs/jobs";

/**
 * Five jobs. An exploration for the round after the Dec 24 demo, not part of the app.
 *
 * The four from the round before, and one more that the owner asked for: moving a bottle from a
 * back-stock box to the wall. It was decided to be a job of its own, not a part of checking or
 * restocking, so it can be given to whoever stands nearest the boxes.
 *
 * The rule for who holds what changed too. Staff normally hold one job, and the person who sets
 * jobs may give a second. A manager or the owner can hold any number.
 *
 * The new job has no permission of its own in the app yet (the other four each start from one in
 * engine/permissions.ts). If it is kept, it gets one there and in the database rules, the way
 * "Restock rooms" did.
 */
export type Job = FourJob | "move";

export interface JobInfo {
    id: Job;
    /** The name on the home card and in the menu. */
    label: string;
    /** What the person does, in a few words. */
    does: string;
    icon: FC<{ className?: string }>;
}

const four = (id: FourJob): JobInfo => {
    const j = FOUR_JOBS.find((x) => x.id === id) as (typeof FOUR_JOBS)[number];
    return { id: j.id, label: j.label, does: j.does, icon: j.icon };
};

/** In the order of a week: look, bring a bottle forward, fill, read, order. */
export const JOBS: JobInfo[] = [
    four("check"),
    { id: "move", label: "Move stock", does: "Take a bottle from its box to the wall, and say so", icon: SwitchHorizontal01 },
    four("restock"),
    four("insights"),
    four("order"),
];

export const jobInfo = (id: Job) => JOBS.find((j) => j.id === id) as JobInfo;

/** In the order of the week, whatever order they were switched on in. */
export const inOrder = (jobs: Job[]): Job[] => JOBS.map((j) => j.id).filter((id) => jobs.includes(id));

/** How many jobs one of the staff can hold: one, or a second the person who sets jobs gives them. */
export const STAFF_JOB_LIMIT = 2;

/** The four jobs the earlier screens know about, for handing a person's jobs to them. */
export const fourOnly = (jobs: Job[]): FourJob[] => jobs.filter((j): j is FourJob => j !== "move");
