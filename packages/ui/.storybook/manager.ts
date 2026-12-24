import { addons } from "storybook/manager-api";
import { merakiTheme } from "./meraki-theme";
import { redirectedPath } from "./redirects";

// A link to a page that has since moved (see redirects.ts) opens the page's new home.
const url = new URL(window.location.href);
const moved = redirectedPath(url.searchParams.get("path"));
if (moved) {
    url.searchParams.set("path", moved);
    window.location.replace(url.toString().replace(/%2F/g, "/"));
}

addons.setConfig({
    theme: merakiTheme,
    // The research files and the client's working record are kept, not featured: both folders start closed.
    sidebar: { collapsedRoots: ["research", "project-record"] },
});
