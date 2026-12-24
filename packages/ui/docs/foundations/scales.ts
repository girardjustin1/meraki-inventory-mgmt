/**
 * The two scales as written in styles/theme.css. The Colors page draws each step from the theme's
 * own variable and falls back to these only for a step no screen uses, which the build leaves out.
 * Change a value in theme.css and change it here.
 */
export const BRAND: Record<number, string> = {
    25: "rgb(244 251 251)",
    50: "rgb(231 247 247)",
    100: "rgb(216 241 241)",
    200: "rgb(184 229 227)",
    300: "rgb(145 215 210)",
    400: "rgb(101 197 195)",
    500: "rgb(63 169 166)",
    600: "rgb(47 133 131)",
    700: "rgb(36 91 89)",
    800: "rgb(29 74 72)",
    900: "rgb(23 58 57)",
    950: "rgb(14 38 37)",
};

export const NEUTRAL: Record<number, string> = {
    25: "rgb(248 251 251)",
    50: "rgb(241 247 248)",
    100: "rgb(231 240 242)",
    200: "rgb(208 224 228)",
    300: "rgb(180 200 205)",
    400: "rgb(143 168 174)",
    500: "rgb(110 140 146)",
    600: "rgb(83 105 112)",
    700: "rgb(60 80 88)",
    800: "rgb(41 60 68)",
    900: "rgb(23 38 46)",
    950: "rgb(14 24 29)",
};
