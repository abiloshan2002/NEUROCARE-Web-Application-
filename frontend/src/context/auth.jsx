import { createContext, useContext, useState, useEffect } from 'react';
import { getMe } from '../api/neurocare';

// Holds the logged-in user and a `loading` flag so protected routes can wait
// until we know whether a session exists before deciding where to redirect.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, ask the backend if a session cookie is present.
  useEffect(() => {
    getMe()
      .then((data) => {
        setUser(data.user);
        setLoading(false);
      })
      .catch(() => {
        setUser(null);
        setLoading(false);
      });
  }, []);

  // `setUser` is exposed for the login/signup pages so they can update auth
  // state immediately after a successful request.
  const setUserDirectly = (newUser) => setUser(newUser);

  return (
    <AuthContext.Provider value={{ user, setUser: setUserDirectly, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
