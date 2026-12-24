"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ChevronDown, Eye, HelpCircle, InfoCircle, ShoppingCart01, Target04 } from "@untitledui/icons";
import { Button as AriaButton } from "react-aria-components";
import { Button } from "@/components/base/buttons/button";
import { GoogleLogo } from "@/components/base/buttons/social-logos";
import { MerakiLogo } from "@/components/foundations/logo/meraki-logo";
import { cx } from "@/utils/cx";

/**
 * An exploration for the Dec 24 review, not a screen of the app.
 *
 * The page a person sees before anything else. It has one button, because there is one way in:
 * Google. Around the button it says three things, in this order: what this is, what to do, and
 * why the salon uses it. Everything that can go wrong at the door has its own sentence, written
 * for somebody who does not use many apps.
 */

export type SignInState = "default" | "opening" | "not-on-list" | "no-job" | "cancelled" | "signed-out";

export interface SignInPageProps {
    state?: SignInState;
    /** The Google address that was tried, shown when it is not on the list or has no job. */
    attemptedEmail?: string;
    /** Open with "Trouble getting in?" unfolded. */
    helpOpen?: boolean;
    /** Called when the button is pressed. Without it the page only shows that Google is opening, then says nothing was sent. */
    onContinue?: () => void;
}

const STEPS = [
    { title: "Tap “Continue with Google”", body: "It is the only button on this page." },
    { title: "Pick your Google account", body: "Use the one the salon added for you. Google asks for it; this app never sees a password." },
    { title: "Your phone opens on your job", body: "The first time, it shows you how, one step at a time." },
];

const REASONS = [
    { icon: Target04, title: "Nothing to count", body: "You tap only what is running low. Everything else counts as fine." },
    { icon: Eye, title: "You see only your job", body: "Check, restock, read the numbers, or order. Nothing else is on your phone." },
    { icon: ShoppingCart01, title: "Low things reach the person who orders", body: "What you flag is in front of them before the next order day." },
];

const HELP = [
    {
        q: "I have more than one Google account",
        a: "Use the one the salon has on its list. If you are not sure which that is, ask the owner or your manager before you try.",
    },
    { q: "It says I am not on the list", a: "The owner or your manager adds people. Show them the address on this screen and they can add it in a minute." },
    {
        q: "I forgot my Google password, or have no Google account",
        a: "This app cannot change a Google password or make an account. Ask the owner or your manager for help.",
    },
    {
        q: "Do I need to install anything?",
        a: "No. It opens in your phone’s browser. After you sign in, it shows you how to put it on your Home Screen so it opens like an app.",
    },
];

export const SignInPage = ({ state: firstState = "default", attemptedEmail = "sam.personal@example.com", helpOpen = false, onContinue }: SignInPageProps) => {
    const [state, setState] = useState<SignInState>(firstState);
    const [help, setHelp] = useState(helpOpen);
    const [demoNote, setDemoNote] = useState(false);

    // Prototype only: with nothing to sign in to, the page hands back after a moment and says so.
    useEffect(() => {
        if (state !== "opening" || firstState === "opening" || onContinue) return;
        const timer = setTimeout(() => {
            setState("default");
            setDemoNote(true);
        }, 1600);
        return () => clearTimeout(timer);
    }, [state, firstState, onContinue]);

    const opening = state === "opening";
    const buttonLabel = opening
        ? "Opening Google"
        : state === "not-on-list"
          ? "Try a different account"
          : state === "no-job"
            ? "Check again"
            : state === "cancelled"
              ? "Try again"
              : "Continue with Google";

    return (
        <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col bg-primary font-body text-primary">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-brand-50 to-transparent" />

            <main className="relative flex flex-1 flex-col gap-7 px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
                <MerakiLogo className="h-8 self-start" />

                {/* What this is. */}
                <div className="flex flex-col gap-2.5">
                    <p className="text-sm font-semibold text-brand-secondary">Meraki supplies</p>
                    <h1 className="text-display-sm font-semibold">
                        Keep every shelf <em>stocked</em>
                    </h1>
                    <p className="text-lg text-secondary">
                        This is the salon’s supply app. You look at a shelf and tap what is running low. The right person fills it or orders more.
                    </p>
                </div>

                {/* The one way in, and whatever went wrong last time. */}
                <div className="flex flex-col gap-3">
                    {state === "not-on-list" && (
                        <div role="alert" className="flex gap-3 rounded-2xl bg-error-primary p-4 ring-1 ring-error_subtle ring-inset">
                            <AlertCircle className="mt-0.5 size-6 shrink-0 text-fg-error-primary" aria-hidden="true" />
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-md font-semibold">This Google account is not on the salon’s list</h2>
                                <p className="text-md text-secondary">
                                    You signed in as <span className="block font-semibold [overflow-wrap:anywhere]">{attemptedEmail}</span>
                                </p>
                                <p className="text-md text-secondary">
                                    If you have another Google account, try that one. If not, show this screen to the owner or your manager so they can add this
                                    address.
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
                                    Signed in as <span className="font-semibold break-all">{attemptedEmail}</span>. Ask the owner or your manager to choose your
                                    job, then tap the button again.
                                </p>
                            </div>
                        </div>
                    )}
                    {(state === "cancelled" || state === "signed-out") && (
                        <div role="status" className="flex gap-3 rounded-2xl bg-secondary p-4 ring-1 ring-secondary ring-inset">
                            <InfoCircle className="mt-0.5 size-6 shrink-0 text-fg-quaternary" aria-hidden="true" />
                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h2 className="text-md font-semibold">{state === "cancelled" ? "Sign-in was not finished" : "You are signed out"}</h2>
                                <p className="text-md text-secondary">
                                    {state === "cancelled"
                                        ? "The Google page was closed before it was done. Nothing went wrong and nothing was changed. Tap the button to try again."
                                        : "Sign in again with the same Google account. Your job, and everything you entered, is still there."}
                                </p>
                            </div>
                        </div>
                    )}

                    <Button
                        color="secondary"
                        size="xl"
                        className="min-h-14 w-full text-lg"
                        isLoading={opening}
                        showTextWhileLoading
                        iconLeading={<GoogleLogo colorful data-icon className="size-5" aria-hidden="true" />}
                        onClick={() => {
                            setDemoNote(false);
                            setState("opening");
                            onContinue?.();
                        }}
                    >
                        {buttonLabel}
                    </Button>

                    <p className="text-center text-sm text-tertiary">
                        {opening
                            ? "Google will ask which account to use. Pick the one the salon added for you."
                            : "No password to make or remember. Google confirms it is you."}
                    </p>

                    {demoNote && (
                        <p role="status" className="rounded-lg bg-secondary px-3 py-2 text-center text-xs text-tertiary ring-1 ring-secondary ring-inset">
                            <span className="font-semibold text-secondary">Prototype. </span>
                            Sign-in is not connected yet, so nothing was sent to Google.
                        </p>
                    )}
                </div>

                {/* What to do. */}
                <section aria-labelledby="sign-in-how" className="flex flex-col gap-3">
                    <h2 id="sign-in-how" className="text-sm font-semibold text-secondary">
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
                <section aria-labelledby="sign-in-why" className="flex flex-col gap-3">
                    <h2 id="sign-in-why" className="text-sm font-semibold text-secondary">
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
