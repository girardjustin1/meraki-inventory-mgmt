import type { Job } from "../09-dec-24-four-jobs/jobs";

/**
 * Who may sign in. An exploration for the Dec 24 review, not part of the app.
 *
 * The salon keeps one list of Google addresses. A person on the list signs in with Google and
 * lands on the job set beside their address; a person who is not on it is turned away. There is
 * no password and no invite link: being on the list is the invitation.
 *
 * The addresses and the people here are sample ones, not Meraki staff.
 */

/** Where a person on the list has got to. */
export type SeatStatus = "listed" | "signed-in" | "ready";

export interface Seat {
    /** The Google address. It is what the list is keyed by. */
    email: string;
    name: string;
    /** A manager or the owner can hold several jobs. Staff hold exactly one. */
    several: boolean;
    owner?: boolean;
    /** The one manager who sets jobs beside the owner. */
    setsJobs?: boolean;
    jobs: Job[];
    status: SeatStatus;
    /** When they were last here, in words. */
    seen?: string;
    /** The sample person in the data layer this seat stands for, when there is one. */
    userId?: string;
}

export const STATUS_LABEL: Record<SeatStatus, string> = {
    listed: "Has not signed in yet",
    "signed-in": "Signed in, has not finished the tutorial",
    ready: "Ready",
};

/** A week into using it: most people are in, one has not finished the tutorial, one has never signed in. */
export const sampleSeats = (): Seat[] => [
    {
        email: "owner@example.com",
        name: "Avery Chen",
        several: true,
        owner: true,
        jobs: ["check", "restock", "insights", "order"],
        status: "ready",
        seen: "Today",
        userId: "u-owner",
    },
    {
        email: "lynnfield.manager@example.com",
        name: "Jordan Blake",
        several: true,
        setsJobs: true,
        jobs: ["check", "restock", "insights", "order"],
        status: "ready",
        seen: "Today",
        userId: "u-mgr-lyn",
    },
    { email: "lynnfield.frontdesk@example.com", name: "Morgan Lee", several: false, jobs: ["check"], status: "ready", seen: "Yesterday", userId: "u-fd-lyn" },
    { email: "tech1@example.com", name: "Sam Patel", several: false, jobs: ["check"], status: "signed-in", seen: "Tuesday", userId: "u-tech-1" },
    { email: "tech2@example.com", name: "Taylor Kim", several: false, jobs: ["restock"], status: "listed", userId: "u-tech-2" },
];

/** The salon's other Google accounts, as its Google admin would list them: not on the app's list yet. */
export const sampleDirectory: { email: string; name: string }[] = [
    { email: "tech3@example.com", name: "Jamie Rivera" },
    { email: "tech4@example.com", name: "Devon Ortiz" },
    { email: "lynnfield.frontdesk2@example.com", name: "Robin Park" },
    { email: "bookkeeping@example.com", name: "Quinn Adler" },
];

/** A name to show for a typed address nobody has a name for yet: the part before the @. */
export const nameFromEmail = (email: string) => email.split("@")[0] ?? email;

/** Loose on purpose: enough to catch a slip of the thumb, not a rule about what an address is. */
export const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
