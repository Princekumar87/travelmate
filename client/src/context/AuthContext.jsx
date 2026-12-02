import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('travelmate_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('travelmate_token'));
  const [wishlistIds, setWishlistIds] = useState([]);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('travelmate_token')));

  const fetchProfileAndWishlist = useCallback(async () => {
    if (!localStorage.getItem('travelmate_token')) {
      setLoading(false);
      return;
    }
    try {
      const [profileRes, wishRes] = await Promise.all([
        api.get('/auth/profile'),
        api.get('/wishlist'),
      ]);
      setUser(profileRes.data.user);
      localStorage.setItem('travelmate_user', JSON.stringify(profileRes.data.user));
      setWishlistIds(wishRes.data.wishlist.map((w) => w.destinationId?._id || w.destinationId));
    } catch {
      setUser(null);
      setToken(null);
      localStorage.removeItem('travelmate_token');
      localStorage.removeItem('travelmate_user');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfileAndWishlist();
  }, [fetchProfileAndWishlist]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('travelmate_token', data.token);
    localStorage.setItem('travelmate_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    await fetchProfileAndWishlist();
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('travelmate_token', data.token);
    localStorage.setItem('travelmate_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('travelmate_token');
    localStorage.removeItem('travelmate_user');
    setToken(null);
    setUser(null);
    setWishlistIds([]);
  };

  const toggleWishlist = async (destinationId) => {
    const { data } = await api.post(`/wishlist/${destinationId}`);
    setWishlistIds((prev) =>
      data.wishlisted ? [...new Set([...prev, destinationId])] : prev.filter((id) => id !== destinationId)
    );
    return data.wishlisted;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        wishlistIds,
        toggleWishlist,
        login,
        register,
        logout,
        refreshUser: fetchProfileAndWishlist,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
