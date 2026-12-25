"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ApiError, setUnauthorizedHandler } from "@/lib/api-client";
import {
  getMe,
  loginUser,
  logoutUser,
  registerUser,
} from "@/lib/api/auth";
import type {
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
  User,
} from "@/types";

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sessionExpired: boolean;
  isSigningOut: boolean;
  authError: string | null;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Track whether we had an active authenticated session so mid-session 401s
  // can be distinguished from anonymous page loads.
  const hadSessionRef = useRef(false);

  const refreshUser = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await getMe(signal);
      hadSessionRef.current = true;
      setUser(response.user);
      setSessionExpired(false);
      setIsSigningOut(false);
      setAuthError(null);
      return response.user;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return null;
      }

      if (error instanceof ApiError && error.isUnauthorized) {
        if (hadSessionRef.current) {
          setSessionExpired(true);
        }
        hadSessionRef.current = false;
        setUser(null);
        setAuthError(null);
        return null;
      }

      setAuthError(
        error instanceof Error
          ? error.message
          : "Unable to verify your session right now."
      );
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function bootstrap() {
      await refreshUser(controller.signal);
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }

    bootstrap();

    return () => {
      controller.abort();
    };
  }, [refreshUser]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (hadSessionRef.current) {
        setSessionExpired(true);
      }
      hadSessionRef.current = false;
      setUser(null);
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    setAuthError(null);
    const response = await loginUser(payload);
    hadSessionRef.current = true;
    setUser(response.user);
    setSessionExpired(false);
    setIsSigningOut(false);
    return response.user;
  }, []);

  /**
   * Backend registration does NOT set an HTTP-only auth cookie, so this
   * intentionally does not authenticate the user. Callers should redirect to
   * `/login` after registration succeeds.
   */
  const register = useCallback(
    async (payload: RegisterPayload): Promise<RegisterResponse> => {
      setAuthError(null);
      return registerUser(payload);
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsSigningOut(true);
    try {
      await logoutUser();
    } catch (error) {
      // Backend protects /api/auth/logout; expired cookies return 401.
      // Clear local session state regardless so the user is cleanly signed out.
      if (!(error instanceof ApiError && error.isUnauthorized)) {
        console.error("Logout request failed:", error);
      }
    } finally {
      hadSessionRef.current = false;
      setUser(null);
      setSessionExpired(false);
      setAuthError(null);
    }
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      sessionExpired,
      isSigningOut,
      authError,
      login,
      register,
      logout,
      refreshUser: () => refreshUser(),
      clearAuthError,
    }),
    [
      user,
      isLoading,
      sessionExpired,
      isSigningOut,
      authError,
      login,
      register,
      logout,
      refreshUser,
      clearAuthError,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
