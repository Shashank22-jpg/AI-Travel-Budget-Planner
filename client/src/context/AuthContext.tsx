import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface RegisteredUser extends User {
  password?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  signup: (name: string, email: string, password?: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('tb_active_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  });

  const [usersDb, setUsersDb] = useState<RegisteredUser[]>(() => {
    const saved = localStorage.getItem('tb_users_db');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('tb_active_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('tb_active_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('tb_users_db', JSON.stringify(usersDb));
  }, [usersDb]);

  const signup = async (name: string, email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const existing = usersDb.find(u => u.email.toLowerCase() === trimmedEmail);
    if (existing) {
      return { success: false, message: 'An account with this email already exists. Please sign in.' };
    }

    const newUser: RegisteredUser = {
      id: 'usr-' + Date.now(),
      name: name.trim(),
      email: trimmedEmail,
      password: password || '',
      currency: 'INR',
      defaultTravelStyle: 'Standard',
      defaultTravelers: 2,
      notifications: true
    };

    const updatedDb = [...usersDb, newUser];
    setUsersDb(updatedDb);
    
    const { password: _, ...userSession } = newUser;
    setUser(userSession);
    return { success: true };
  };

  const login = async (email: string, password?: string): Promise<{ success: boolean; message?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    const found = usersDb.find(u => u.email.toLowerCase() === trimmedEmail);
    
    if (found) {
      if (password && found.password && found.password !== password) {
        return { success: false, message: 'Incorrect password. Please try again.' };
      }
      const { password: _, ...userSession } = found;
      setUser(userSession);
      return { success: true };
    }

    const derivedName = trimmedEmail.split('@')[0].replace(/[._-]/g, ' ');
    const formattedName = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
    
    const newUser: RegisteredUser = {
      id: 'usr-' + Date.now(),
      name: formattedName || 'Traveler',
      email: trimmedEmail,
      password: password || '',
      currency: 'INR',
      defaultTravelStyle: 'Standard',
      defaultTravelers: 2,
      notifications: true
    };

    setUsersDb(prev => [...prev, newUser]);
    const { password: _, ...userSession } = newUser;
    setUser(userSession);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updated = { ...user, ...updates };
      setUser(updated);
      setUsersDb(prev => prev.map(u => u.id === user.id ? { ...u, ...updates } : u));
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};