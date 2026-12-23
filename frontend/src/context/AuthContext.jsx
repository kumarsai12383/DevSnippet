import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api, { authExpiredEvent, TOKEN_KEY } from "../api/axios";

const AuthContext = createContext(null);

function withDefaultCredits(user) {
  return { ...user, aiCredits: user.aiCredits ?? 5 };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true) ;

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener(authExpiredEvent, expire);
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
    } else {
      api
        .get("/auth/me")
        .then(({ data }) => setUser(withDefaultCredits(data.user)))
        .catch(() => {
          localStorage.removeItem(TOKEN_KEY);
          setUser(null);
        })
        .finally(() => setLoading(false));
    }
    return () => window.removeEventListener(authExpiredEvent, expire);
  }, []);

  const authenticate = useCallback(async (endpoint, credentials) => {
    const { data } = await api.post(`/auth/${endpoint}`, credentials);
    localStorage.setItem(TOKEN_KEY, data.token);
    const authenticatedUser = withDefaultCredits(data.user);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const updateAiCredits = useCallback((newCount) => {
    setUser((currentUser) =>
      currentUser ? { ...currentUser, aiCredits: newCount } : currentUser,
    );
  }, []);

  const updateUser = useCallback((updates) => {
    setUser((currentUser) =>
      currentUser ? { ...currentUser, ...updates } : currentUser,
    );
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: (credentials) => authenticate("login", credentials),
      register: (credentials) => authenticate("register", credentials),
      updateAiCredits,
      updateUser,
      logout,
    }),
    [user, loading, authenticate, updateAiCredits, updateUser, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
