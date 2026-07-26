import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getMyProfile, logoutUser } from '../api/authAPI';
import { getAdminProfile, logoutAdmin } from '../api/adminAPI';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const fetchProfile = useCallback(async () => {
    try {
      const storedToken = localStorage.getItem('token');
      if (!storedToken) {
        setLoading(false);
        return;
      }
      const role = localStorage.getItem('role');
      let res;
      if (role === 'admin') {
        res = await getAdminProfile();
        setUser({ ...res.data.admin, role: 'admin' });
      } else {
        res = await getMyProfile();
        setUser(res.data.user);
      }
      setIsAuthenticated(true);
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('role');
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const login = (userData, authToken, role) => {
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('role', role);
    setToken(authToken);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = async () => {
    try {
      const role = localStorage.getItem('role');
      if (role === 'admin') {
        await logoutAdmin();
      } else {
        await logoutUser();
      }
    } catch {
      // ignore
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider
      value={{ user, setUser, token, loading, isAuthenticated, login, logout, fetchProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
