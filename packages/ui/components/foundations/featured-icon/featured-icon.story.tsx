import type { FC } from "react";
import * as Demos from "./featured-icon.demo";

export default {
    title: "Components/Untitled UI/Base/Featured Icons",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "base-components-featured-icons",
    decorators: [
        (Story: FC) => (
            <div className="flex min-h-screen w-full overflow-auto bg-primary p-8">
                <Story />
            </div>
        ),
    ],
};

export const Light = () => <Demos.LightDemo />;

export const Gradient = () => <Demos.GradientDemo />;

export const Dark = () => <Demos.DarkDemo />;

export const Modern = () => <Demos.ModernDemo />;

export const ModernNeue = () => <Demos.ModernNeueDemo />;

export const Outline = () => <Demos.OutlineDemo />;
