import type { FC } from "react";
import * as Radio from "@/components/base/radio-buttons/radio-buttons.demo";

export default {
    title: "Components/Untitled UI/Base/Radio buttons",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "base-components-radio-buttons",
    decorators: [
        (Story: FC) => (
            <div className="flex min-h-screen w-full bg-primary p-4">
                <Story />
            </div>
        ),
    ],
};

export const RadioButtons = () => <Radio.RadioButtons />;
RadioButtons.storyName = "Radio buttons";

export const RadioButtonsBase = () => <Radio.RadioButtonsBase />;
RadioButtonsBase.storyName = "Radio buttons base";
