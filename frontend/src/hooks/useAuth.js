import { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import api from '../utils/api';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      const authToken = Cookies.get('authToken');
      
      if (authToken) {
        try {
          setToken(authToken);
          const response = await api.get('/auth/verify');
          
          if (response.data.success) {
            setUser(response.data.user);
            setIsAuthenticated(true);
          } else {
            // Token is invalid
            Cookies.remove('authToken');
            Cookies.remove('refreshToken');
            setIsAuthenticated(false);
            setUser(null);
          }
        } catch (error) {
          console.error('Auth verification failed:', error);
          Cookies.remove('authToken');
          Cookies.remove('refreshToken');
          setIsAuthenticated(false);
          setUser(null);
        }
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
      
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Sign up function
  const signup = async (username, email, password, confirmPassword) => {
    try {
      const response = await api.post('/auth/signup', {
        username,
        email,
        password,
        confirmPassword,
      });

      if (response.data.success) {
        // Store tokens
        Cookies.set('authToken', response.data.token, { expires: 7 });
        Cookies.set('refreshToken', response.data.refreshToken, { expires: 30 });
        
        // Update state
        setUser(response.data.user);
        setToken(response.data.token);
        setIsAuthenticated(true);
        
        toast.success('✅ Account created successfully! Welcome to SoulCity RP!');
        return response.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Signup failed. Please try again.';
      toast.error(`❌ ${errorMessage}`);
      throw error;
    }
  };

  // Login function
  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      if (response.data.success) {
        // Store tokens
        Cookies.set('authToken', response.data.token, { expires: 7 });
        Cookies.set('refreshToken', response.data.refreshToken, { expires: 30 });
        
        // Update state
        setUser(response.data.user);
        setToken(response.data.token);
        setIsAuthenticated(true);
        
        toast.success('✅ Login successful! Welcome back to SoulCity!');
        return response.data;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(`❌ ${errorMessage}`);
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await api.post('/auth/logout');
      
      // Remove tokens
      Cookies.remove('authToken');
      Cookies.remove('refreshToken');
      
      // Update state
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      
      toast.success('✅ Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Still logout even if API fails
      Cookies.remove('authToken');
      Cookies.remove('refreshToken');
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
    }
  };

  // Refresh token function
  const refreshToken = async () => {
    try {
      const refreshTokenValue = Cookies.get('refreshToken');
      
      if (!refreshTokenValue) {
        return false;
      }

      const response = await api.post('/auth/refresh-token', {
        refreshToken: refreshTokenValue,
      });

      if (response.data.success) {
        Cookies.set('authToken', response.data.token, { expires: 7 });
        setToken(response.data.token);
        return true;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      logout();
      return false;
    }
  };

  // Update user profile
  const updateProfile = (updatedUser) => {
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        token,
        signup,
        login,
        logout,
        refreshToken,
        updateProfile,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  
  return context;
};