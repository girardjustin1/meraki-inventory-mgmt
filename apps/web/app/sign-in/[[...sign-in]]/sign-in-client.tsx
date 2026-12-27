"use client";

import { useRouter } from "next/navigation";
import { ROUTES } from "@/components/meraki/app-shell";
import { SignInScreen } from "@/screens/sign-in/sign-in-screen";
import { withBase } from "~/lib/base-path";

export function SignInClient() {
    const router = useRouter();
    // Shown only while sign-in is not connected (see page.tsx), so the way to the scenarios is always offered.
    // The link opens in the top window, which the router does not handle: it needs the full address.
    return <SignInScreen onContinue={() => router.push("/lock")} scenariosHref={withBase(ROUTES.scenarios)} />;
}
