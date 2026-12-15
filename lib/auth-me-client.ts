export interface ClientAuthMeState {
  signedIn: boolean;
  email: string | null;
  displayLabel: string | null;
  hasWorkspace: boolean;
  unreadNotifications: number;
}

const DEFAULT_AUTH_ME: ClientAuthMeState = {
  signedIn: false,
  email: null,
  displayLabel: null,
  hasWorkspace: false,
  unreadNotifications: 0,
};

const AUTH_CHANGE_EVENT = "metallum-auth-change";

let cachedAuthMe: ClientAuthMeState | null = null;
let inFlightPromise: Promise<ClientAuthMeState> | null = null;

export async function fetchClientAuthMe(
  signal?: AbortSignal
): Promise<ClientAuthMeState> {
  if (cachedAuthMe) {
    return cachedAuthMe;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        signal,
      });

      if (!response.ok) {
        return DEFAULT_AUTH_ME;
      }

      const data = (await response.json()) as Partial<ClientAuthMeState>;
      const resolved: ClientAuthMeState = {
        signedIn: Boolean(data.signedIn),
        email: typeof data.email === "string" ? data.email : null,
        displayLabel:
          typeof data.displayLabel === "string" ? data.displayLabel : null,
        hasWorkspace: Boolean(data.hasWorkspace),
        unreadNotifications:
          typeof data.unreadNotifications === "number"
            ? data.unreadNotifications
            : 0,
      };
      cachedAuthMe = resolved;
      return resolved;
    } catch {
      return DEFAULT_AUTH_ME;
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}

export function clearClientAuthMeCache(): void {
  cachedAuthMe = DEFAULT_AUTH_ME;
  inFlightPromise = null;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(AUTH_CHANGE_EVENT));
  }
}

export function subscribeClientAuthChange(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  window.addEventListener(AUTH_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, listener);
  };
}
