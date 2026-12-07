import type { FC } from "react";
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    AtSign,
    BarChartSquare02,
    Bell01,
    Check,
    CheckCircle,
    CheckSquare,
    ChevronDown,
    ChevronRight,
    ClipboardCheck,
    Clock,
    Copy01,
    Download01,
    Edit05,
    Flag01,
    Folder,
    HomeLine,
    InfoCircle,
    LineChartUp01,
    Lock01,
    Mail01,
    MarkerPin01,
    Menu01,
    Minus,
    Package,
    Plus,
    Printer,
    QrCode02,
    ReceiptCheck,
    RefreshCcw01,
    SearchLg,
    Send01,
    Settings01,
    ShieldTick,
    ShoppingCart01,
    SwitchHorizontal01,
    Truck01,
    Users01,
    XCircle,
    XClose,
} from "@untitledui/icons";
import { ButtonUtility } from "@/components/base/buttons/button-utility";

type Icon = FC<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;

/** The icon each place in the navigation carries. The same icon means the same place everywhere. */
const NAVIGATION: [name: string, icon: Icon, meaning: string][] = [
    ["HomeLine", HomeLine, "Home"],
    ["Package", Package, "Stock"],
    ["Folder", Folder, "Collections"],
    ["ClipboardCheck", ClipboardCheck, "Counts"],
    ["QrCode02", QrCode02, "Scan"],
    ["ShoppingCart01", ShoppingCart01, "Orders"],
    ["Truck01", Truck01, "Receive"],
    ["CheckSquare", CheckSquare, "Tasks"],
    ["Flag01", Flag01, "Flags"],
    ["ReceiptCheck", ReceiptCheck, "Activity"],
    ["LineChartUp01", LineChartUp01, "Insights"],
    ["BarChartSquare02", BarChartSquare02, "Reports"],
    ["Mail01", Mail01, "Digests"],
    ["Bell01", Bell01, "Notifications"],
    ["Users01", Users01, "Team"],
    ["Settings01", Settings01, "Settings"],
    ["Menu01", Menu01, "More, on a phone"],
    ["SearchLg", SearchLg, "Search"],
];

/** The icons the screens and components import most often, with what each one is used to say. */
const ACTIONS: [name: string, icon: Icon, meaning: string][] = [
    ["CheckCircle", CheckCircle, "Done, received, approved"],
    ["Check", Check, "Selected, picked up"],
    ["XClose", XClose, "Close, clear, remove"],
    ["XCircle", XCircle, "Rejected"],
    ["Plus", Plus, "Add"],
    ["Minus", Minus, "Take one away"],
    ["ArrowLeft", ArrowLeft, "Back to the list"],
    ["ArrowRight", ArrowRight, "Goes to"],
    ["ChevronDown", ChevronDown, "Opens a menu"],
    ["ChevronRight", ChevronRight, "Opens the row"],
    ["MarkerPin01", MarkerPin01, "A salon"],
    ["Lock01", Lock01, "Locked, no access"],
    ["ShieldTick", ShieldTick, "Admin access"],
    ["AlertTriangle", AlertTriangle, "Check this"],
    ["InfoCircle", InfoCircle, "An explanation"],
    ["Clock", Clock, "When"],
    ["Download01", Download01, "Export"],
    ["Printer", Printer, "Print"],
    ["Send01", Send01, "Send"],
    ["Copy01", Copy01, "Copy"],
    ["Edit05", Edit05, "Adjust, edit"],
    ["RefreshCcw01", RefreshCcw01, "Again: retry, recount"],
    ["SwitchHorizontal01", SwitchHorizontal01, "A transfer, or switching"],
    ["AtSign", AtSign, "Mentioned"],
];

const Grid = ({ icons }: { icons: [string, Icon, string][] }) => (
    <ul className="sb-unstyled my-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {icons.map(([name, IconComponent, meaning]) => (
            <li key={name} className="flex flex-col gap-2 rounded-xl bg-primary p-3 ring-1 ring-secondary ring-inset">
                <IconComponent className="size-5 text-fg-secondary" aria-hidden="true" />
                <span className="text-sm font-semibold text-primary">{meaning}</span>
                <span className="truncate font-mono text-xs text-tertiary">{name}</span>
            </li>
        ))}
    </ul>
);

export const NavigationIcons = () => <Grid icons={NAVIGATION} />;
export const ActionIcons = () => <Grid icons={ACTIONS} />;

/** The four sizes in use, drawn with the classes themselves. */
export const IconSizes = () => (
    <div className="sb-unstyled my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
            { className: "size-3.5", name: "size-3.5 · 14 px", use: "Inside a line of 12 px text." },
            { className: "size-4", name: "size-4 · 16 px", use: "Beside 14 px text and inside small buttons. The most used size." },
            { className: "size-5", name: "size-5 · 20 px", use: "Navigation, icon buttons, the start of a row." },
            { className: "size-6", name: "size-6 · 24 px", use: "The tab bar on a phone, and the icon on an empty or blocked screen." },
        ].map((size) => (
            <div key={size.name} className="flex flex-col gap-2 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                <span className="flex h-8 items-center">
                    <Package className={`${size.className} text-fg-secondary`} aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-semibold text-primary">{size.name}</span>
                <span className="text-sm text-tertiary">{size.use}</span>
            </div>
        ))}
    </div>
);

/** An icon on its own always has a name: the tooltip a pointer sees is the label a screen reader reads. */
export const IconAlone = () => (
    <div className="sb-unstyled my-5 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
            <span className="flex h-10 items-center">
                <ButtonUtility icon={SearchLg} color="tertiary" size="sm" tooltip="Search" />
            </span>
            <span className="text-sm font-semibold text-primary">Alone, so it is named</span>
            <span className="text-sm text-tertiary">
                The search button beside the logo. Point at it, or move to it with the Tab key: the tooltip is also its accessible name.
            </span>
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
            <span className="flex h-10 items-center gap-1.5 text-sm font-medium text-warning-primary">
                <AlertTriangle className="size-4" aria-hidden="true" />3 unconfirmed
            </span>
            <span className="text-sm font-semibold text-primary">Beside its words, so it is hidden</span>
            <span className="text-sm text-tertiary">
                The words carry the meaning. The icon is marked decorative, so a screen reader does not read it twice.
            </span>
        </div>
    </div>
);
