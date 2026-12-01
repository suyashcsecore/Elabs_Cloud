import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useUser, useAuth as useClerkAuth, useClerk } from '@clerk/clerk-react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const { user: clerkUser, isLoaded: isClerkLoaded, isSignedIn } = useUser();
  const { getToken } = useClerkAuth();
  const { signOut } = useClerk();
  const wasClerkSignedIn = useRef(false);

  // Sync Clerk authentication with PostgreSQL backend session
  useEffect(() => {
    async function syncSession() {
      if (!isClerkLoaded) return;

      if (isSignedIn && clerkUser) {
        wasClerkSignedIn.current = true;
        try {
          const email = clerkUser.primaryEmailAddress?.emailAddress || clerkUser.emailAddresses?.[0]?.emailAddress;
          const name = (clerkUser.fullName || `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`).trim();

          const res = await api.post('/api/auth/clerk-sync', {
            clerkId: clerkUser.id,
            email,
            name,
          });

          setUser(res.data?.data?.user || null);
        } catch (err) {
          console.error('Failed to sync Clerk user with backend:', err);
          // If domain rejected or error, clear user state and any stale session cookie
          setUser(null);
          api.post('/api/auth/logout').catch(() => {});
        } finally {
          setLoading(false);
        }
      } else {
        // If user just signed out of Clerk, clear the local backend cookie too
        if (wasClerkSignedIn.current) {
          wasClerkSignedIn.current = false;
          try {
            await api.post('/api/auth/logout');
          } catch (e) {
            // ignore
          }
          setUser(null);
          setLoading(false);
          return;
        }

        // Fallback to checking local session cookie (for Admin/Organizer staff)
        try {
          const res = await api.get('/api/auth/me');
          const meUser = res.data?.data?.user || null;
          if (meUser && meUser.role === 'STUDENT') {
            // Students authenticate via Clerk; if Clerk is signed out, clear stale student cookie
            await api.post('/api/auth/logout').catch(() => {});
            setUser(null);
          } else {
            setUser(meUser);
          }
        } catch (err) {
          setUser(null);
        } finally {
          setLoading(false);
        }
      }
    }

    syncSession();
  }, [isClerkLoaded, isSignedIn, clerkUser]);

  const login = async (credentials) => {
    const res = await api.post('/api/auth/login', credentials);
    const loggedUser = res.data?.data?.user;
    setUser(loggedUser);
    return loggedUser;
  };

  const register = async (userData) => {
    const res = await api.post('/api/auth/register', userData);
    const newUser = res.data?.data?.user;
    setUser(newUser);
    return newUser;
  };

  const logout = async () => {
    try {
      if (isSignedIn) {
        await signOut();
      }
      await api.post('/api/auth/logout');
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: !isClerkLoaded || loading,
        login,
        register,
        logout,
        isAuthenticated: !!user || isSignedIn,
        isStudent: user?.role === 'STUDENT' || !user?.role,
        isOrganizer: user?.role === 'ORGANIZER',
        isAdmin: user?.role === 'ADMIN',
        clerkUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

