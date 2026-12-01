import type { Meta } from "@storybook/nextjs-vite";
import * as Invite from "@/screens/invite-accept/invite-accept-screen.story";
import * as PinLock from "@/screens/pin-lock/pin-lock-screen.story";
import * as Receive from "@/screens/receive/receive-screen.story";
import * as Scan from "@/screens/scan/scan-screen.story";
import * as SignIn from "@/screens/sign-in/sign-in-screen.story";
import * as Stock from "@/screens/stock/stock-screen.story";
import { ERRORS } from "./cases";
import { show } from "./edge";

/** Something went wrong or was refused, and what the person is told to do next. Each story is an existing one shown again; its sentence is in `cases.ts`. */
const meta: Meta = { title: "Edge cases/Errors & recovery", parameters: { layout: "fullscreen" } };
export default meta;

const { cases } = ERRORS;

export const InviteExpired = { ...show(Invite, "Expired", cases.InviteExpired), name: "Accept invite · an expired link" };
export const InviteRevoked = { ...show(Invite, "Revoked", cases.InviteRevoked), name: "Accept invite · a link an admin switched off" };
export const InviteForAnotherAccount = {
    ...show(Invite, "WrongAccount", cases.InviteForAnotherAccount),
    name: "Accept invite · an invite for another account",
};
export const SignInNotInvited = { ...show(SignIn, "NotInvited", cases.SignInNotInvited), name: "Sign in · an account that was never invited" };
export const PinWrong = { ...show(PinLock, "WrongPin", cases.PinWrong), name: "PIN lock · a wrong PIN" };
export const PinLockedOut = { ...show(PinLock, "Locked", cases.PinLockedOut), name: "PIN lock · locked out after five wrong tries" };
export const ScanUnknownBarcode = { ...show(Scan, "UnknownCode", cases.ScanUnknownBarcode), name: "Scan · an unknown barcode" };
export const ScanCameraRefused = { ...show(Scan, "PermissionDenied", cases.ScanCameraRefused), name: "Scan · the camera refused" };
export const ReceivedQuantityDoesNotMatch = {
    ...show(Receive, "PartialReceipt", cases.ReceivedQuantityDoesNotMatch),
    name: "Receive delivery · quantities that do not match the order",
};
export const StockUndoAfterBulkAction = { ...show(Stock, "UndoAfterBulkAction", cases.StockUndoAfterBulkAction), name: "Stock · Undo after a bulk action" };
