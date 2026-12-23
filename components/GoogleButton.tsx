"use client";

import { useEffect, useRef } from "react";
import { GoogleIcon } from "@/components/AuthShell";
import { loginWithGoogle } from "@/lib/api";
import type { User } from "@/lib/types";

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: "outline" | "filled_blue" | "filled_black";
      size?: "large" | "medium" | "small";
      text?: "signin_with" | "signup_with" | "continue_with" | "signin";
      width?: number;
      shape?: "rectangular" | "pill" | "circle" | "square";
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

interface GoogleButtonProps {
  role?: "PLAYER" | "OWNER";
  onSuccess: (user: User) => void;
  onError: (message: string) => void;
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export default function GoogleButton({
  role = "PLAYER",
  onSuccess,
  onError,
}: GoogleButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const roleRef = useRef(role);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    roleRef.current = role;
    onSuccessRef.current = onSuccess;
    onErrorRef.current = onError;
  }, [role, onSuccess, onError]);

  useEffect(() => {
    if (!CLIENT_ID) return;

    function initButton() {
      const idApi = window.google?.accounts?.id;
      const el = containerRef.current;
      if (!idApi || !el) return;

      idApi.initialize({
        client_id: CLIENT_ID,
        callback: async (response) => {
          if (!response.credential) {
            onErrorRef.current("Google did not return a credential.");
            return;
          }
          try {
            const user = await loginWithGoogle(
              response.credential,
              roleRef.current
            );
            onSuccessRef.current(user);
          } catch (err) {
            onErrorRef.current(
              err instanceof Error
                ? err.message
                : "Google login failed. Please try again."
            );
          }
        },
      });

      el.innerHTML = "";
      idApi.renderButton(el, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: el.clientWidth || 320,
      });
    }

    if (window.google?.accounts?.id) {
      initButton();
      return;
    }

    const scriptId = "google-gsi-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", initButton);
    return () => {
      script?.removeEventListener("load", initButton);
    };
  }, []);

  if (!CLIENT_ID) {
    return (
      <button
        type="button"
        onClick={() =>
          onError("Google login is not configured (missing NEXT_PUBLIC_GOOGLE_CLIENT_ID).")
        }
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-border-strong bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
      >
        <GoogleIcon />
        Continue with Google
      </button>
    );
  }

  return <div ref={containerRef} className="flex min-h-[44px] w-full justify-center" />;
}
