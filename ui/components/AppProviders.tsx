"use client";

import { LoginPromptProvider } from "@/lib/login-prompt-context";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return <LoginPromptProvider>{children}</LoginPromptProvider>;
}
