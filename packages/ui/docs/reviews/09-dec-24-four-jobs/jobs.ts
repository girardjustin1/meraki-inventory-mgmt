import type { FC } from "react";
import { BarChartSquare02, PackageCheck, Scan, ShoppingCart01 } from "@untitledui/icons";
import type { LocationId, User } from "@/data/types";
import { can, isAdmin } from "@/engine/permissions";
import type { Permission } from "@/engine/permissions";

/**
 * The four jobs a phone can be for, in the order of a week: somebody looks and flags, somebody
 * fills what was flagged, somebody reads what the flags add up to, somebody places the order.
 *
 * A job is set on a person, not on a kind of person, and the phone shows only what that person
 * holds. Decided on Dec 24: staff hold exactly one job; only a manager or the owner can hold
 * several. The owner, and one manager the owner names, set everybody's jobs.
 *
 * Each job starts from the app's own permission that sits closest to it (`can` in
 * engine/permissions.ts), so the starting point is the app's rule and not a new one. Restocking
 * has its own: "Restock rooms". A job given to a person whose role does not carry that
 * permission is a grant on top of the role; in the app it would be stored with the person.
 */
export type Job = "check" | "restock" | "insights" | "order";

export interface JobInfo {
    id: Job;
    /** The name on the home card and in the menu. */
    label: string;
    /** What the person does, in a few words. */
    does: string;
    icon: FC<{ className?: string }>;
    /** The app permission this job starts from. */
    needs: Permission;
    /** That permission's name in the app's Team page. */
    needsLabel: string;
}

export const JOBS: JobInfo[] = [
    { id: "check", label: "Check", does: "Scan a thing and say if it is low", icon: Scan, needs: "stock.count", needsLabel: "Count stock" },
    {
        id: "restock",
        label: "Restock",
        does: "Fill what was flagged, scan it, confirm",
        icon: PackageCheck,
        needs: "stock.restock",
        needsLabel: "Restock rooms",
    },
    {
        id: "insights",
        label: "Insights",
        does: "See what the scans add up to, room by room",
        icon: BarChartSquare02,
        needs: "reports.view",
        needsLabel: "See reports",
    },
    {
        id: "order",
        label: "Order",
        does: "Set the order day, build the order, send it",
        icon: ShoppingCart01,
        needs: "orders.create",
        needsLabel: "Build orders",
    },
];

export const jobInfo = (id: Job) => JOBS.find((j) => j.id === id) as JobInfo;

type Who = Pick<User, "id" | "access" | "role" | "locations">;

/** Who may hold more than one job: a manager or the owner. Read from the app's rule, not the role's name: whoever may build orders. */
export const holdsSeveral = (user: Who, location: LocationId) => can(user, "orders.create", location);

/** Who sets everybody's jobs: the owner, and the one manager the owner has named. */
export const setsJobs = (user: Who, adminManager: string | null) => isAdmin(user) || user.id === adminManager;

/** A starting job for a sample person, standing in for a choice the owner would have made: the sample week's restocker. */
const SAMPLE_JOB: Record<string, Job> = { "u-tech-2": "restock" };

/**
 * The jobs a person starts with. A manager or the owner: every job the app's permissions already
 * allow them at this location. Anybody else: one job, the first their permissions allow.
 */
export const defaultJobs = (user: Who, location: LocationId): Job[] => {
    const allowed = JOBS.filter((j) => can(user, j.needs, location)).map((j) => j.id);
    if (holdsSeveral(user, location)) return allowed;
    const one = SAMPLE_JOB[user.id] ?? allowed[0];
    return one ? [one] : [];
};

/** In the order of the week, whatever order they were switched on in. */
export const inOrder = (jobs: Job[]): Job[] => JOBS.map((j) => j.id).filter((id) => jobs.includes(id));
