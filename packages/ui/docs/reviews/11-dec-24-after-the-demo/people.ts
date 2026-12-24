import type { LocationId } from "@/data/types";
import type { Job } from "./jobs";

/**
 * Who may sign in. An exploration for the round after the Dec 24 demo, not part of the app.
 *
 * The round before kept a list of Google addresses. Most of the staff have no work Google
 * account, so the list is now a list of mobile numbers: a person types their number, gets a
 * six-digit code by text, and lands on the job set beside their number. A number that is not on
 * the list is turned away before any text is sent. There is still no password and no invite
 * link: being on the list is the invitation.
 *
 * Each person also has a salon now. Staff see their own; a person can be given both.
 *
 * The people and the numbers are sample ones, not Meraki staff. The numbers use the 555-01xx
 * range that is kept for examples and never reaches a real phone.
 */

/** Where a person on the list has got to. */
export type PersonStatus = "listed" | "signed-in" | "ready";

export interface Person {
    /** The mobile number, digits only with the country code: what the list is keyed by. */
    phone: string;
    name: string;
    /** A manager or the owner can hold any number of jobs. Staff hold one, or two. */
    manager: boolean;
    owner?: boolean;
    /** The one manager who adds people and sets jobs beside the owner. */
    setsJobs?: boolean;
    /** The salons this person works at, and so sees. */
    salons: LocationId[];
    jobs: Job[];
    status: PersonStatus;
    /** When they were last here, in words. */
    seen?: string;
    /** The sample person in the data layer this entry stands for, when there is one. */
    userId?: string;
}

export const STATUS_LABEL: Record<PersonStatus, string> = {
    listed: "Has not signed in yet",
    "signed-in": "Signed in, has not finished the lesson",
    ready: "Ready",
};

export const SALON_LABEL: Record<LocationId, string> = { lynnfield: "Lynnfield", newburyport: "Newburyport" };
export const SALONS: LocationId[] = ["lynnfield", "newburyport"];

/** The digits of whatever was typed. */
export const digitsOf = (value: string) => value.replace(/\D/g, "");

/** A US number as the list keeps it, "1" and ten digits, or nothing when it is not a whole number yet. */
export const toPhone = (value: string): string | null => {
    const d = digitsOf(value);
    if (d.length === 10) return `1${d}`;
    if (d.length === 11 && d.startsWith("1")) return d;
    return null;
};

/** "(978) 555-0142", from a whole number or from one being typed. */
export const formatPhone = (value: string) => {
    let d = digitsOf(value);
    if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
    d = d.slice(0, 10);
    if (d.length <= 3) return d;
    if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

/** The number with all but its last four digits hidden, for a page somebody may be reading over a shoulder. */
export const maskPhone = (phone: string) => `(•••) •••-${digitsOf(phone).slice(-4)}`;

/**
 * A week into using it. Both salons, the owner and both managers, one person with two jobs, one
 * who stopped part way through the lesson, one who has never signed in, and one with no job yet.
 */
export const samplePeople = (): Person[] => [
    {
        phone: "19785550101",
        name: "Avery Chen",
        manager: true,
        owner: true,
        salons: ["lynnfield", "newburyport"],
        jobs: ["check", "move", "restock", "insights", "order"],
        status: "ready",
        seen: "Today",
        userId: "u-owner",
    },
    {
        phone: "19785550102",
        name: "Jordan Blake",
        manager: true,
        setsJobs: true,
        salons: ["lynnfield", "newburyport"],
        jobs: ["check", "move", "restock", "insights", "order"],
        status: "ready",
        seen: "Today",
        userId: "u-mgr-lyn",
    },
    {
        phone: "19785550103",
        name: "Riley Santos",
        manager: true,
        salons: ["newburyport"],
        jobs: ["check", "restock", "insights"],
        status: "ready",
        seen: "Yesterday",
        userId: "u-mgr-nbp",
    },
    {
        phone: "19785550104",
        name: "Morgan Lee",
        manager: false,
        salons: ["lynnfield"],
        jobs: ["check", "move"],
        status: "ready",
        seen: "Today",
        userId: "u-fd-lyn",
    },
    {
        phone: "19785550105",
        name: "Casey Nguyen",
        manager: false,
        salons: ["newburyport"],
        jobs: ["check"],
        status: "ready",
        seen: "Monday",
        userId: "u-fd-nbp",
    },
    {
        phone: "19785550106",
        name: "Sam Patel",
        manager: false,
        salons: ["lynnfield"],
        jobs: ["move"],
        status: "signed-in",
        seen: "Tuesday",
        userId: "u-tech-1",
    },
    {
        phone: "19785550107",
        name: "Taylor Kim",
        manager: false,
        salons: ["lynnfield", "newburyport"],
        jobs: ["restock"],
        status: "listed",
        userId: "u-tech-2",
    },
    { phone: "19785550108", name: "Devon Ortiz", manager: false, salons: ["lynnfield"], jobs: [], status: "listed" },
];

export const personByPhone = (people: Person[], phone: string | null) => people.find((p) => p.phone === phone);

/** How a person is described under their name: what they are, and where. */
export const roleWords = (p: Pick<Person, "owner" | "manager" | "salons">) =>
    `${p.owner ? "Owner" : p.manager ? "Manager" : "Staff"} · ${p.salons.length === SALONS.length ? "Both salons" : p.salons.map((s) => SALON_LABEL[s]).join(", ")}`;
