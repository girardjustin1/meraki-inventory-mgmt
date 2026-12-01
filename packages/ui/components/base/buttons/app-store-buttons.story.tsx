import * as Buttons from "@/components/base/buttons/app-store-buttons.demo";

export default {
    title: "Components/Untitled UI/Base/Buttons/Mobile app store buttons",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "base-components-buttons-mobile-app-store-buttons",
};

export const MobileAppStoreButtons = () => (
    <div className="flex min-h-screen w-full flex-col gap-16 bg-primary p-8">
        <Buttons.Md />
        <Buttons.Lg />
    </div>
);
MobileAppStoreButtons.storyName = "Mobile app store buttons";
