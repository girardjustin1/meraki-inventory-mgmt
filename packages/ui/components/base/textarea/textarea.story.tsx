import type { FC } from "react";
import * as TextAreas from "@/components/base/textarea/textarea.demo";

export default {
    title: "Components/Untitled UI/Base/Inputs/Textarea",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "base-components-inputs-textarea",
    decorators: [
        (Story: FC) => (
            <div className="flex min-h-screen w-full bg-primary p-4">
                <Story />
            </div>
        ),
    ],
};

export const Textarea = () => <TextAreas.Textarea />;
