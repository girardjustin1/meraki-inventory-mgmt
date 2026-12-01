import { addons } from "storybook/manager-api";
import { merakiTheme } from "./meraki-theme";

addons.setConfig({
    theme: merakiTheme,
    // The vendored Untitled UI library is reference material: its folders start closed.
    sidebar: { collapsedRoots: ["research"] },
});
