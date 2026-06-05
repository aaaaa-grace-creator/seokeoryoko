"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import LoginPromptModal from "@/components/LoginPromptModal";

const LoginPromptContext = createContext<(() => void) | null>(null);

export function useLoginPrompt() {
  const prompt = useContext(LoginPromptContext);
  if (!prompt) {
    throw new Error("useLoginPrompt must be used within LoginPromptProvider");
  }
  return prompt;
}

export function LoginPromptProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const promptLogin = useCallback(() => setOpen(true), []);

  return (
    <LoginPromptContext.Provider value={promptLogin}>
      {children}
      <LoginPromptModal
        open={open}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          router.push("/login");
        }}
      />
    </LoginPromptContext.Provider>
  );
}
