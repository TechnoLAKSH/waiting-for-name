import { createActor } from "@/backend";
import type { UserAccount } from "@/backend";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

type Role = "admin" | "user";

export interface AuthUserProfile {
  fullName: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  fitnessGoal: string;
  yogaExperience: string;
  dailyPracticeTime: string;
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: Role;
  profile?: AuthUserProfile;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: AuthUserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CAFFEINE_HOST =
  (import.meta.env.VITE_CAFFEINE_HOST as string) || "http://localhost:4943";

function createAuthActor() {
  const noopUpload = async () => new Uint8Array();
  const noopDownload = async () =>
    ({ directURL: "" }) as unknown as import("@/backend").ExternalBlob;
  return createActor(
    (import.meta.env.VITE_BACKEND_CANISTER_ID as string) ||
      "rrkah-fqaaa-aaaaa-aaaaq-cai",
    noopUpload,
    noopDownload,
    {
      agentOptions: {
        host: CAFFEINE_HOST,
      },
    },
  );
}

function accountToAuthUser(account: UserAccount): AuthUser {
  return {
    id: account.id.toText(),
    username: account.username,
    email: account.email,
    role: account.role,
  };
}

const DEMO_USERS: Record<string, { password: string; user: AuthUser }> = {
  admin: {
    password: "admin123",
    user: {
      id: "admin-1",
      username: "admin",
      email: "admin@yogima.com",
      role: "admin",
      profile: {
        fullName: "Admin User",
        age: 30,
        gender: "Other",
        height: 170,
        weight: 65,
        fitnessGoal: "Maintain Fitness",
        yogaExperience: "Advanced",
        dailyPracticeTime: "60+ minutes",
      },
    },
  },
  demo: {
    password: "demo123",
    user: {
      id: "user-1",
      username: "demo",
      email: "demo@yogima.com",
      role: "user",
      profile: {
        fullName: "Demo User",
        age: 28,
        gender: "Female",
        height: 165,
        weight: 58,
        fitnessGoal: "Weight Loss",
        yogaExperience: "Beginner",
        dailyPracticeTime: "15-30 minutes",
      },
    },
  },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const actor = createAuthActor();
        const account = await actor.getCurrentUser();
        if (!cancelled) {
          if (account) {
            setUser(accountToAuthUser(account));
          } else {
            const stored = localStorage.getItem("yogima_user");
            if (stored) {
              try {
                const parsed = JSON.parse(stored) as AuthUser;
                setUser(parsed);
              } catch {
                // ignore malformed stored user
              }
            }
          }
        }
      } catch {
        if (!cancelled) {
          const stored = localStorage.getItem("yogima_user");
          if (stored) {
            try {
              const parsed = JSON.parse(stored) as AuthUser;
              setUser(parsed);
            } catch {
              // ignore malformed stored user
            }
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (username: string, password: string): Promise<boolean> => {
      try {
        const actor = createAuthActor();
        const result = await actor.login({ username, password });
        if (result.__kind__ === "success") {
          const { token, userId, role } = result.success;
          localStorage.setItem("yogima_token", token);
          const authUser: AuthUser = {
            id: userId.toText(),
            username,
            email: "",
            role,
          };
          setUser(authUser);
          return true;
        }
        return false;
      } catch {
        const record = DEMO_USERS[username.toLowerCase()];
        if (record && record.password === password) {
          setUser(record.user);
          localStorage.setItem("yogima_user", JSON.stringify(record.user));
          return true;
        }
        return false;
      }
    },
    [],
  );

  const register = useCallback(
    async (
      username: string,
      email: string,
      password: string,
    ): Promise<boolean> => {
      try {
        const actor = createAuthActor();
        const result = await actor.register({ username, email, password });
        if (result.__kind__ === "success") {
          const { token, userId, role } = result.success;
          localStorage.setItem("yogima_token", token);
          const authUser: AuthUser = {
            id: userId.toText(),
            username,
            email,
            role,
          };
          setUser(authUser);
          return true;
        }
        return false;
      } catch {
        const key = username.toLowerCase();
        if (DEMO_USERS[key]) return false;
        const newUser: AuthUser = {
          id: `user-${Date.now()}`,
          username,
          email,
          role: "user",
        };
        DEMO_USERS[key] = { password, user: newUser };
        setUser(newUser);
        localStorage.setItem("yogima_user", JSON.stringify(newUser));
        return true;
      }
    },
    [],
  );

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("yogima_token");
    localStorage.removeItem("yogima_user");
  }, []);

  const updateProfile = useCallback((profile: AuthUserProfile) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, profile };
      localStorage.setItem("yogima_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAdmin: user?.role === "admin",
        isLoading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
