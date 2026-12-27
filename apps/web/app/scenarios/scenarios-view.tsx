"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Link01, LinkExternal01 } from "@untitledui/icons";
import { withBase, withoutBase } from "~/lib/base-path";
import { useView, writeCookie } from "~/lib/use-view";
import { oneOf, text } from "~/lib/view-params";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { MerakiLogo } from "@/components/foundations/logo/meraki-logo";
import { cx } from "@/utils/cx";
import { VIEWER_COOKIE } from "@/utils/viewer-cookie";
import { IntroLead, IntroNotes } from "./intro";
import { ALL, APPS, STORY } from "./scenarios";
import type { Mark, Stop, Width } from "./scenarios";
import { useTurnOnTapToFill } from "./tap-to-fill";

/**
 * Prototype only: a menu of every person, what they are allowed to do, and the situations to look
 * at as them. On a computer the screen runs beside the menu; on a phone it opens full screen.
 * It is also the front page of the prototype (app/page.tsx). Until a scenario is opened it shows
 * the explanation (intro.tsx).
 * Deep link: /scenarios?s=u-owner.approve&w=phone (the same after "/" on the front page)
 *
 * The address also follows the person inside the screen. Once they tap somewhere that changes the
 * screen's own address (a job in the phone app, a step of the check, a filter in the full app), it
 * is kept here as `at`, so the link in the address bar opens the same place again:
 * /scenarios?s=both-open&at=/scenarios/phone?screen=both-open%26open=check%26step=status
 */

const MARK: Record<Mark, { label: string; color: "gray" | "warning" }> = {
    stop: { label: "Stopped", color: "gray" },
    gap: { label: "Gap", color: "warning" },
};

const isWide = () => window.matchMedia("(min-width: 64rem)").matches;

/** The full app reads who is looking from a cookie. The phone screens carry their own person. */
const lookAs = (stop: Stop) => {
    if (stop.person.viewer) writeCookie(VIEWER_COOKIE, stop.person.viewer);
};

const focus = "outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2";

/** A page's address without the trailing slash the published site adds, so two spellings of one page compare equal. */
const tidy = (address: string) => {
    const [path = "", ...query] = address.split("?");
    return [path.replace(/(.)\/$/, "$1"), ...query].join("?");
};

/** `at` from a link, if it is a page of this app. Anything else (another site, a script) is dropped. */
const inside = (at: string | undefined) => {
    if (!at || !at.startsWith("/") || at.startsWith("//") || at.includes("\\")) return undefined;
    try {
        // Resolved against a stand-in site: a path that stays on it is a path of this app.
        const url = new URL(at, "http://app.invalid");
        return url.origin === "http://app.invalid" ? `${url.pathname}${url.search}` : undefined;
    } catch {
        return undefined;
    }
};

/** The screen itself, in a frame of its own so its phone and computer layouts are the real ones. */
const Preview = ({ stop, width, at, onAt }: { stop: Stop; width: Width; at?: string; onAt: (at: string | undefined) => void }) => {
    const box = useRef<HTMLDivElement>(null);
    const frame = useRef<HTMLIFrameElement>(null);
    const [size, setSize] = useState({ w: 1280, h: 800 });
    // Where the link asked to open, read once: after that the screen leads and this page follows.
    const [first] = useState(at);
    const tell = useRef(onAt);
    useEffect(() => {
        tell.current = onAt;
    });

    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // The person first, then the page: the page reads who is looking as it loads.
    useEffect(() => {
        lookAs(stop);
        if (frame.current) frame.current.src = withBase(inside(first) ?? stop.scenario.href);
    }, [stop, first]);

    // Follow the screen: when its own address is no longer the one the stop opens on, keep it in this page's address.
    useEffect(() => {
        let last: string | undefined;
        const timer = window.setInterval(() => {
            let now: string;
            try {
                const place = frame.current?.contentWindow?.location;
                if (!place || place.origin !== window.location.origin) return;
                now = tidy(`${withoutBase(place.pathname)}${place.search}`);
            } catch {
                // Somewhere this page may not read (another site): leave the address as it is.
                return;
            }
            if (now === last) return;
            last = now;
            tell.current(now === tidy(stop.scenario.href) ? undefined : now);
        }, 400);
        return () => window.clearInterval(timer);
    }, [stop]);

    // The computer layout needs 1280 px. Where there is less, it is drawn at 1280 and scaled down.
    const scale = width === "desktop" ? Math.min(1, size.w / 1280) : 1;
    const style =
        width === "desktop"
            ? { width: size.w / scale, height: size.h / scale, transform: `scale(${scale})` }
            : { width: Math.min(390, size.w), height: Math.min(844, size.h) };

    return (
        <div ref={box} className={cx("min-h-0 flex-1 overflow-hidden", width === "phone" && "flex items-center justify-center")}>
            <iframe
                ref={frame}
                title={`${stop.person.name}: ${stop.scenario.title}`}
                allow="camera"
                style={style}
                className={cx("origin-top-left bg-primary", width === "phone" ? "rounded-3xl shadow-lg ring-1 ring-primary" : "border-t border-secondary")}
            />
        </div>
    );
};

/** One scenario: its name, the buttons that go with it, and the screen. */
const StopView = ({ stop, index, show }: { stop: Stop; index: number; show: (scenario?: string, as?: Width, place?: string) => void }) => {
    const { params } = useView();
    const at = text(params.at, 1600);
    const asked = oneOf(params.w, ["phone", "desktop"]);
    const width = asked ?? stop.person.width;
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
        } catch {
            window.prompt("Copy this link", window.location.href);
        }
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
    };
    // Back from the first scenario is the explanation.
    const step = (by: number) => show(ALL[index + by]?.scenario.id);

    return (
        <>
            <header className="flex items-center justify-between gap-6 px-6 py-4">
                <div className="min-w-0">
                    <h1 className="text-lg font-semibold">
                        {stop.person.name} · {stop.scenario.title}
                    </h1>
                    <p className="text-sm text-tertiary">{stop.scenario.note}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    {stop.app === "full" && (
                        <Button size="sm" color="secondary" onPress={() => show(stop.scenario.id, width === "phone" ? "desktop" : "phone", at)}>
                            {width === "phone" ? "Computer size" : "Phone size"}
                        </Button>
                    )}
                    <Button size="sm" color="secondary" iconLeading={copied ? Check : Link01} onPress={copy}>
                        {copied ? "Copied" : "Copy link"}
                    </Button>
                    <Button
                        size="sm"
                        color="secondary"
                        iconLeading={LinkExternal01}
                        href={inside(at) ?? stop.scenario.href}
                        target="_blank"
                        // The new tab keeps tap-to-fill, which is remembered per tab.
                        rel="opener"
                        aria-label="Open in a new tab"
                    />
                    <Button size="sm" color="secondary" iconLeading={ArrowLeft} onPress={() => step(-1)} aria-label={index === 0 ? "Back to the start" : "Back"} />
                    <Button size="sm" color="primary" iconTrailing={ArrowRight} isDisabled={index === ALL.length - 1} onPress={() => step(1)}>
                        Next
                    </Button>
                </div>
            </header>
            <div className={cx("flex min-h-0 flex-1 flex-col", width === "phone" && "px-6 pb-6")}>
                <Preview key={stop.scenario.id} stop={stop} width={width} at={at} onAt={(place) => show(stop.scenario.id, asked, place)} />
            </div>
        </>
    );
};

export function ScenariosView() {
    const { params } = useView();
    useTurnOnTapToFill();
    const wanted = text(params.s);
    const index = ALL.findIndex((x) => x.scenario.id === wanted);
    // No scenario asked for: the explanation.
    const stop = ALL[index];
    const app = APPS.find((a) => a.id === (stop?.app ?? "phone")) as (typeof APPS)[number];
    // Which person is unfolded. Left alone, it is whoever the open scenario belongs to, or the week in order.
    const [folded, setFolded] = useState<{ on: string; open: string | null }>();
    const on = stop?.scenario.id ?? "";
    const open = folded?.on === on ? folded.open : (stop?.person.id ?? app.people[0]?.id);
    const first = STORY.scenarios[0];

    // The address keeps the page it is on: "/" on the front page, "/scenarios" from the app's own link.
    const show = (scenario?: string, as?: Width, place?: string) => {
        const query = new URLSearchParams({ ...(scenario ? { s: scenario } : {}), ...(scenario && as ? { w: as } : {}), ...(scenario && place ? { at: place } : {}) });
        const target = `${window.location.pathname}${scenario ? `?${query}` : ""}`;
        if (target !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, "", target);
    };

    // A link to a stop far down the menu opens with that row in view.
    const menu = useRef<HTMLElement>(null);
    useEffect(() => {
        menu.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" });
    }, [on]);
    const pick = (event: MouseEvent, next: Stop) => {
        // On a phone, or opened in a new tab, it is an ordinary link to the screen itself.
        if (!isWide() || event.metaKey || event.ctrlKey || event.shiftKey) return lookAs(next);
        event.preventDefault();
        show(next.scenario.id);
    };

    return (
        <div className="flex min-h-dvh flex-col bg-secondary_alt font-body text-primary lg:h-dvh lg:flex-row">
            <nav
                ref={menu}
                aria-label="Scenarios"
                className="flex shrink-0 flex-col bg-primary pt-[var(--safe-top)] lg:w-88 lg:overflow-y-auto lg:border-r lg:border-secondary"
            >
                <div className="flex flex-col gap-4 border-b border-secondary bg-primary p-4 lg:sticky lg:top-0 lg:z-10">
                    <div className="flex items-center justify-between gap-3">
                        <a
                            href="/"
                            aria-label="Meraki Inventory, back to the start"
                            onClick={(event) => {
                                // Already on this page: the explanation is one step back, with nothing to load.
                                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                                event.preventDefault();
                                show();
                            }}
                            className={cx("rounded-md", focus)}
                        >
                            <MerakiLogo className="h-6" />
                        </a>
                        <p className="text-sm font-semibold text-tertiary">Scenarios</p>
                    </div>
                    {/* On a phone the menu is the whole page: what this is comes first, the menu next, the notes after it. */}
                    <div className="border-b border-secondary pb-5 lg:hidden">
                        <IntroLead compact startHref={first?.href ?? "/scenarios/phone"} />
                    </div>
                    <div role="group" aria-label="Which app" className="grid grid-cols-2 gap-1 rounded-xl bg-tertiary p-1">
                        {APPS.map((a) => (
                            <button
                                key={a.id}
                                type="button"
                                aria-pressed={a.id === app.id}
                                onClick={() => show(a.people[0]?.scenarios[0]?.id)}
                                className={cx(
                                    "min-h-10 cursor-pointer rounded-lg px-2 text-sm font-semibold transition duration-100 ease-linear",
                                    focus,
                                    a.id === app.id ? "bg-primary text-primary shadow-xs" : "text-tertiary hover:text-secondary",
                                )}
                            >
                                {a.label}
                            </button>
                        ))}
                    </div>
                    <p className="text-sm text-tertiary">{app.note}</p>
                </div>
                <ul className="lg:pb-[var(--safe-bottom)]">
                    {app.people.map((person) => {
                        const isOpen = person.id === open;
                        return (
                            <li key={person.id} className="border-b border-secondary">
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() => setFolded({ on, open: isOpen ? null : person.id })}
                                    className={cx("flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-primary_hover", focus)}
                                >
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-md font-semibold">{person.name}</span>
                                        <span className="block text-sm text-tertiary">{person.who}</span>
                                    </span>
                                    <span className="text-sm text-tertiary tabular-nums">{person.scenarios.length}</span>
                                    <ChevronDown
                                        className={cx("size-5 text-fg-quaternary transition duration-100 ease-linear", isOpen && "rotate-180")}
                                        aria-hidden="true"
                                    />
                                </button>
                                {isOpen && (
                                    <div className="flex flex-col gap-3 pb-3">
                                        {person.can.length + person.cannot.length > 0 && (
                                            <dl className="flex flex-col gap-1.5 px-4 text-sm">
                                                <div>
                                                    <dt className="inline font-semibold text-secondary">Can: </dt>
                                                    <dd className="inline text-tertiary">{person.can.join(", ") || "nothing yet"}</dd>
                                                </div>
                                                {person.cannot.length > 0 && (
                                                    <div>
                                                        <dt className="inline font-semibold text-secondary">Cannot: </dt>
                                                        <dd className="inline text-tertiary">{person.cannot.join(", ")}</dd>
                                                    </div>
                                                )}
                                            </dl>
                                        )}
                                        <ul className="flex flex-col px-2">
                                            {person.scenarios.map((scenario) => {
                                                const current = scenario.id === on;
                                                const mark = scenario.mark && MARK[scenario.mark];
                                                return (
                                                    <li key={scenario.id}>
                                                        <a
                                                            href={scenario.href}
                                                            aria-current={current ? "true" : undefined}
                                                            onClick={(event) => pick(event, { app: app.id, person, scenario })}
                                                            className={cx(
                                                                "flex min-h-11 items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm font-medium lg:min-h-9 lg:py-1.5",
                                                                focus,
                                                                current ? "lg:bg-brand-secondary lg:text-brand-secondary" : "text-secondary hover:bg-primary_hover",
                                                            )}
                                                        >
                                                            {scenario.title}
                                                            {mark && (
                                                                <Badge size="sm" type="pill-color" color={mark.color}>
                                                                    {mark.label}
                                                                </Badge>
                                                            )}
                                                        </a>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
                <div className="bg-secondary_alt px-4 pt-6 pb-[calc(1.5rem+var(--safe-bottom))] lg:hidden">
                    <IntroNotes compact />
                </div>
            </nav>

            <main className="hidden min-w-0 flex-1 flex-col lg:flex">
                {stop ? (
                    <StopView stop={stop} index={index} show={show} />
                ) : (
                    <div className="min-h-0 flex-1 overflow-y-auto">
                        <div className="mx-auto w-full max-w-2xl px-8 py-12">
                            <div className="flex flex-col gap-8">
                                <IntroLead startHref={first?.href ?? "/scenarios/phone"} onStart={() => show(first?.id)} />
                                <IntroNotes />
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
