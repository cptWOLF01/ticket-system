
import { createContext, useContext, useState } from "react";

// Create shared authentication context.
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

  // Restore the saved user when the app starts.
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Restore the saved JWT token.
  const [token, setToken] = useState(() => {
    return localStorage.getItem("token") || null;
  });

  // Save user and token after successful login.
  const login = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);

    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", jwtToken);
  };

  // Clear saved authentication data during logout.
  const logout = () => {
    setUser(null);
    setToken(null);

    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to access authentication context.
export const useAuth = () => useContext(AuthContext);
