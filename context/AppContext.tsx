import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback, PropsWithChildren } from 'react';
import type { User, Listing, Notification } from '../types';
import * as api from '../services/api';

interface AppContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<User>;
  register: (name: string, email: string, pass: string) => Promise<{ user: User }>;
  logout: () => void;
  completeLogin: (user: User, token: string) => Promise<void>;
  listings: Listing[];
  fetchListings: () => Promise<void>;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  notifications: Notification[];
  unreadCount: number;
  fetchNotifications: () => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: PropsWithChildren<{}>) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [listings, setListings] = useState<Listing[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    const localUserStr = localStorage.getItem('user');
    if (!localUserStr) return;
    try {
        const localUser = JSON.parse(localUserStr);
        const userNotifications = await api.apiGetNotificationsForUser(localUser.id);
        setNotifications(userNotifications);
        setUnreadCount(userNotifications.filter(n => !n.isRead).length);
    } catch (e) {
        console.error("Failed to fetch notifications", e);
    }
  }, []);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        const token = localStorage.getItem('token');
        if (storedUser && token) {
          const parsedUser = JSON.parse(storedUser);
          if (parsedUser.status === 'active') {
            setUser(parsedUser);
            await fetchNotifications();
          } else {
            // Clear invalid session for unverified user
            localStorage.removeItem('user');
            localStorage.removeItem('token');
          }
        }
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      } finally {
        setIsLoading(false);
      }
    };
    checkUser();
  }, [fetchNotifications]);
  
  const markNotificationRead = async (notificationId: string) => {
    try {
      await api.apiMarkNotificationAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Failed to mark notification as read", error);
    }
  };

  const markAllNotificationsRead = async () => {
    if (!user) return;
    try {
      await api.apiMarkAllNotificationsAsRead(user.id);
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read", error);
    }
  };
  
  const completeLogin = async (user: User, token: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    await fetchNotifications();
  };

  const login = async (email: string, pass: string): Promise<User> => {
    const { token, user } = await api.apiLogin(email, pass);
    await completeLogin(user, token);
    return user;
  };
    
  const register = async (name: string, email: string, pass: string) => {
    const { user } = await api.apiRegister(name, email, pass);
    return { user };
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  const fetchListings = async () => {
    const data = await api.apiGetListings();
    setListings(data);
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    completeLogin,
    listings,
    fetchListings,
    searchTerm,
    setSearchTerm,
    notifications,
    unreadCount,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};