import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  registerUser,
  loginUser,
    getCurrentUser,
  updateCurrentUser,
  type AuthUser,
  type LoginData,
  type RegisterData,
} from "../services/auth.service";

// Authentication context type
interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  updateProfile: (name: string) => Promise<AuthUser>;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

// Auth provider
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  // Restore user session when application loads
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = localStorage.getItem("tripsync_token");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await getCurrentUser();

        if (active) {
          setUser(response.user);
        }
      } catch (error) {
        localStorage.removeItem("tripsync_token");

        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  // Login user
  const login = async (data: LoginData) => {
    const response = await loginUser(data);

    localStorage.setItem("tripsync_token", response.token);

    setUser(response.user);
  };

  // Register user
  const register = async (data: RegisterData) => {
    await registerUser(data);

    // Automatically log in after successful registration
    const response = await loginUser({
      email: data.email,
      password: data.password,
    });

    localStorage.setItem("tripsync_token", response.token);

    setUser(response.user);
  };

  // Logout user
  const logout = () => {
    localStorage.removeItem("tripsync_token");

    setUser(null);
  };
  // Update logged-in user's profile
    const updateProfile = async (name: string): Promise<AuthUser> => {
      const updatedUser = await updateCurrentUser({ name });

      setUser(updatedUser);

      return updatedUser;
    };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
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
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};