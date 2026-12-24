"use client";

import { useState } from "react";
import { ChevronDown, Plus, Trash01, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { RadioButton, RadioGroup } from "@/components/base/radio-buttons/radio-buttons";
import { Toggle } from "@/components/base/toggle/toggle";
import { SampleDataNote } from "@/components/meraki/app-shell";
import type { LocationId, User } from "@/data/types";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";
import { Segmented, TopBar, card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { JOBS, STAFF_JOB_LIMIT, inOrder, jobInfo } from "./jobs";
import type { Job } from "./jobs";
import { SALONS, SALON_LABEL, STATUS_LABEL, formatPhone, roleWords, samplePeople, toPhone } from "./people";
import type { Person, PersonStatus } from "./people";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * The list of who can sign in, the salon each one works at, and the jobs each one's phone shows.
 * It is the People page from the round before with three things changed:
 *
 * - A person is on the list by their mobile number, not a Google address. There is no Google
 *   list to bring people in from, so a person is added by typing a name and a number.
 * - Each person has a salon, or both. Staff see their own salon; a manager or the owner can be
 *   given both.
 * - There are five jobs, and staff can hold two. One is still the usual; the second is a choice
 *   the person who sets jobs makes.
 *
 * Two people open this page: the owner, and the one manager the owner names. The manager adds
 * and sets staff; only the owner changes a manager.
 */

const DOT: Record<PersonStatus, string> = { listed: "bg-fg-quaternary", "signed-in": "bg-fg-warning-secondary", ready: "bg-fg-success-secondary" };

type Filter = "all" | LocationId;

export interface PeopleListProps {
    /** Who is holding the phone. */
    viewer?: "owner" | "manager";
    people?: Person[];
    /** Show only this salon's people to start with. */
    initialFilter?: Filter;
    /** Open with this person's row unfolded (their number). */
    initialOpen?: string;
    /** Open with the "Add a person" sheet showing. */
    initialAdd?: boolean;
    /** Start the sheet with this name and number typed. */
    initialName?: string;
    initialNumber?: string;
    /** Open a row with "Take off the list" already asked. */
    initialRemoving?: boolean;
    /** Open a row with its number being changed. */
    initialRenumber?: string;
    onMenu?: () => void;
    /** Called with the list whenever it changes, for a page that signs people in from it. */
    onChange?: (people: Person[]) => void;
}

export const PeopleList = ({
    viewer = "owner",
    people: firstPeople,
    initialFilter = "all",
    initialOpen,
    initialAdd = false,
    initialName = "",
    initialNumber = "",
    initialRemoving = false,
    initialRenumber,
    onMenu,
    onChange,
}: PeopleListProps) => {
    const [people, setPeopleState] = useState<Person[]>(() => firstPeople ?? samplePeople());
    const [filter, setFilter] = useState<Filter>(initialFilter);
    const [open, setOpen] = useState<string | null>(initialOpen ?? null);
    const [removing, setRemoving] = useState<string | null>(initialRemoving ? (initialOpen ?? null) : null);
    const [renumber, setRenumber] = useState<string | null>(initialRenumber ?? null);
    const [adding, setAdding] = useState(initialAdd);
    const [name, setName] = useState(initialName);
    const [number, setNumber] = useState(formatPhone(initialNumber));
    const [newSalons, setNewSalons] = useState<LocationId[]>(["lynnfield"]);
    const [newJob, setNewJob] = useState<Job>("check");
    const [note, setNote] = useState<string | null>(null);

    const setPeople = (next: Person[]) => {
        setPeopleState(next);
        onChange?.(next);
    };

    const owner = viewer === "owner";
    const me = people.find((p) => (owner ? p.owner : p.setsJobs));
    // The sample person shown at the top right.
    const viewerUser = me ? ({ name: me.name } as User) : undefined;
    const shown = people.filter((p) => filter === "all" || p.salons.includes(filter));
    const count = (status: PersonStatus) => shown.filter((p) => p.status === status).length;

    const newPhone = toPhone(number);
    const taken = people.find((p) => p.phone === newPhone);
    const canAdd = name.trim().length > 1 && newPhone !== null && !taken && newSalons.length > 0;
    const renumbered = toPhone(renumber ?? "");
    const renumberTaken = people.find((p) => p.phone === renumbered && p.phone !== open);

    const update = (phone: string, change: Partial<Person>) => setPeople(people.map((p) => (p.phone === phone ? { ...p, ...change } : p)));
    const closeSheet = () => {
        setAdding(false);
        setName("");
        setNumber("");
    };
    const add = () => {
        if (!canAdd || !newPhone) return;
        setPeople([...people, { phone: newPhone, name: name.trim(), manager: false, salons: newSalons, jobs: [newJob], status: "listed" }]);
        setNote(`${name.trim()} added with the ${jobInfo(newJob).label.toLowerCase()} job. They can sign in with ${formatPhone(newPhone)} now.`);
        closeSheet();
    };
    const salonToggle = (current: LocationId[], salon: LocationId, on: boolean) => SALONS.filter((s) => (s === salon ? on : current.includes(s)));

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-secondary font-body text-primary">
            <TopBar title="People" sub={`${people.length} on the list · both salons`} user={viewerUser} onMenu={onMenu} />

            <div className="flex flex-col gap-3 bg-primary px-4 pt-4 pb-4">
                <p className="text-md text-secondary">
                    Only people on this list can sign in. Each one signs in with their mobile number and sees the jobs set here.
                </p>
                <Segmented
                    label="Salon"
                    value={filter}
                    onChange={setFilter}
                    options={[
                        { id: "all", label: "Both" },
                        { id: "lynnfield", label: SALON_LABEL.lynnfield },
                        { id: "newburyport", label: SALON_LABEL.newburyport },
                    ]}
                />
                <ul aria-label="Where everybody has got to" className="grid grid-cols-3 gap-2">
                    {(["ready", "signed-in", "listed"] as PersonStatus[]).map((status) => (
                        <li key={status} className="flex flex-col gap-0.5 rounded-xl bg-secondary px-3 py-2.5">
                            <span className="flex items-center gap-1.5 text-xl font-semibold tabular-nums">
                                <span aria-hidden="true" className={cx("size-2 shrink-0 rounded-full", DOT[status])} />
                                {count(status)}
                            </span>
                            <span className="text-xs font-medium text-tertiary">
                                {status === "ready" ? "Ready" : status === "signed-in" ? "Part way" : "Not signed in"}
                            </span>
                        </li>
                    ))}
                </ul>
                <AriaButton
                    onPress={() => {
                        setNewSalons(filter === "all" ? ["lynnfield"] : [filter]);
                        setAdding(true);
                    }}
                    className={primaryButton}
                >
                    <Plus className="size-5" aria-hidden="true" />
                    Add a person
                </AriaButton>
            </div>

            <main className="flex flex-1 flex-col gap-4 p-4 pb-[calc(1rem+var(--safe-bottom))]">
                {note && (
                    <p role="status" className="rounded-2xl bg-success-primary px-4 py-3 text-md text-secondary">
                        {note}
                    </p>
                )}

                <ul className={card}>
                    {shown.map((person) => {
                        const isOpen = open === person.phone;
                        const first = person.name.split(" ")[0];
                        const isMe = person === me;
                        // The owner sets everybody. The named manager sets the staff, not the owner, another manager, or themselves.
                        const mayEdit = owner || !person.manager;
                        const full = !person.manager && person.jobs.length >= STAFF_JOB_LIMIT;
                        return (
                            <li key={person.phone} className="border-b border-secondary last:border-b-0">
                                <AriaButton
                                    onPress={() => {
                                        setOpen(isOpen ? null : person.phone);
                                        setRemoving(null);
                                        setRenumber(null);
                                    }}
                                    aria-expanded={isOpen}
                                    className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-focus-ring transition duration-100 ease-linear hover:bg-primary_hover focus-visible:outline-2 focus-visible:-outline-offset-2"
                                >
                                    <Avatar size="md" initials={initialsOf(person.name)} alt="" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-md font-semibold">
                                            {person.name}
                                            {isMe && <span className="font-normal text-tertiary"> (you)</span>}
                                        </span>
                                        <span className="block truncate text-sm text-tertiary tabular-nums">
                                            {formatPhone(person.phone)} · {roleWords(person)}
                                        </span>
                                        <span
                                            className={cx(
                                                "block text-sm font-medium",
                                                person.jobs.length > 0 ? "text-brand-secondary" : "text-warning-primary",
                                            )}
                                        >
                                            {person.jobs.length > 0 ? person.jobs.map((j) => jobInfo(j).label).join(" · ") : "No job"}
                                            {(person.owner || person.setsJobs) && <span className="font-normal text-tertiary"> · sets jobs</span>}
                                        </span>
                                        <span data-status className="mt-0.5 flex items-center gap-1.5 text-sm text-secondary">
                                            <span aria-hidden="true" className={cx("size-2 shrink-0 rounded-full", DOT[person.status])} />
                                            {STATUS_LABEL[person.status]}
                                        </span>
                                    </span>
                                    <ChevronDown
                                        className={cx("size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear", isOpen && "rotate-180")}
                                        aria-hidden="true"
                                    />
                                </AriaButton>

                                {isOpen && (
                                    <div className="bg-secondary_subtle flex flex-col gap-4 border-t border-secondary px-4 py-4">
                                        <p className="text-md text-secondary">
                                            {person.status === "listed"
                                                ? `${first} has not signed in yet. Ask them to open the app, type this number and tap “Text me a code”.`
                                                : person.status === "signed-in"
                                                  ? `${first} signed in (last here ${person.seen ?? "this week"}) and stopped part way through the lesson. It is waiting for them in the menu, under “Show me how”.`
                                                  : `${first} has finished the lesson. Last here: ${person.seen ?? "this week"}.`}
                                        </p>

                                        {!mayEdit ? (
                                            <p className="text-md text-secondary">
                                                {isMe ? "Your own jobs and salons are set by the owner." : `${first}’s jobs and salons are set by the owner.`}
                                            </p>
                                        ) : (
                                            <>
                                                <fieldset data-jobs className="flex min-w-0 flex-col gap-4">
                                                    <legend className="mb-3 text-sm font-semibold text-secondary">
                                                        Jobs
                                                        <span className="block font-normal text-tertiary">
                                                            {person.manager
                                                                ? "A manager can hold any of them, and gets a home page with a card for each."
                                                                : `One is usual: ${first}’s phone opens straight on it. You can give a second.`}
                                                        </span>
                                                    </legend>
                                                    {JOBS.map((job) => {
                                                        const on = person.jobs.includes(job.id);
                                                        return (
                                                            <Toggle
                                                                key={job.id}
                                                                size="md"
                                                                isSelected={on}
                                                                isDisabled={!on && full}
                                                                onChange={(next) =>
                                                                    update(person.phone, {
                                                                        jobs: inOrder(
                                                                            next ? [...person.jobs, job.id] : person.jobs.filter((j) => j !== job.id),
                                                                        ),
                                                                    })
                                                                }
                                                                label={job.label}
                                                                hint={job.does}
                                                            />
                                                        );
                                                    })}
                                                    {full && (
                                                        <p data-limit className="rounded-xl bg-secondary px-3 py-2.5 text-sm text-secondary">
                                                            {first} has two jobs, which is the most for staff. Switch one off to give another, or make {first} a
                                                            manager.
                                                        </p>
                                                    )}
                                                    {person.jobs.length === 0 && (
                                                        <p className="rounded-xl bg-warning-primary px-3 py-2.5 text-sm text-secondary">
                                                            With no job, {first} can sign in and sees a page that says to ask you.
                                                        </p>
                                                    )}
                                                </fieldset>

                                                <fieldset data-salons className="flex min-w-0 flex-col gap-3 border-t border-secondary pt-4">
                                                    <legend className="mb-3 text-sm font-semibold text-secondary">
                                                        Salon
                                                        <span className="block font-normal text-tertiary">
                                                            {first} sees the shelves, flags and lists of the salons ticked here, and no others.
                                                        </span>
                                                    </legend>
                                                    {SALONS.map((salon) => (
                                                        <Checkbox
                                                            key={salon}
                                                            size="md"
                                                            isSelected={person.salons.includes(salon)}
                                                            // Somebody is always at one salon at least.
                                                            isDisabled={person.salons.length === 1 && person.salons.includes(salon)}
                                                            onChange={(on) => update(person.phone, { salons: salonToggle(person.salons, salon, on) })}
                                                            label={SALON_LABEL[salon]}
                                                        />
                                                    ))}
                                                </fieldset>
                                            </>
                                        )}

                                        {owner && !person.owner && (
                                            <div className="flex flex-col gap-4 border-t border-secondary pt-4">
                                                <Toggle
                                                    size="md"
                                                    isSelected={person.manager}
                                                    onChange={(on) =>
                                                        update(person.phone, {
                                                            manager: on,
                                                            jobs: on ? person.jobs : person.jobs.slice(0, STAFF_JOB_LIMIT),
                                                            setsJobs: on && person.setsJobs,
                                                        })
                                                    }
                                                    label="A manager"
                                                    hint="Can hold any number of jobs, and sees “Who did what”"
                                                />
                                                {person.manager && (
                                                    <Toggle
                                                        size="md"
                                                        isSelected={Boolean(person.setsJobs)}
                                                        onChange={(on) =>
                                                            setPeople(people.map((p) => ({ ...p, setsJobs: p.phone === person.phone ? on : false })))
                                                        }
                                                        label="May add people and set jobs"
                                                        hint="One manager at a time, beside the owner"
                                                    />
                                                )}
                                            </div>
                                        )}

                                        {mayEdit && !isMe && (
                                            <div className="flex flex-col gap-3 border-t border-secondary pt-4">
                                                {renumber !== null ? (
                                                    <div data-renumber className="flex flex-col gap-3">
                                                        <Input
                                                            size="md"
                                                            type="tel"
                                                            inputMode="tel"
                                                            label={`${first}’s new mobile number`}
                                                            placeholder="(978) 555-0142"
                                                            value={renumber}
                                                            onChange={(value) => setRenumber(formatPhone(value))}
                                                            isInvalid={renumber !== "" && (!renumbered || Boolean(renumberTaken))}
                                                            hint={
                                                                renumberTaken
                                                                    ? `That is ${renumberTaken.name}’s number.`
                                                                    : renumber !== "" && !renumbered
                                                                      ? "That is not a whole number yet. It needs ten digits."
                                                                      : `${first} is signed out of the old number and signs in with the new one. Their jobs and everything they entered stay.`
                                                            }
                                                        />
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <AriaButton onPress={() => setRenumber(null)} className={quietButton}>
                                                                Keep the old one
                                                            </AriaButton>
                                                            <AriaButton
                                                                isDisabled={!renumbered || Boolean(renumberTaken) || renumbered === person.phone}
                                                                onPress={() => {
                                                                    if (!renumbered) return;
                                                                    update(person.phone, { phone: renumbered, status: "listed", seen: undefined });
                                                                    setNote(`${person.name} now signs in with ${formatPhone(renumbered)}.`);
                                                                    setOpen(renumbered);
                                                                    setRenumber(null);
                                                                }}
                                                                className={cx(primaryButton, "disabled:cursor-not-allowed disabled:opacity-50")}
                                                            >
                                                                Change it
                                                            </AriaButton>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <AriaButton
                                                        data-change-number
                                                        onPress={() => {
                                                            setRenumber("");
                                                            setRemoving(null);
                                                        }}
                                                        className="flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg px-1 text-md font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                                    >
                                                        {first} has a new number
                                                    </AriaButton>
                                                )}

                                                {!person.owner &&
                                                    (removing === person.phone ? (
                                                        <div role="alert" className="flex flex-col gap-3">
                                                            <p className="text-md text-secondary">
                                                                Take {first} off the list? They are signed out and cannot sign in again. What they entered
                                                                stays, with their name on it. You can add them back at any time.
                                                            </p>
                                                            <div className="grid grid-cols-2 gap-2">
                                                                <AriaButton onPress={() => setRemoving(null)} className={quietButton}>
                                                                    Keep {first}
                                                                </AriaButton>
                                                                <AriaButton
                                                                    onPress={() => {
                                                                        setPeople(people.filter((p) => p.phone !== person.phone));
                                                                        setNote(`${person.name} was taken off the list and can no longer sign in.`);
                                                                        setOpen(null);
                                                                        setRemoving(null);
                                                                    }}
                                                                    className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-error-solid px-4 text-md font-semibold text-white outline-focus-ring transition duration-100 ease-linear hover:bg-error-solid_hover focus-visible:outline-2"
                                                                >
                                                                    Take off
                                                                </AriaButton>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <AriaButton
                                                            data-remove
                                                            onPress={() => {
                                                                setRemoving(person.phone);
                                                                setRenumber(null);
                                                            }}
                                                            className="flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg px-1 text-md font-semibold text-error-primary outline-focus-ring focus-visible:outline-2"
                                                        >
                                                            <Trash01 className="size-5" aria-hidden="true" />
                                                            Take off the list
                                                        </AriaButton>
                                                    ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>

                <SampleDataNote className="mt-auto">
                    An exploration, not a screen of the app. The people and the numbers are sample ones, not Meraki staff, and nothing is connected: no text is
                    sent to anybody. Changes last until the page is reloaded.
                </SampleDataNote>
            </main>

            <AriaModalOverlay
                isOpen={adding}
                onOpenChange={(isOpen) => !isOpen && closeSheet()}
                isDismissable
                className="fixed inset-0 z-50 flex items-end justify-center bg-overlay/70"
            >
                <AriaModal className="flex max-h-[92dvh] w-full max-w-md flex-col rounded-t-3xl bg-primary font-body text-primary shadow-xl">
                    <AriaDialog aria-label="Add a person" className="flex min-h-0 flex-1 flex-col overflow-y-auto outline-hidden">
                        <header className="flex items-center justify-between gap-3 py-2 pr-2 pl-5">
                            <h2 className="text-lg font-semibold">Add a person</h2>
                            <AriaButton
                                aria-label="Close"
                                onPress={closeSheet}
                                className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                            >
                                <XClose className="size-6" aria-hidden="true" />
                            </AriaButton>
                        </header>

                        <div className="flex flex-col gap-5 px-5 pb-[calc(1.25rem+var(--safe-bottom))]">
                            <Input size="md" label="Their name" placeholder="First and last name" value={name} onChange={setName} autoComplete="off" />
                            <Input
                                size="md"
                                type="tel"
                                inputMode="tel"
                                label="Their mobile number"
                                placeholder="(978) 555-0142"
                                value={number}
                                onChange={(value) => setNumber(formatPhone(value))}
                                isInvalid={number !== "" && (!newPhone || Boolean(taken))}
                                hint={
                                    taken
                                        ? `${taken.name} is already on the list with this number.`
                                        : number !== "" && !newPhone
                                          ? "That is not a whole number yet. It needs ten digits."
                                          : "The phone they will carry at work. The code is texted to it each time they sign in."
                                }
                            />

                            <fieldset className="flex min-w-0 flex-col gap-3">
                                <legend className="mb-3 text-sm font-medium text-secondary">Their salon</legend>
                                {SALONS.map((salon) => (
                                    <Checkbox
                                        key={salon}
                                        size="md"
                                        isSelected={newSalons.includes(salon)}
                                        onChange={(on) => setNewSalons(salonToggle(newSalons, salon, on))}
                                        label={SALON_LABEL[salon]}
                                    />
                                ))}
                                {newSalons.length === 0 && <p className="text-sm text-error-primary">Tick one salon at least.</p>}
                            </fieldset>

                            <RadioGroup size="md" aria-label="Their job" value={newJob} onChange={(value) => setNewJob(value as Job)}>
                                <p className="text-sm font-medium text-secondary">Their job, to start with</p>
                                {JOBS.map((job) => (
                                    <RadioButton key={job.id} value={job.id} label={job.label} hint={job.does} />
                                ))}
                                <p className="text-sm text-tertiary">You can give a second job afterwards, or make somebody a manager.</p>
                            </RadioGroup>

                            <AriaButton onPress={add} isDisabled={!canAdd} className={cx(primaryButton, "disabled:cursor-not-allowed disabled:opacity-50")}>
                                Add to the list
                            </AriaButton>
                        </div>
                    </AriaDialog>
                </AriaModal>
            </AriaModalOverlay>
        </div>
    );
};
