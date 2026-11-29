import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { LoginInput, RegisterInput, UpdateUserInput, User } from "../types/auth";
import * as authService from "../services/authService";

/*
 * AuthContext — shared by the whole team.
 *
 *   const { user } = useAuth();   // User | null
 *
 * Other members: store your own data under a key that includes user.id,
 * e.g. `folio_profile_${user.id}`.
 */

interface AuthContextValue {
  user: User | null;
  /** true until the saved session has been checked (avoid redirect flicker). */
  loading: boolean;
  register: (input: RegisterInput) => Promise<void>;
  login: (input: LoginInput) => Promise<void>;
  logout: () => void;
  updateUser: (changes: UpdateUserInput) => Promise<void>;
  deleteAccount: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the session after a page refresh.
  useEffect(() => {
    setUser(authService.getSessionUser());
    setLoading(false);
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    setUser(await authService.registerUser(input));
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    setUser(await authService.loginUser(input));
  }, []);

  const logout = useCallback(() => {
    authService.logoutUser();
    setUser(null);
  }, []);

  const updateUser = useCallback(
    async (changes: UpdateUserInput) => {
      if (!user) throw new authService.AuthError("You need to log in first.");
      setUser(await authService.updateUserRecord(user.id, changes));
    },
    [user]
  );

  const deleteAccount = useCallback(() => {
    if (!user) return;
    authService.deleteUserRecord(user.id);
    setUser(null);
  }, [user]);

  const value = useMemo(
    () => ({ user, loading, register, login, logout, updateUser, deleteAccount }),
    [user, loading, register, login, logout, updateUser, deleteAccount]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>.");
  return ctx;
}
