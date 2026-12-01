import type { FC } from "react";
import * as Tags from "@/components/base/tags/tags.demo";

export default {
    title: "Components/Untitled UI/Base/Tags",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "base-components-tags",
    decorators: [
        (Story: FC) => (
            <div className="flex min-h-screen w-full overflow-auto bg-primary p-4">
                <Story />
            </div>
        ),
    ],
};

export const Default = () => <Tags.Default />;

export const CloseX = () => <Tags.CloseX />;

export const Count = () => <Tags.Count />;

export const CheckboxDefault = () => <Tags.CheckboxDefault />;
CheckboxDefault.storyName = "Checkbox default";

export const CheckboxCloseX = () => <Tags.CheckboxCloseX />;
CheckboxCloseX.storyName = "Checkbox close X";

export const CheckboxCount = () => <Tags.CheckboxCount />;
CheckboxCount.storyName = "Checkbox count";
