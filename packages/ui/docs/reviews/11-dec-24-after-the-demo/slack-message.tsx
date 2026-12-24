"use client";

import { useState } from "react";
import type { FC } from "react";
import { Check, Hash02, Package, PackageCheck, SwitchHorizontal01 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * Staged. The salon already talks in Slack, so the idea is that the week's work turns up there
 * as a message with one button: "I'll do this". Whoever taps it has the task, everybody else
 * sees that it is taken, and the message changes again when the work is done in the app.
 *
 * Nothing here is connected to Slack and no message is sent. It is drawn in the prototype's own
 * styles to show the wording and the three states (new, taken, done) before anybody decides
 * whether to build it. The people and the counts are sample ones.
 */

export type TaskState = "new" | "taken" | "done";

interface Task {
    id: string;
    icon: FC<{ className?: string }>;
    title: string;
    /** What the work is, in a line. */
    detail: string;
    /** A few of the things, so the message is worth reading on its own. */
    things: string[];
    more: number;
    /** What the message says when the work is done. */
    result: string;
}

const TASKS: Task[] = [
    {
        id: "restock",
        icon: PackageCheck,
        title: "Restock 7 things at Lynnfield",
        detail: "Flagged in this morning’s check. 2 are out.",
        things: ["Purell Hand Sanitizer · Out", "Nomi Spa Soak Tablets · Out", "Paper Towel (Ultra Strong) · Low"],
        more: 4,
        result: "5 filled, 2 had none to put out",
    },
    {
        id: "move",
        icon: SwitchHorizontal01,
        title: "Bring 3 colors forward from back stock",
        detail: "Flagged on the wall, with spares in a box.",
        things: ["PK01 · Out on the wall", "WH02 · Low on the wall", "WH04 · Can’t find it"],
        more: 0,
        result: "2 moved, 1 box was empty",
    },
];

export interface SlackMessageProps {
    /** The state both tasks open in. */
    state?: TaskState;
    /** Who took the tasks, in the states that have somebody. */
    takenBy?: string;
    /** Who is looking: their first name goes on a task they take. */
    viewer?: string;
}

export const SlackMessage = ({ state = "new", takenBy = "Sam Patel", viewer = "Taylor Kim" }: SlackMessageProps) => {
    const [tasks, setTasks] = useState<Record<string, { state: TaskState; by?: string }>>(() =>
        Object.fromEntries(TASKS.map((t) => [t.id, { state, by: state === "new" ? undefined : takenBy }])),
    );
    const set = (id: string, next: { state: TaskState; by?: string }) => setTasks({ ...tasks, [id]: next });
    const first = (name?: string) => name?.split(" ")[0] ?? "Someone";

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-primary font-body text-primary">
            <p role="note" className="bg-warning-primary px-4 pt-[calc(0.625rem+var(--safe-top))] pb-2.5 text-sm font-medium text-warning-primary">
                Staged. Nothing is connected to Slack, and no message is sent.
            </p>

            <header className="flex items-center gap-2 border-b border-secondary px-4 py-3">
                <Hash02 className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                    <h1 className="truncate text-lg font-semibold">lynnfield-supplies</h1>
                    <p className="truncate text-sm text-tertiary">A channel in the salon’s Slack · sample</p>
                </div>
            </header>

            <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-[calc(1rem+var(--safe-bottom))]">
                <p className="flex items-center gap-3 text-xs font-semibold text-tertiary">
                    <span className="h-px flex-1 bg-tertiary" />
                    Today
                    <span className="h-px flex-1 bg-tertiary" />
                </p>

                <article aria-label="A message from Meraki supplies" className="flex gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-solid text-white">
                        <Package className="size-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline gap-x-2">
                            <span className="text-md font-semibold">Meraki supplies</span>
                            <span className="rounded bg-secondary px-1 text-xs font-semibold text-tertiary">APP</span>
                            <span className="text-xs text-tertiary tabular-nums">9:42 AM</span>
                        </p>
                        <p className="mt-0.5 text-md text-secondary">
                            <span className="font-semibold text-primary">Morgan</span> finished this week’s check at Lynnfield. Two things need doing. Tap one
                            to take it.
                        </p>

                        <ul className="mt-3 flex flex-col gap-3">
                            {TASKS.map((task) => {
                                const now = tasks[task.id] ?? { state: "new" as TaskState };
                                const mine = now.by === viewer;
                                return (
                                    <li
                                        key={task.id}
                                        data-task={task.id}
                                        data-state={now.state}
                                        className={cx(
                                            "bg-secondary_subtle rounded-xl border-l-4 py-3 pr-3 pl-3.5",
                                            now.state === "new"
                                                ? "border-brand"
                                                : now.state === "taken"
                                                  ? "border-fg-warning-secondary"
                                                  : "border-fg-success-secondary",
                                        )}
                                    >
                                        <p className="flex items-center gap-2 text-md font-semibold">
                                            <task.icon className="size-5 shrink-0 text-fg-secondary" aria-hidden="true" />
                                            {task.title}
                                        </p>
                                        <p className="mt-0.5 text-sm text-tertiary">{task.detail}</p>
                                        <ul className="mt-2 flex flex-col gap-0.5 text-sm text-secondary">
                                            {task.things.map((thing) => (
                                                <li key={thing} className="flex gap-2">
                                                    <span aria-hidden="true" className="text-quaternary">
                                                        •
                                                    </span>
                                                    {thing}
                                                </li>
                                            ))}
                                            {task.more > 0 && <li className="pl-4 text-tertiary">and {task.more} more</li>}
                                        </ul>

                                        {now.state === "new" && (
                                            <AriaButton
                                                onPress={() => set(task.id, { state: "taken", by: viewer })}
                                                className="mt-3 flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2"
                                            >
                                                I’ll do this
                                            </AriaButton>
                                        )}
                                        {now.state === "taken" && (
                                            <div className="mt-3 flex flex-col gap-2">
                                                <div className="flex items-center gap-2 text-sm font-medium text-secondary">
                                                    <Avatar size="xs" initials={initialsOf(now.by ?? "")} alt="" />
                                                    <p>
                                                        {mine ? "You have this one." : `${first(now.by)} is doing this.`}{" "}
                                                        <span className="font-normal text-tertiary">Nobody else needs to.</span>
                                                    </p>
                                                </div>
                                                {mine ? (
                                                    <div className="flex flex-wrap gap-2">
                                                        <AriaButton
                                                            onPress={() => set(task.id, { state: "done", by: viewer })}
                                                            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand-400 px-4 text-md font-semibold text-ink outline-focus-ring transition duration-100 ease-linear hover:bg-brand-300 focus-visible:outline-2"
                                                        >
                                                            Open it in the app
                                                        </AriaButton>
                                                        <AriaButton
                                                            onPress={() => set(task.id, { state: "new" })}
                                                            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-3 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                                                        >
                                                            I can’t after all
                                                        </AriaButton>
                                                    </div>
                                                ) : (
                                                    <p className="text-xs text-tertiary">If {first(now.by)} gives it back, the button returns for everybody.</p>
                                                )}
                                            </div>
                                        )}
                                        {now.state === "done" && (
                                            <p className="mt-3 flex items-start gap-2 text-sm font-medium text-success-primary">
                                                <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                                                <span>
                                                    Done by {mine ? "you" : first(now.by)}: {task.result}.
                                                    <span className="block font-normal text-tertiary">
                                                        The person who orders can see the answers in the app.
                                                    </span>
                                                </span>
                                            </p>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </article>

                <div className="mt-auto flex flex-col gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm text-secondary">
                    <p className="font-semibold text-primary">What this would take</p>
                    <p>
                        The app would post the message when a check is finished, and change it when a task is taken or done. Tapping “Open it in the app” would
                        land on the job, already signed in.
                    </p>
                    <p className="text-tertiary">
                        Not built: the salon’s Slack would have to let the app post, and each person’s Slack name would have to be matched to their number on
                        the list. In this picture, the second button only marks the task done.
                    </p>
                </div>
            </main>
        </div>
    );
};
