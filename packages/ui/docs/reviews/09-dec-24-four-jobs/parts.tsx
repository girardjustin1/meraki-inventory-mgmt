"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Menu01, XClose } from "@untitledui/icons";
import { Button as AriaButton, Dialog as AriaDialog, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { BarcodeScanner } from "@/components/meraki/barcode-scanner";
import { DEMO_CODES, describeCode } from "@/components/meraki/scan-lookup";
import type { LocationId, User } from "@/data/types";
import { cx } from "@/utils/cx";
import { initialsOf } from "../08-dec-23-count-by-room/app-menu";

/** Pieces the four job screens share. An exploration for the Dec 24 review, not components of the app. */

export const card = "overflow-hidden rounded-2xl border border-secondary bg-primary";
export const primaryButton =
    "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-400 px-4 text-md font-semibold text-ink outline-focus-ring transition duration-100 ease-linear hover:bg-brand-300 focus-visible:outline-2";
export const quietButton =
    "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-md font-semibold text-secondary ring-1 ring-primary outline-focus-ring transition duration-100 ease-linear ring-inset hover:bg-primary_hover focus-visible:outline-2";

/** The bar at the top of every job: the menu on the left, what this page is, the person on the right. */
export const TopBar = ({ title, sub, user, onMenu }: { title: string; sub?: string; user?: User; onMenu?: () => void }) => (
    <header className="flex items-center gap-1 border-b border-secondary bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-3 pb-2 pl-1.5">
        {onMenu ? (
            <AriaButton
                aria-label="Open the menu"
                onPress={onMenu}
                className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-lg text-fg-secondary outline-focus-ring transition duration-100 ease-linear hover:bg-secondary_hover focus-visible:outline-2"
            >
                <Menu01 className="size-6" aria-hidden="true" />
            </AriaButton>
        ) : (
            <span className="w-2.5 shrink-0" />
        )}
        <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold">{title}</h1>
            {sub && <p className="truncate text-sm text-tertiary">{sub}</p>}
        </div>
        {user &&
            (onMenu ? (
                <AriaButton
                    aria-label={`Signed in as ${user.name}. Open the menu`}
                    onPress={onMenu}
                    className="shrink-0 cursor-pointer rounded-full outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    <Avatar size="md" initials={initialsOf(user.name)} alt="" />
                </AriaButton>
            ) : (
                <Avatar size="md" initials={initialsOf(user.name)} alt={user.name} />
            ))}
    </header>
);

/**
 * The scanner as its own screen. It reads a code and hands it to the page; what the page shows
 * for that code goes underneath. Sample codes stand in for the camera unless the person asks for it.
 */
export const ScanSheet = ({
    isOpen,
    onClose,
    location,
    onCode,
    paused,
    codes = DEMO_CODES,
    hint,
    children,
}: {
    isOpen: boolean;
    onClose: () => void;
    location: LocationId;
    onCode: (code: string) => void;
    paused?: boolean;
    /** The sample codes offered while the camera is off. */
    codes?: string[];
    hint: string;
    children: ReactNode;
}) => {
    const [camera, setCamera] = useState(false);
    return (
        <AriaModalOverlay
            isOpen={isOpen}
            onOpenChange={(open) => !open && onClose()}
            isDismissable
            className="fixed inset-0 z-50 flex justify-center bg-overlay/70"
        >
            <AriaModal className="flex size-full max-w-md flex-col bg-secondary font-body text-primary">
                <AriaDialog aria-label="Scan" className="flex min-h-0 flex-1 flex-col overflow-y-auto outline-hidden">
                    <header className="flex items-center justify-between gap-3 bg-primary pt-[calc(0.5rem+var(--safe-top))] pr-2 pb-2 pl-4">
                        <h2 className="text-lg font-semibold">Scan</h2>
                        <AriaButton
                            aria-label="Close the scanner"
                            onPress={onClose}
                            className="flex size-11 cursor-pointer items-center justify-center rounded-lg text-fg-quaternary outline-focus-ring hover:text-fg-secondary focus-visible:outline-2"
                        >
                            <XClose className="size-6" aria-hidden="true" />
                        </AriaButton>
                    </header>
                    <BarcodeScanner
                        onDetect={onCode}
                        paused={paused}
                        simulate={camera ? undefined : { codes, label: (code) => describeCode(code, location) }}
                        hint={hint}
                        className="shrink-0"
                    />
                    <div className="flex flex-col gap-3 p-4 pb-[calc(1rem+var(--safe-bottom))]" aria-live="polite">
                        {children}
                        <AriaButton
                            onPress={() => setCamera(!camera)}
                            className="min-h-11 cursor-pointer self-start rounded-lg px-1 text-sm font-semibold text-brand-secondary outline-focus-ring focus-visible:outline-2"
                        >
                            {camera ? "Use sample codes instead of the camera" : "Use this device’s camera"}
                        </AriaButton>
                    </div>
                </AriaDialog>
            </AriaModal>
        </AriaModalOverlay>
    );
};

/** A small either-or switch: one choice is always on. */
export const Segmented = <T extends string | number>({
    label,
    value,
    onChange,
    options,
}: {
    /** Shown above the choices, and the group's name for a screen reader. */
    label: string;
    value: T;
    onChange: (value: T) => void;
    options: { id: T; label: string }[];
}) => (
    <div role="group" aria-label={label} className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-secondary">{label}</span>
        <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-tertiary p-1">
            {options.map((o) => (
                <AriaButton
                    key={o.id}
                    onPress={() => onChange(o.id)}
                    aria-pressed={o.id === value}
                    className={cx(
                        "flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 text-md font-semibold outline-focus-ring transition duration-100 ease-linear focus-visible:outline-2",
                        o.id === value ? "bg-primary text-primary shadow-xs" : "text-tertiary hover:text-secondary",
                    )}
                >
                    {o.label}
                </AriaButton>
            ))}
        </div>
    </div>
);

/** One number with its name: the top of a dashboard. */
export const Stat = ({ value, label, tone }: { value: ReactNode; label: string; tone?: "error" | "warning" | "success" }) => (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-xl bg-primary px-3 py-2.5 ring-1 ring-secondary ring-inset">
        <span className="flex items-center gap-1.5 text-display-xs font-semibold tabular-nums">
            {tone && (
                <span
                    aria-hidden="true"
                    className={cx(
                        "size-2 shrink-0 rounded-full",
                        tone === "error" ? "bg-fg-error-secondary" : tone === "warning" ? "bg-fg-warning-secondary" : "bg-fg-success-secondary",
                    )}
                />
            )}
            {value}
        </span>
        <span className="text-xs font-medium text-tertiary">{label}</span>
    </div>
);

/**
 * A handful of bars with the number written on each: one series, one color, a shared baseline.
 * The numbers are on the bars because a phone has no hover; the same numbers are the text a screen reader gets.
 */
export const MiniBars = ({ data, label, height = 56 }: { data: { label: string; value: number; now?: boolean }[]; label: string; height?: number }) => {
    const max = Math.max(1, ...data.map((d) => d.value));
    return (
        <figure aria-label={`${label}: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`} className="flex flex-col gap-1">
            <div aria-hidden="true" className="flex items-end gap-1.5 border-b border-secondary" style={{ height: height + 18 }}>
                {data.map((d) => (
                    <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5">
                        <span className="text-xs font-medium text-secondary tabular-nums">{d.value}</span>
                        <span
                            className={cx("w-full max-w-7 rounded-t-sm", d.now ? "bg-brand-solid" : "bg-brand-300")}
                            style={{ height: Math.max(d.value > 0 ? 3 : 1, Math.round((d.value / max) * height)) }}
                        />
                    </div>
                ))}
            </div>
            <div aria-hidden="true" className="flex gap-1.5">
                {data.map((d) => (
                    <span key={d.label} className={cx("min-w-0 flex-1 truncate text-center text-xs", d.now ? "font-semibold text-secondary" : "text-tertiary")}>
                        {d.label}
                    </span>
                ))}
            </div>
        </figure>
    );
};

/** A horizontal share bar: how much of the whole one group is. */
export const ShareBar = ({ share, label }: { share: number; label: string }) => (
    <span role="img" aria-label={label} className="block h-2 w-full overflow-hidden rounded-full bg-tertiary">
        <span className="block h-full rounded-full bg-brand-solid" style={{ width: `${Math.max(2, Math.round(share * 100))}%` }} />
    </span>
);
