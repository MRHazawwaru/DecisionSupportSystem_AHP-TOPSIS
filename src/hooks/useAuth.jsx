import { useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Login Google
  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login Failed", error);
      alert("Gagal Login: " + error.message);
    }
  };

  // Login Email
  const loginWithEmail = async (email, password) => {
    try {
      // Ini fungsi bawaan firebase untuk login email/pass
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      // Kita lempar errornya biar bisa ditangkap & ditampilkan di LoginPage.jsx
      throw error; 
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout Failed", error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return { user, login, loginWithEmail, logout, loading };
};