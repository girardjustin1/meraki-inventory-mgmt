"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Camera01, Check, CheckCircle, Eye, PlusSquare, RefreshCcw01, Scan, Share01, XClose } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { MerakiLogo } from "@/components/foundations/logo/meraki-logo";
import { asset } from "@/utils/asset";
import { cx } from "@/utils/cx";
import type { Job } from "../09-dec-24-four-jobs/jobs";
import { Segmented, card, primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { TUTORIALS, topicsFor } from "./tutorials";
import type { AnyTopic, Picture, Tutorial } from "./tutorials";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * What a person sees the first time they sign in. It is decided by the job the owner or a
 * manager set for them, and by nothing else: one job, one short tutorial; several jobs, one
 * tutorial each, in any order. A step is one picture, one line to remember and a sentence under
 * it. Check and restock end with a pretend go at it where nothing is saved, because doing a thing
 * once is worth more than reading about it. Every tutorial can be left and watched again later.
 */

type Stage = "welcome" | "steps" | "practice" | "done";

export interface FirstDayProps {
    /** The person's first name. */
    name: string;
    /** The jobs set for them, in the order of a week. */
    jobs: Job[];
    /** They are the owner, or the one manager who sets jobs: they also get the "People" tutorial. */
    setsJobs?: boolean;
    /** Open here. Left out: the welcome page. */
    initialStage?: Stage;
    /** Open on this tutorial. Left out: the first one. */
    initialTopic?: AnyTopic;
    /** The lessons to show, in order, when they are not simply the jobs (a later round adds a job that is not one of the four). */
    topics?: AnyTopic[];
    /** Lessons that replace or add to the built-in ones, by topic. */
    tutorials?: Partial<Record<AnyTopic, Tutorial>>;
    /** Open on this step, counted from 0. */
    initialStep?: number;
    /** Tutorials already finished, for the fixed stories. */
    initialFinished?: AnyTopic[];
    /** Open the practice round this far along: 0 before the scan, 1 scanned, 2 answered. */
    initialPractice?: 0 | 1 | 2;
    /** They have been here before and came back from the menu: nothing is new, and "Start" reads "Back to my job". */
    returning?: boolean;
    /** Called when the person is ready to start, whether they finished or skipped. */
    onFinish?: (finished: AnyTopic[]) => void;
}

const ring = "outline-4 outline-offset-2 outline-utility-pink-500";

/** The phone's own question about the camera, drawn, since it is not a screen of the app. */
const CameraAsk = () => (
    <div
        role="img"
        aria-label="Your phone’s question about the camera, with “Allow” ringed."
        className="flex h-full items-center justify-center bg-tertiary p-6"
    >
        <div aria-hidden="true" className="w-full max-w-64 rounded-2xl bg-primary text-center shadow-lg">
            <div className="flex flex-col items-center gap-2 px-4 pt-5 pb-4">
                <Camera01 className="size-7 text-fg-quaternary" />
                <p className="text-md font-semibold">“Meraki supplies” would like to use the camera</p>
                <p className="text-sm text-tertiary">To read the labels on shelves and bottles.</p>
            </div>
            <div className="grid grid-cols-2 border-t border-secondary">
                <span className="border-r border-secondary px-2 py-3 text-md text-tertiary">Don’t Allow</span>
                <span className="px-2 py-3">
                    <span className={cx("inline-block rounded-md px-3 text-md font-semibold text-brand-secondary", ring)}>Allow</span>
                </span>
            </div>
        </div>
    </div>
);

/** A job that only reads. */
const LookOnly = () => (
    <div role="img" aria-label="An eye: this job only looks." className="flex h-full flex-col items-center justify-center gap-3 bg-brand-primary p-6">
        <span aria-hidden="true" className="flex size-20 items-center justify-center rounded-full bg-primary text-fg-brand-primary shadow-xs">
            <Eye className="size-10" />
        </span>
        <span aria-hidden="true" className="rounded-full bg-primary px-3 py-1 text-sm font-semibold text-secondary ring-1 ring-secondary ring-inset">
            Looking only
        </span>
    </div>
);

const StepPicture = ({ picture }: { picture: Picture }) => (
    <div className="aspect-[39/40] w-full overflow-hidden rounded-2xl border border-secondary bg-secondary">
        {picture.kind === "screen" ? (
            // A picture of the app's own screen, taken at phone width with the thing to tap ringed.
            <img src={asset(`/first-day/${picture.file}.jpg`)} alt={picture.alt} className="size-full object-cover object-top" />
        ) : picture.kind === "camera" ? (
            <CameraAsk />
        ) : (
            <LookOnly />
        )}
    </div>
);

/** A pretend go at the job. Nothing is saved, and it says so. */
const Practice = ({ kind, name, initial = 0, onDone }: { kind: "check" | "restock" | "move"; name: string; initial?: 0 | 1 | 2; onDone: () => void }) => {
    const [at, setAt] = useState<0 | 1 | 2>(initial);
    const [answer, setAnswer] = useState(kind === "check" ? "Low" : kind === "move" ? "Moved 1" : "Filled");
    const [from, setFrom] = useState<"spares" | "delivery">("spares");
    const thing = kind === "check" ? "Cuticle Oil" : kind === "move" ? "A pink polish" : "Paper Towels";
    const answers = kind === "check" ? ["Half", "Low", "Out"] : kind === "move" ? ["Moved 1", "Box empty"] : ["Filled", "None to put out"];

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div>
                <h2 className="text-xl font-semibold">Now try it once</h2>
                <p className="mt-1 text-md text-secondary">This is a pretend shelf. Nothing you tap here is saved or seen by anybody.</p>
            </div>

            <div className={cx(card, "flex flex-col gap-4 p-4")}>
                {/* The pretend label. */}
                <div className="flex items-center gap-3 rounded-xl bg-secondary p-3">
                    <span
                        aria-hidden="true"
                        className="h-12 w-16 shrink-0 rounded-md bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_2px,transparent_2px_5px,var(--color-ink)_5px_6px,transparent_6px_10px)]"
                    />
                    <div className="min-w-0">
                        <p className="text-md font-semibold">{thing}</p>
                        <p className="text-sm text-tertiary">
                            {kind === "check"
                                ? "A pretend label on a pretend shelf"
                                : kind === "move"
                                  ? "Pretend: its spare bottles are kept in box PK1"
                                  : `Pretend: flagged as Out by a checker this morning`}
                        </p>
                    </div>
                </div>

                {at === 0 && (
                    <>
                        {kind === "restock" && (
                            <Segmented
                                label="Filling from"
                                value={from}
                                onChange={setFrom}
                                options={[
                                    { id: "spares", label: "Spare stock" },
                                    { id: "delivery", label: "A delivery" },
                                ]}
                            />
                        )}
                        <AriaButton onPress={() => setAt(1)} className={primaryButton}>
                            <Scan className="size-5" aria-hidden="true" />
                            {kind === "check" ? "Scan this label" : kind === "move" ? "Scan the bottle you took out" : "Scan what you filled"}
                        </AriaButton>
                        <p className="text-sm text-tertiary">On a real shelf the camera reads the label by itself. Here, the button stands in for it.</p>
                    </>
                )}

                {at === 1 && (
                    <div role="status" className="flex flex-col gap-3">
                        <p className="text-md font-semibold">
                            Found it: {thing}. {kind === "check" ? "How much is left?" : "What happened?"}
                        </p>
                        <div className={cx("grid gap-2", kind === "check" ? "grid-cols-3" : "grid-cols-2")}>
                            {answers.map((label, i) => (
                                <AriaButton
                                    key={label}
                                    onPress={() => {
                                        setAnswer(label);
                                        setAt(2);
                                    }}
                                    className={kind !== "check" && i === 0 ? primaryButton : quietButton}
                                >
                                    {label}
                                </AriaButton>
                            ))}
                        </div>
                        <p className="text-sm text-tertiary">Any of them is right here. Tap the one you like.</p>
                    </div>
                )}

                {at === 2 && (
                    <div role="status" className="flex flex-col gap-3">
                        <div className="flex items-start gap-3 rounded-xl bg-success-primary p-3">
                            <CheckCircle className="mt-0.5 size-6 shrink-0 text-fg-success-primary" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-md font-semibold">
                                    {kind === "check"
                                        ? `${thing}: flagged as ${answer}`
                                        : kind === "move"
                                          ? answer === "Box empty"
                                              ? `${thing}: box PK1 has none left`
                                              : `${thing}: 1 moved from box PK1 to the wall`
                                          : answer === "Filled"
                                            ? `${thing}: filled from ${from === "spares" ? "spare stock" : "a delivery"}`
                                            : `${thing}: none to put out`}
                                </p>
                                <p className="text-sm text-secondary">{name} · just now · kept by itself, no Save button</p>
                            </div>
                        </div>
                        <p className="text-md text-secondary">
                            {kind === "check"
                                ? "That is the whole job. On a real shelf you do exactly this, and only for what is running low."
                                : kind === "move"
                                  ? "That is the whole job. The box count goes down by itself, and the person who orders sees an empty box."
                                  : "That is the whole job. The person who orders sees your answer."}
                        </p>
                        <AriaButton
                            onPress={() => setAt(0)}
                            className="flex min-h-11 cursor-pointer items-center gap-2 self-start rounded-lg px-1 text-md font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                        >
                            <RefreshCcw01 className="size-5" aria-hidden="true" />
                            Do it again
                        </AriaButton>
                    </div>
                )}
            </div>

            <div className="mt-auto flex flex-col gap-2 pt-2">
                <AriaButton onPress={onDone} className={at === 2 ? primaryButton : quietButton}>
                    {at === 2 ? "I have got it" : "Skip the practice"}
                    <ArrowRight className="size-5" aria-hidden="true" />
                </AriaButton>
            </div>
        </div>
    );
};

/** The heading of each lesson, said the way a person would say it. */
const HEADING: Record<AnyTopic, string> = {
    check: "How to check",
    move: "How to move stock",
    restock: "How to restock",
    insights: "How to read the insights",
    order: "How to order",
    people: "How to set up people",
};

export const FirstDay = ({
    name,
    jobs,
    setsJobs = false,
    initialStage = "welcome",
    initialTopic,
    initialStep = 0,
    initialFinished = [],
    initialPractice,
    returning = false,
    topics: givenTopics,
    tutorials: extra,
    onFinish,
}: FirstDayProps) => {
    const all = { ...TUTORIALS, ...extra } as Record<AnyTopic, Tutorial>;
    const topics: AnyTopic[] = (givenTopics ?? topicsFor(jobs, setsJobs)).filter((t) => all[t]);
    const [stage, setStage] = useState<Stage>(initialStage);
    const [topic, setTopic] = useState<AnyTopic>(initialTopic ?? topics[0] ?? "check");
    const [step, setStep] = useState(initialStep);
    const [finished, setFinished] = useState<AnyTopic[]>(initialFinished);

    const tutorial: Tutorial = all[topic];
    const one = topics.length === 1;
    const left = topics.filter((t) => !finished.includes(t));
    const total = tutorial.steps.length;
    const current = tutorial.steps[Math.min(step, total - 1)];

    const start = (t: AnyTopic) => {
        setTopic(t);
        setStep(0);
        setStage("steps");
        window.scrollTo({ top: 0 });
    };
    const finishTopic = () => {
        const next = finished.includes(topic) ? finished : [...finished, topic];
        setFinished(next);
        // One job, or the last of several: the end. Otherwise back to the list, with this one ticked.
        setStage(topics.every((t) => next.includes(t)) ? "done" : "welcome");
        window.scrollTo({ top: 0 });
    };
    const next = () => {
        if (step < total - 1) setStep(step + 1);
        else if (tutorial.practice) setStage("practice");
        else finishTopic();
        window.scrollTo({ top: 0 });
    };
    const back = () => {
        if (step > 0) setStep(step - 1);
        else setStage("welcome");
        window.scrollTo({ top: 0 });
    };

    const shell = "relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-primary font-body text-primary";
    const pad = "px-5 pt-[calc(1.25rem+var(--safe-top))] pb-[calc(1.25rem+var(--safe-bottom))]";

    if (topics.length === 0)
        return (
            <div className={shell}>
                <main className={cx("flex flex-1 flex-col gap-5", pad)}>
                    <MerakiLogo className="h-8 self-start" />
                    <h1 className="text-display-xs font-semibold">Welcome, {name}</h1>
                    <p className="text-lg text-secondary">
                        You are signed in, but no job has been set for you yet. Ask the owner or your manager to choose one. It will show up here.
                    </p>
                </main>
            </div>
        );

    if (stage === "welcome")
        return (
            <div className={shell}>
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-linear-to-b from-brand-50 to-transparent" />
                <main className={cx("relative flex flex-1 flex-col gap-6", pad)}>
                    <MerakiLogo className="h-8 self-start" />
                    <div className="flex flex-col gap-2">
                        <h1 className="text-display-sm font-semibold">
                            {returning ? "Show me how" : finished.length > 0 ? `Nice work, ${name}` : `Welcome, ${name}`}
                        </h1>
                        <p className="text-lg text-secondary">
                            {one
                                ? returning
                                    ? "Here is your job again, one step at a time."
                                    : "The salon gave you one job. Here is how it works, one step at a time."
                                : finished.length > 0 && left.length > 0
                                  ? `${left.length} more to go. Take them in any order, now or later.`
                                  : returning
                                    ? "Pick the one you want to see again."
                                    : `The salon gave you ${topics.length} things to do. Each has its own short lesson. Take them in any order.`}
                        </p>
                    </div>

                    <ul className="flex flex-col gap-3">
                        {topics.map((t) => {
                            const info = all[t];
                            const isDone = finished.includes(t);
                            return (
                                <li key={t} className={cx(card, "flex flex-col gap-3 p-4")}>
                                    <div className="flex items-start gap-3">
                                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-secondary text-fg-brand-primary">
                                            <info.icon className="size-6" aria-hidden="true" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <h2 className="flex items-center gap-2 text-lg font-semibold">
                                                {info.label}
                                                {isDone && (
                                                    <span className="flex items-center gap-1 rounded-full bg-success-primary px-2 py-0.5 text-xs font-semibold text-success-primary">
                                                        <Check className="size-3.5" aria-hidden="true" />
                                                        Seen
                                                    </span>
                                                )}
                                            </h2>
                                            <p className="text-md text-secondary">{info.means}</p>
                                        </div>
                                    </div>
                                    <AriaButton onPress={() => start(t)} className={isDone || (!one && left[0] !== t) ? quietButton : primaryButton}>
                                        {isDone ? "Show me again" : "Show me how"}
                                        <span className="font-normal opacity-80">· {info.steps.length} steps</span>
                                    </AriaButton>
                                </li>
                            );
                        })}
                    </ul>

                    <div className="mt-auto flex flex-col gap-2">
                        <AriaButton onPress={() => (left.length === 0 ? setStage("done") : onFinish?.(finished))} className={quietButton}>
                            {returning ? "Back to my job" : left.length === 0 ? "Finish" : "Skip for now"}
                        </AriaButton>
                        {!returning && left.length > 0 && (
                            <p className="text-center text-sm text-tertiary">You can watch any of these later: open the menu and tap “Show me how”.</p>
                        )}
                    </div>
                </main>
            </div>
        );

    if (stage === "done")
        return (
            <div className={shell}>
                <main className={cx("flex flex-1 flex-col gap-6", pad)}>
                    <span className="mt-6 flex size-16 items-center justify-center rounded-full bg-success-primary text-fg-success-primary">
                        <CheckCircle className="size-9" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-2">
                        <h1 className="text-display-sm font-semibold">You are ready, {name}</h1>
                        <p className="text-lg text-secondary">
                            {one ? "That is your whole job." : "That is everything."} You cannot break anything: whatever you tap can be changed back.
                        </p>
                    </div>

                    <ul className="flex flex-col gap-3">
                        <li className={cx(card, "flex items-start gap-3 p-4")}>
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-fg-secondary">
                                <PlusSquare className="size-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <h2 className="text-md font-semibold">Put it on your Home Screen</h2>
                                <p className="text-md text-secondary">
                                    So you can find it tomorrow. On an iPhone, in Safari: tap Share{" "}
                                    <Share01 className="inline size-4 align-text-bottom text-fg-quaternary" aria-hidden="true" />, then “Add to Home Screen”.
                                </p>
                            </div>
                        </li>
                        <li className={cx(card, "flex items-start gap-3 p-4")}>
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-fg-secondary">
                                <RefreshCcw01 className="size-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <h2 className="text-md font-semibold">Forgot a step?</h2>
                                <p className="text-md text-secondary">Open the menu at the top left and tap “Show me how”. It is always there.</p>
                            </div>
                        </li>
                    </ul>

                    <div className="mt-auto flex flex-col gap-2">
                        <AriaButton onPress={() => onFinish?.(finished)} className={primaryButton}>
                            {returning ? "Back to my job" : one ? `Start ${all[topics[0] as AnyTopic].label.toLowerCase()}` : "Start"}
                            <ArrowRight className="size-5" aria-hidden="true" />
                        </AriaButton>
                        {!one && (
                            <AriaButton onPress={() => setStage("welcome")} className={quietButton}>
                                See the lessons again
                            </AriaButton>
                        )}
                    </div>
                </main>
            </div>
        );

    // A lesson: its steps, then (for check and restock) a pretend go at it.
    return (
        <div className={shell}>
            <header className="flex items-center gap-2 border-b border-secondary pt-[calc(0.5rem+var(--safe-top))] pr-2 pb-2 pl-5">
                <div className="min-w-0 flex-1">
                    <p className="truncate text-md font-semibold">{HEADING[tutorial.topic]}</p>
                    <p className="text-sm text-tertiary tabular-nums">{stage === "practice" ? "Practice" : `Step ${step + 1} of ${total}`}</p>
                </div>
                <AriaButton
                    aria-label="Leave this lesson"
                    onPress={() => setStage("welcome")}
                    className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                >
                    <XClose className="size-6" aria-hidden="true" />
                </AriaButton>
            </header>
            <div aria-hidden="true" className="flex gap-1 px-5 pt-3">
                {tutorial.steps.map((s, i) => (
                    <span key={s.id} className={cx("h-1.5 flex-1 rounded-full", stage === "practice" || i <= step ? "bg-brand-solid" : "bg-tertiary")} />
                ))}
                {tutorial.practice && <span className={cx("h-1.5 flex-1 rounded-full", stage === "practice" ? "bg-brand-solid" : "bg-tertiary")} />}
            </div>

            <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-[calc(1.25rem+var(--safe-bottom))]">
                {stage === "practice" && tutorial.practice ? (
                    <Practice kind={tutorial.practice} name={name} initial={initialPractice} onDone={finishTopic} />
                ) : (
                    current && (
                        <>
                            <StepPicture picture={current.picture} />
                            <div aria-live="polite" className="flex flex-col gap-2">
                                <h2 className="text-xl font-semibold">{current.title}</h2>
                                <p className="text-lg text-secondary">{current.body}</p>
                                {current.tip && <p className="rounded-xl bg-secondary px-3 py-2.5 text-md text-secondary">{current.tip}</p>}
                            </div>
                            <div className="mt-auto grid grid-cols-[auto_1fr] gap-2 pt-2">
                                <AriaButton onPress={back} className={cx(quietButton, "px-5")}>
                                    <ArrowLeft className="size-5" aria-hidden="true" />
                                    Back
                                </AriaButton>
                                <AriaButton onPress={next} className={primaryButton}>
                                    {step < total - 1 ? "Next" : tutorial.practice ? "Try it once" : "Done"}
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </AriaButton>
                            </div>
                        </>
                    )
                )}
            </main>
        </div>
    );
};
