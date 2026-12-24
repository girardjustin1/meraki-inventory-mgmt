import type { FC } from "react";
import { BarChartSquare02, PackageCheck, Scan, ShoppingCart01 } from "@untitledui/icons";
import type { LocationId, User } from "@/data/types";
import { can } from "@/engine/permissions";
import type { Permission } from "@/engine/permissions";

/**
 * The four jobs a phone can be for, in the order of a week: somebody looks and flags, somebody
 * fills what was flagged, somebody reads what the flags add up to, somebody places the order.
 *
 * A job is a switch on a person, not a kind of person: one person can hold one, some or all of
 * them, and the phone shows only what is switched on. Each job starts from the app's own
 * permission that sits closest to it (`can` in engine/permissions.ts), so the starting point is
 * the app's rule and not a new one. Restocking has no permission of its own yet: it borrows
 * "Receive deliveries". Whether it gets its own is a question on the summary page.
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
        needs: "orders.receive",
        needsLabel: "Receive deliveries",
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

/** The jobs a person starts with: whatever the app's permissions already allow them at this location. */
export const defaultJobs = (user: Pick<User, "access" | "role" | "locations">, location: LocationId): Job[] =>
    JOBS.filter((j) => can(user, j.needs, location)).map((j) => j.id);

/** In the order of the week, whatever order they were switched on in. */
export const inOrder = (jobs: Job[]): Job[] => JOBS.map((j) => j.id).filter((id) => jobs.includes(id));
