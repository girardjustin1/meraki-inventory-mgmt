import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import * as AppShell from "@/components/meraki/app-shell.story";
import * as InviteAccept from "@/screens/invite-accept/invite-accept-screen.story";
import * as PinLock from "@/screens/pin-lock/pin-lock-screen.story";
import * as SignIn from "@/screens/sign-in/sign-in-screen.story";
import { reshow } from "../../components";

/**
 * Publishing changed how the app is built, not what a screen looks like, so no story was added.
 * These are the stories where the logo hot fix shows, and the three screens it left alone.
 */
const meta: Meta = { title: "Reviews/Nov 14 · Live on GitHub Pages/Edits", parameters: { layout: "fullscreen" } };
export default meta;

export const LogoDesktop: StoryObj = { ...reshow(AppShell, "Desktop"), name: "App shell · the logo in the sidebar goes Home" };
export const LogoPhone: StoryObj = { ...reshow(AppShell, "Mobile"), name: "App shell · the logo in the phone header goes Home" };
export const SignInUnchanged: StoryObj = { ...reshow(SignIn, "Desktop"), name: "Sign in · the logo here is not a link" };
export const PinLockUnchanged: StoryObj = { ...reshow(PinLock, "Mobile"), name: "PIN lock · the logo here is not a link" };
export const InviteUnchanged: StoryObj = { ...reshow(InviteAccept, "Desktop"), name: "Accept invite · the logo here is not a link" };
