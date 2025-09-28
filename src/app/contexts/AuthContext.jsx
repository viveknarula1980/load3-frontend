'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { useRouter } from 'next/navigation';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [navigateAfterLogin, setNavigateAfterLogin] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Check for stored auth data on mount
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        setCurrentUser(user);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }

    // Listen for Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
    // User signed in via Firebase, verify with backend
        try {
          const idToken = await firebaseUser.getIdToken();
          const response = await fetch('https://loadd0-backend-1.onrender.com/api/auth/login', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ idToken }),
          });

          const data = await response.json();

          if (response.ok) {
            // Store token and user data
            localStorage.setItem('token', data.customToken);
            localStorage.setItem('user', JSON.stringify(data.user));
            setCurrentUser(data.user);
            setNavigateAfterLogin(true);
          } else {
            console.error('Backend verification failed:', data.error);
          }
        } catch (error) {
          console.error('Error verifying Firebase user:', error);
        }
      }
    });

    setLoading(false);

    return unsubscribe; // Cleanup listener on unmount
  }, []);

  // Navigate after login
  useEffect(() => {
    if (navigateAfterLogin && currentUser && typeof window !== 'undefined' && window.location.pathname === '/') {
      if (currentUser.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/app/Home');
      }
      setNavigateAfterLogin(false); // Reset after navigation
    }
  }, [currentUser, navigateAfterLogin, router]);

  const login = async (email, password) => {
    try {
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Get idToken and verify with backend
      const idToken = await firebaseUser.getIdToken();
      const response = await fetch('https://loadd0-backend-1.onrender.com/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Backend verification failed');
      }

      // Store token and user data
      localStorage.setItem('token', data.customToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      setCurrentUser(data.user);
      setNavigateAfterLogin(true);

      return data.user;
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  };

  const handleGoogleSignIn = async () => {
    const { signInWithRedirect, GoogleAuthProvider } = await import('firebase/auth');
    const provider = new GoogleAuthProvider();
    await signInWithRedirect(auth, provider);
    // The onAuthStateChanged will handle the rest after redirect
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
  };

  const value = {
    currentUser,
    login,
    logout,
    handleGoogleSignIn,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
