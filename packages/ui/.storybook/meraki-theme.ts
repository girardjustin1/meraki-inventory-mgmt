import { create } from "storybook/theming/create";

/**
 * Storybook's own chrome (sidebar, toolbar, docs pages) in Meraki's brand.
 * Values mirror styles/theme.css; the theme cannot read CSS variables, so update both places
 * if the palette changes.
 */
const ink = "#17262e";
const deep = "#245b59"; // brand-700: links, selection, focus
const slate = "#536970";
const control = "#6e8c92";
const line = "#d0e0e4";
const mist = "#f1f7f8";
const white = "#ffffff";

export const merakiTheme = create({
    base: "light",

    brandTitle: "Meraki Inventory",
    brandUrl: "./?path=/docs/start-here-overview--docs",
    brandImage: "./brand/meraki-wordmark-teal.svg",
    brandTarget: "_self",

    fontBase: "Figtree, 'Avenir Next', 'Segoe UI', system-ui, sans-serif",
    fontCode: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",

    // Deep teal carries selection and links. Aqua is a fill, never text.
    colorPrimary: deep,
    colorSecondary: deep,

    appBg: mist,
    appContentBg: white,
    appPreviewBg: white,
    appBorderColor: line,
    appBorderRadius: 16,

    textColor: ink,
    textInverseColor: white,
    textMutedColor: slate,

    barBg: white,
    barTextColor: slate,
    barHoverColor: deep,
    barSelectedColor: deep,

    buttonBg: white,
    buttonBorder: control,
    booleanBg: mist,
    booleanSelectedBg: white,

    inputBg: white,
    inputBorder: control,
    inputTextColor: ink,
    inputBorderRadius: 8,
});
