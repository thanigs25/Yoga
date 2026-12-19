import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getCurrentAdminRequest, loginAdminRequest } from "../api/authApi";
import { getStoredToken, setStoredToken } from "../api/axiosClient";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const logout = useCallback(() => {
    setStoredToken(null);
    setAdmin(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      const token = getStoredToken();
      if (!token) {
        if (isMounted) setIsInitializing(false);
        return;
      }

      try {
        const result = await getCurrentAdminRequest();
        if (isMounted && result?.admin) {
          setAdmin(result.admin);
        } else if (isMounted) {
          logout();
        }
      } catch {
        if (isMounted) logout();
      } finally {
        if (isMounted) setIsInitializing(false);
      }
    };

    verifySession();

    const handleUnauthorized = () => logout();
    window.addEventListener("vyc:unauthorized", handleUnauthorized);

    return () => {
      isMounted = false;
      window.removeEventListener("vyc:unauthorized", handleUnauthorized);
    };
  }, [logout]);

  const login = useCallback(async (credentials) => {
    const result = await loginAdminRequest(credentials);
    setStoredToken(result.token);
    setAdmin(result.admin);
    return result.admin;
  }, []);

  const value = useMemo(
    () => ({
      admin,
      isAuthenticated: Boolean(admin),
      isInitializing,
      login,
      logout,
    }),
    [admin, isInitializing, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
};
