import type { FC } from "react";
import * as PinInputs from "@/components/base/input/pin-input.demo";

export default {
    title: "Components/Untitled UI/Base/Inputs",
    // Pinned so links to these stories still open after the Dec 1, 2026 reorganisation.
    id: "base-components-inputs",
    decorators: [
        (Story: FC) => (
            <div className="flex min-h-screen w-full bg-primary p-4">
                <Story />
            </div>
        ),
    ],
};

export const InputOTPSM = () => <PinInputs.InputOTPSM />;
InputOTPSM.storyName = "Input OTP SM";

export const InputOTPMD = () => <PinInputs.InputOTPMD />;
InputOTPMD.storyName = "Input OTP MD";

export const InputOTPLG = () => <PinInputs.InputOTPLG />;
InputOTPLG.storyName = "Input OTP LG";

export const VerificationCodeInputSm = () => <PinInputs.VerificationCodeInputSM />;
VerificationCodeInputSm.storyName = "Verification code input sm";

export const VerificationCodeInputMd = () => <PinInputs.VerificationCodeInputMD />;
VerificationCodeInputMd.storyName = "Verification code input md";

export const VerificationCodeInputLg = () => <PinInputs.VerificationCodeInputLG />;
VerificationCodeInputLg.storyName = "Verification code input lg";
