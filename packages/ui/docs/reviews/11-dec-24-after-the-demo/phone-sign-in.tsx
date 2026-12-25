"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, ChevronDown, Eye, HelpCircle, InfoCircle, MessageTextSquare01, ShoppingCart01, Target04 } from "@untitledui/icons";
import { Button as AriaButton, Input as AriaInput, Label as AriaLabel, TextField as AriaTextField } from "react-aria-components";
import { MerakiLogo } from "@/components/foundations/logo/meraki-logo";
import { cx } from "@/utils/cx";
import { primaryButton, quietButton } from "../09-dec-24-four-jobs/parts";
import { digitsOf, formatPhone, toPhone } from "./people";

/**
 * An exploration for the round after the Dec 24 demo, not a screen of the app.
 *
 * The page a person sees before anything else, with the way in changed. The round before had one
 * button, "Continue with Google". Most of the staff have no work Google account, so the way in is
 * now the thing everybody already has: a mobile number. A person types their number, gets a
 * six-digit code by text, and types the code. There is still nothing to make or remember.
 *
 * Around the two boxes it says the same three things as before, in the same order: what this is,
 * what to do, and why the salon uses it. Everything that can go wrong at the door has its own
 * sentence, written for somebody who does not use many apps.
 *
 * Nothing is connected: no text is sent, and in the "Try it" story any six digits are accepted.
 */

export type DoorState =
    /** The number box, empty. */
    | "default"
    /** The number was accepted and the code box is showing. */
    | "code"
    /** The code that was typed is not the one that was sent. */
    | "wrong-code"
    /** The code was right once, but too long ago. */
    | "expired"
    /** Too many wrong codes in a row. */
    | "locked"
    /** The number is not on the salon's list. No text was sent. */
    | "not-on-list"
    /** On the list, but nobody has chosen a job. */
    | "no-job"
    /** After "Sign out", or on a new phone. */
    | "signed-out";

export interface PhoneSignInProps {
    state?: DoorState;
    /** The number that was typed, for the states that show it. Digits, or already formatted. */
    number?: string;
    /** Start the code box with this in it. */
    code?: string;
    /** Open with "Trouble getting in?" unfolded. */
    helpOpen?: boolean;
    /** Sample numbers offered under the box, for a prototype with nobody to text. */
    sampleNumbers?: { phone: string; label: string }[];
    /**
     * Called with the whole number when "Text me a code" is pressed. Return the state to show next:
     * "code" to ask for the code, or "not-on-list" / "no-job". Left out, every number is taken.
     */
    onNumber?: (phone: string) => DoorState;
    /** Called with the number and the six digits. Return "wrong-code", "expired" or "locked" to stay on the page. Left out, the page only says it is a prototype. */
    onCode?: (phone: string, code: string) => DoorState | void;
}

const STEPS = [
    { title: "Type your mobile number", body: "The one the salon has for you." },
    { title: "A text arrives with a 6-digit code", body: "Usually within a few seconds. Your phone may offer it above the keyboard: tap it." },
    { title: "Type the code, and your phone opens on your job", body: "The first time, it shows you how, one step at a time." },
];

const REASONS = [
    { icon: Target04, title: "Nothing to count", body: "You tap only what is running low. Everything else counts as fine." },
    { icon: Eye, title: "You see only your job", body: "Check, move stock, restock, read the numbers, or order. Nothing else is on your phone." },
    { icon: ShoppingCart01, title: "Low things reach the person who orders", body: "What you flag is in front of them before the next order day." },
];

const HELP = [
    {
        q: "No text arrived",
        a: "Wait half a minute, then tap “Send a new code”. Check that the number on the screen is yours. If it still does not come, ask the owner or your manager to check the number they have for you.",
    },
    {
        q: "It says my number is not on the list",
        a: "The owner or your manager adds people. Show them the number on this screen and they can add it in a minute.",
    },
    { q: "I have a new number", a: "Ask the owner or your manager to change it on the list. Your job and everything you entered stay with you." },
    {
        q: "Do I need a password or an email address?",
        a: "No. Your number and the code are all there is. A new code is sent each time, so there is nothing to remember.",
    },
    { q: "Will I have to do this every day?", a: "No. This phone stays signed in. You only do it again on a new phone, or after you sign out." },
    {
        q: "Do I need to install anything?",
        a: "No. It opens in your phone’s browser. After you sign in, it shows you how to put it on your Home Screen so it opens like an app.",
    },
];

const field =
    "min-h-16 w-full rounded-2xl bg-primary px-4 text-display-xs font-semibold tabular-nums text-primary ring-1 ring-primary outline-hidden ring-inset placeholder:font-normal placeholder:text-placeholder focus:ring-2 focus:ring-brand";

export const PhoneSignIn = ({
    state: firstState = "default",
    number: firstNumber = "",
    code: firstCode = "",
    helpOpen = false,
    sampleNumbers,
    onNumber,
    onCode,
}: PhoneSignInProps) => {
    const [state, setState] = useState<DoorState>(firstState);
    const [number, setNumber] = useState(formatPhone(firstNumber));
    const [code, setCode] = useState(firstCode);
    const [help, setHelp] = useState(helpOpen);
    const [demoNote, setDemoNote] = useState(false);
    // How long until a new code can be asked for. It only counts down once a code has been asked for on this page.
    const [wait, setWait] = useState(0);

    useEffect(() => {
        if (wait <= 0) return;
        const timer = setTimeout(() => setWait(wait - 1), 1000);
        return () => clearTimeout(timer);
    }, [wait]);

    const phone = toPhone(number);
    const asking = state === "code" || state === "wrong-code" || state === "expired" || state === "locked";
    const shown = formatPhone(number);

    const sendCode = () => {
        if (!phone) return;
        const next = onNumber ? onNumber(phone) : "code";
        setCode("");
        setDemoNote(false);
        setState(next);
        if (next === "code") setWait(30);
        window.scrollTo({ top: 0 });
    };
    const checkCode = (value: string) => {
        if (!phone || value.length !== 6 || state === "locked") return;
        const next = onCode?.(phone, value);
        if (next) {
            setCode("");
            setState(next);
        } else if (!onCode) setDemoNote(true);
    };
    const changeNumber = () => {
        setState("default");
        setCode("");
        setDemoNote(false);
    };

    return (
        <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-primary font-body text-primary">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-brand-50 to-transparent" />

            <main className="relative flex flex-1 flex-col gap-7 px-5 pt-[calc(1.25rem+var(--safe-top))] pb-[calc(1.5rem+var(--safe-bottom))]">
                {/* The word on its own: no mark beside it. */}
                <MerakiLogo className="h-8 self-start" />

                {asking ? (
                    <div className="flex flex-col gap-2.5">
                        <AriaButton
                            onPress={changeNumber}
                            className="-ml-1 flex min-h-11 cursor-pointer items-center gap-1.5 self-start rounded-lg px-1 text-md font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                        >
                            <ArrowLeft className="size-5" aria-hidden="true" />
                            Change the number
                        </AriaButton>
                        <h1 className="text-display-sm font-semibold">
                            Check your <em>texts</em>
                        </h1>
                        <p className="text-lg text-secondary">
                            We sent a 6-digit code to <span className="font-semibold whitespace-nowrap text-primary">{shown}</span>. Type it here.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2.5">
                        <p className="text-sm font-semibold text-brand-secondary">Meraki supplies</p>
                        <h1 className="text-display-sm font-semibold">
                            Keep every shelf <em>stocked</em>
                        </h1>
                        <p className="text-lg text-secondary">
                            This is the salon’s supply app. You look at a shelf and tap what is running low. The right person fills it or orders more.
                        </p>
                    </div>
                )}

                {/* The one way in, and whatever went wrong last time. */}
                <div className="flex flex-col gap-3">
                    {state === "not-on-list" && (
                        <div role="alert" className="flex gap-3 rounded-2xl bg-error-primary p-4 ring-1 ring-error_subtle ring-inset">
                            <AlertCircle className="mt-0.5 size-6 shrink-0 text-fg-error-primary" aria-hidden="true" />
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-md font-semibold">This number is not on the salon’s list</h2>
                                <p className="text-md text-secondary">
                                    You typed <span className="block font-semibold whitespace-nowrap text-primary">{shown}</span>
                                </p>
                                <p className="text-md text-secondary">
                                    Check it for a slip of the thumb. If it is right, show this screen to the owner or your manager so they can add it. No text
                                    was sent.
                                </p>
                            </div>
                        </div>
                    )}
                    {state === "no-job" && (
                        <div role="alert" className="border-warning-200 flex gap-3 rounded-2xl border bg-warning-primary p-4">
                            <InfoCircle className="mt-0.5 size-6 shrink-0 text-fg-warning-primary" aria-hidden="true" />
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-md font-semibold">You are on the list, but no job is set yet</h2>
                                <p className="text-md text-secondary">
                                    Ask the owner or your manager to choose your job for <span className="font-semibold whitespace-nowrap">{shown}</span>, then
                                    tap the button again.
                                </p>
                            </div>
                        </div>
                    )}
                    {state === "signed-out" && (
                        <div role="status" className="flex gap-3 rounded-2xl bg-secondary p-4 ring-1 ring-secondary ring-inset">
                            <InfoCircle className="mt-0.5 size-6 shrink-0 text-fg-quaternary" aria-hidden="true" />
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-md font-semibold">You are signed out</h2>
                                <p className="text-md text-secondary">
                                    Sign in again with the same number. Your job, and everything you entered, is still there.
                                </p>
                            </div>
                        </div>
                    )}
                    {(state === "wrong-code" || state === "expired" || state === "locked") && (
                        <div
                            role="alert"
                            className={cx(
                                "flex gap-3 rounded-2xl p-4",
                                state === "locked" ? "bg-error-primary ring-1 ring-error_subtle ring-inset" : "border-warning-200 border bg-warning-primary",
                            )}
                        >
                            <AlertCircle
                                className={cx("mt-0.5 size-6 shrink-0", state === "locked" ? "text-fg-error-primary" : "text-fg-warning-primary")}
                                aria-hidden="true"
                            />
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-md font-semibold">
                                    {state === "wrong-code"
                                        ? "That is not the code we sent"
                                        : state === "expired"
                                          ? "That code is too old"
                                          : "Too many tries. Wait 10 minutes"}
                                </h2>
                                <p className="text-md text-secondary">
                                    {state === "wrong-code"
                                        ? "Look at the newest text from us and type its six digits again. Nothing went wrong."
                                        : state === "expired"
                                          ? "A code works for 10 minutes. Tap “Send a new code” and use the one that arrives."
                                          : "This is to keep other people out of your account. Try again later, or ask the owner or your manager for help."}
                                </p>
                            </div>
                        </div>
                    )}

                    {asking ? (
                        <>
                            <AriaTextField
                                value={code}
                                onChange={(value) => {
                                    const next = digitsOf(value).slice(0, 6);
                                    setCode(next);
                                    setDemoNote(false);
                                    if (next.length === 6) checkCode(next);
                                }}
                                isDisabled={state === "locked"}
                                className="flex flex-col gap-1.5"
                            >
                                <AriaLabel className="text-sm font-medium text-secondary">6-digit code</AriaLabel>
                                <AriaInput
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    placeholder="••••••"
                                    className={cx(field, "text-center tracking-[0.4em] disabled:cursor-not-allowed disabled:opacity-50")}
                                />
                            </AriaTextField>
                            <AriaButton
                                onPress={() => checkCode(code)}
                                isDisabled={code.length !== 6 || state === "locked"}
                                className={cx(primaryButton, "min-h-14 w-full text-lg disabled:cursor-not-allowed disabled:opacity-50")}
                            >
                                Sign in
                            </AriaButton>
                            <AriaButton
                                onPress={() => {
                                    setCode("");
                                    setState("code");
                                    setWait(30);
                                }}
                                isDisabled={wait > 0 || state === "locked"}
                                className={cx(quietButton, "w-full disabled:cursor-not-allowed disabled:opacity-50")}
                            >
                                {wait > 0 ? `Send a new code in ${wait} seconds` : "Send a new code"}
                            </AriaButton>
                            {sampleNumbers && state !== "locked" && (
                                <p className="rounded-xl bg-secondary px-4 py-3 text-center text-sm text-secondary">
                                    Prototype: no text is sent. Any six digits work, like 123456. Only 000000 is wrong.
                                </p>
                            )}
                            <p className="text-center text-sm text-tertiary">The code works for 10 minutes. Never share it with anybody, not even the salon.</p>
                        </>
                    ) : (
                        <>
                            <AriaTextField
                                value={number}
                                onChange={(value) => {
                                    setNumber(formatPhone(value));
                                    if (state === "not-on-list" || state === "no-job") setState("default");
                                }}
                                className="flex flex-col gap-1.5"
                            >
                                <AriaLabel className="text-sm font-medium text-secondary">Your mobile number</AriaLabel>
                                <AriaInput type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(978) 555-0142" className={field} />
                            </AriaTextField>
                            <AriaButton
                                onPress={sendCode}
                                isDisabled={!phone}
                                className={cx(primaryButton, "min-h-14 w-full text-lg disabled:cursor-not-allowed disabled:opacity-50")}
                            >
                                <MessageTextSquare01 className="size-6" aria-hidden="true" />
                                {state === "no-job" ? "Check again" : "Text me a code"}
                            </AriaButton>
                            <p className="text-center text-sm text-tertiary">No password to make or remember.</p>
                            {sampleNumbers && sampleNumbers.length > 0 && (
                                <div className="flex flex-col gap-2 rounded-2xl bg-secondary p-3 ring-1 ring-secondary ring-inset">
                                    <p className="text-xs text-tertiary">
                                        <span className="font-semibold text-secondary">Prototype. </span>
                                        Nobody is texted. Tap a sample number to fill the box, or type any other to see a number that is not on the list.
                                    </p>
                                    <ul className="flex flex-col">
                                        {sampleNumbers.map((s) => (
                                            <li key={s.phone}>
                                                <AriaButton
                                                    onPress={() => {
                                                        setNumber(formatPhone(s.phone));
                                                        setState("default");
                                                    }}
                                                    className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2 text-left text-sm outline-focus-ring hover:bg-primary_hover focus-visible:outline-2"
                                                >
                                                    <span className="min-w-0 truncate text-secondary">{s.label}</span>
                                                    <span className="shrink-0 font-semibold text-brand-secondary tabular-nums">{formatPhone(s.phone)}</span>
                                                </AriaButton>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </>
                    )}

                    {(demoNote || (asking && onCode)) && (
                        <p role="status" className="rounded-lg bg-secondary px-3 py-2 text-center text-xs text-tertiary ring-1 ring-secondary ring-inset">
                            <span className="font-semibold text-secondary">Prototype. </span>
                            {onCode ? "No text was sent. Type any six digits." : "Sign-in is not connected yet, so no text was sent and no code is checked."}
                        </p>
                    )}
                </div>

                {!asking && (
                    <>
                        {/* What to do. */}
                        <section aria-labelledby="door-how" className="flex flex-col gap-3">
                            <h2 id="door-how" className="text-sm font-semibold text-secondary">
                                How to get in
                            </h2>
                            <ol className="flex flex-col gap-3">
                                {STEPS.map((step, i) => (
                                    <li key={step.title} className="flex items-start gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-secondary text-md font-semibold text-brand-secondary tabular-nums"
                                        >
                                            {i + 1}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-md font-semibold">{step.title}</p>
                                            <p className="text-md text-tertiary">{step.body}</p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>

                        {/* Why. */}
                        <section aria-labelledby="door-why" className="flex flex-col gap-3">
                            <h2 id="door-why" className="text-sm font-semibold text-secondary">
                                Why the salon uses it
                            </h2>
                            <ul className="flex flex-col gap-3 rounded-2xl bg-secondary p-4">
                                {REASONS.map((reason) => (
                                    <li key={reason.title} className="flex items-start gap-3">
                                        <reason.icon className="mt-0.5 size-6 shrink-0 text-fg-brand-primary" aria-hidden="true" />
                                        <div className="min-w-0">
                                            <p className="text-md font-semibold">{reason.title}</p>
                                            <p className="text-md text-tertiary">{reason.body}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </>
                )}

                {/* What can go wrong at the door. */}
                <section className="rounded-2xl border border-secondary">
                    <AriaButton
                        onPress={() => setHelp(!help)}
                        aria-expanded={help}
                        className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-4 text-left text-md font-semibold outline-focus-ring focus-visible:outline-2"
                    >
                        <HelpCircle className="size-6 shrink-0 text-fg-quaternary" aria-hidden="true" />
                        <span className="min-w-0 flex-1">Trouble getting in?</span>
                        <ChevronDown
                            className={cx("size-5 shrink-0 text-fg-quaternary transition duration-100 ease-linear", help && "rotate-180")}
                            aria-hidden="true"
                        />
                    </AriaButton>
                    {help && (
                        <dl className="flex flex-col gap-4 border-t border-secondary px-4 py-4">
                            {HELP.map((item) => (
                                <div key={item.q} className="flex flex-col gap-1">
                                    <dt className="text-md font-semibold">{item.q}</dt>
                                    <dd className="text-md text-secondary">{item.a}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </section>

                <footer className="mt-auto text-center text-xs text-quaternary">Meraki Spa · Lynnfield and Newburyport · for staff the salon has added</footer>
            </main>
        </div>
    );
};
