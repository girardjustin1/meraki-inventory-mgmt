import type { StorybookConfig } from "@storybook/nextjs-vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const config: StorybookConfig = {
    // docs/ holds the pages people read (Start Here, Foundations, Reviews, Research) and the
    // story files that re-show existing stories under Edge cases and Reviews.
    stories: ["../docs/**/*.mdx", "../docs/**/*.story.tsx", "../components/**/*.story.tsx", "../screens/**/*.story.tsx"],
    addons: ["@storybook/addon-themes", "@storybook/addon-docs"],
    framework: "@storybook/nextjs-vite",
    staticDirs: ["../public"],
    // This Storybook is read by reviewers: keep Storybook's own set-up checklist and release notices out of the sidebar.
    features: { sidebarOnboardingChecklist: false },
    core: { disableWhatsNewNotifications: true },
    viteFinal: (viteConfig) => {
        // Research pages show the Markdown files in the repository's docs/ folder, which sits above this package.
        const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
        viteConfig.server = { ...viteConfig.server, fs: { ...viteConfig.server?.fs, allow: [...(viteConfig.server?.fs?.allow ?? []), repoRoot] } };
        return viteConfig;
    },
};

export default config;
