import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ApiError } from "../api/client";
import { authApi } from "../api/auth";
import type { AuthenticatedUser, LoginInput } from "../api/auth";

type AuthContextValue = {
  user: AuthenticatedUser | null;
  loading: boolean;
  sessionChecked: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setUser(await authApi.me());
      setError(null);
    } catch (requestError) {
      setUser(null);
      if (requestError instanceof ApiError && requestError.status === 401) {
        setError(null);
      } else {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not check your sign-in status.",
        );
      }
    } finally {
      setLoading(false);
      setSessionChecked(true);
    }
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const signedInUser = await authApi.login(input);
    setUser(signedInUser);
    setError(null);
    setSessionChecked(true);
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    setUser(null);
    setSessionChecked(true);
  }, []);

  const value = useMemo(
    () => ({ user, loading, sessionChecked, error, refresh, login, logout }),
    [user, loading, sessionChecked, error, refresh, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return value;
}
