import { withThemeByClassName } from "@storybook/addon-themes";
import "../styles/globals.css";
import { merakiTheme } from "./meraki-theme";
import Wrapper from "./wrapper";

const customViewports = {
    mobile: { name: "Mobile 390", styles: { width: "390px", height: "844px" } },
    tablet: { name: "Tablet 834", styles: { width: "834px", height: "1112px" } },
    desktop: { name: "Desktop 1440", styles: { width: "1440px", height: "900px" } },
};

export const parameters = {
    layout: "fullscreen",
    docs: { theme: merakiTheme },
    options: {
        storySort: {
            // Top to bottom, the order an outside reader needs:
            //   Start Here      the case in one page, and what is in each folder
            //   Case study      problem, solution, information architecture, user flows, mediums, start to finish
            //   Reviews         the round being worked on now: what was heard, the versions to compare, the open questions
            //   Screens         every screen of the app, grouped the way the app's navigation is
            //   Edge cases      the awkward situations, gathered by kind
            //   Foundations     the design system's rules: color, type, space, shape, icons, access
            //   Components      Operations (ours, grouped by job) and Untitled UI (the vendored library)
            //   Research        what the build was based on (starts closed)
            //   Project record  the working pages written for the client, and one folder per round (starts closed)
            order: [
                "Start Here",
                ["Overview", "What’s inside"],
                "Case study",
                ["Problem", "Solution", "Information architecture", "User flows", "Mediums", "Start to finish"],
                "Reviews",
                [
                    "Dec 24 · Check and move",
                    ["Summary", "The steps · pick, then status", "The row · signs for words", "The phone · one entry for two jobs"],
                    "Dec 24 · After the demo",
                    [
                        "Summary",
                        "The phone · five jobs",
                        "Sign in · by phone number",
                        "People · numbers, salons, jobs",
                        "Move stock · box to wall",
                        "Check · can’t find it",
                        "Order · lists for vendors",
                        "Who did what",
                        "Slack · “I’ll do this” (staged)",
                        "First day · the lessons that changed",
                    ],
                    "Dec 24 · Sign in and first day",
                    ["Summary", "Sign in", "First day · a lesson for each job", "People · who can sign in"],
                    "Dec 24 · Four jobs on a phone",
                    ["Summary", "The phone, job by job", "Restock · scan and confirm", "Insights · room by room"],
                    "Dec 23 · Count by room",
                    [
                        "Summary",
                        "Checker · Room walk",
                        "Checker · Flag what is low",
                        "Manager · Order day",
                        "Checker · Look up",
                        "Run-through · count to order",
                        "Today · the count as built",
                    ],
                ],
                "Screens",
                [
                    "Screen index",
                    "Home",
                    ["Home", "Notifications", "More"],
                    "Inventory",
                    ["Stock list", "Item detail", "Collections", "Collection detail", "Counts", "Count session", "Count review", "Scan"],
                    "Purchasing",
                    ["Orders", "Order detail", "New order", "Send orders", "Receive delivery", "Tasks", "Pickup run"],
                    "Review",
                    ["Review queue", "Flag detail", "Activity log"],
                    "Insights",
                    ["Insights", "Reports", "Digest"],
                    "Admin",
                    ["Team", "Settings"],
                    "Access",
                    ["Sign in", "Accept invite", "PIN lock"],
                ],
                "Edge cases",
                ["Overview", "Empty & first use", "Roles & permissions", "Data gaps", "Limits & extremes", "Safeguards", "Errors & recovery", "On a phone"],
                "Foundations",
                [
                    "Introduction",
                    "Style guide",
                    "Colors",
                    "Typography",
                    "Spacing & layout",
                    "Shape & motion",
                    "Icons",
                    "Logo",
                    "Accessibility",
                    "Data & sample rules",
                    "Roles & permissions",
                    "Links & addresses",
                    "Tech stack",
                ],
                "Components",
                [
                    "Overview",
                    "Operations",
                    [
                        "Shell & navigation",
                        "Lists & tables",
                        "Stock",
                        "Orders & receiving",
                        "Flags & review",
                        "Notes & tasks",
                        "Insights & charts",
                        "Access & team",
                    ],
                    "Untitled UI",
                    ["Base", "Application", "Foundations", "Shared assets"],
                ],
                "Research",
                ["Overview", "Product requirements", "UX patterns", "Inventory controls", "Vendors & product data", "Product imagery", "Architecture"],
                "Project record",
                [
                    "About this record",
                    "Status board",
                    "How to review",
                    "Process & roadmap",
                    "Dec 6 · Case study",
                    ["Summary", "Edits"],
                    "Dec 1 · Storybook reorganized",
                    ["Summary", "Edits"],
                    "Nov 15 · Pagination & navigation",
                    ["Summary", "Edits"],
                    "Nov 14 · Live on GitHub Pages",
                    ["Summary", "Edits"],
                    "Nov 14 · Product imagery",
                    ["Summary", "Edits"],
                    "Nov 14 · One list pattern",
                    ["Summary", "Edits"],
                    "Nov 14 · First pass",
                    ["Summary", "Edits"],
                ],
                "*",
            ],
        },
    },
    controls: {
        matchers: {
            color: /(background|color)$/i,
            date: /Date$/,
        },
    },
    viewport: {
        options: customViewports,
    },
};

export const decorators = [
    withThemeByClassName({
        themes: {
            light: "light-mode",
            dark: "dark-mode",
        },
        defaultTheme: "light",
    }),
    Wrapper,
];
