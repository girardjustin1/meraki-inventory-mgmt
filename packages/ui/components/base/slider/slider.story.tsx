import type { FC } from "react";
import * as Sliders from "@/components/base/slider/slider.demo";

export default {
    title: "Components/Untitled UI/Base/Sliders",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "base-components-sliders",
    decorators: [
        (Story: FC) => (
            <div className="bg-primary p-16">
                <div className="max-w-xs">
                    <Story />
                </div>
            </div>
        ),
    ],
};

export const Default = () => <Sliders.Default />;

export const BottomLabel = () => <Sliders.BottomLabel />;
BottomLabel.storyName = "Bottom label";

export const TopFloating = () => <Sliders.TopFloating />;
TopFloating.storyName = "Top floating";

export const SingleThumb = () => <Sliders.SingleThumb />;
SingleThumb.storyName = "Single thumb";
