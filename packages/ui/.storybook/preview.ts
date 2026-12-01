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
            // Six folders, top to bottom:
            //   Start Here    what this is, the status board, how to review, the plan, the rules
            //   Foundations   brand, colour, type, and the rules the data and the roles follow
            //   Components    Operations (ours, grouped by job) and Untitled UI (the vendored library)
            //   Screens       every screen of the app, grouped the way the app's navigation is
            //   Edge cases    the awkward situations, gathered by kind
            //   Reviews       one folder per round, newest first: its summary and the stories it changed
            //   Research      what the build was based on
            order: [
                "Start Here",
                ["Overview", "Status board", "How to review", "Process & roadmap", "Style guide"],
                "Foundations",
                ["Introduction", "Colors", "Typography", "Logo", "Data & sample rules", "Roles & permissions", "Links & addresses"],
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
                "Reviews",
                [
                    "Dec 1 · Storybook reorganised",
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
                "Research",
                ["Overview", "Product requirements", "UX patterns", "Inventory controls", "Vendors & product data", "Product imagery", "Architecture"],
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
