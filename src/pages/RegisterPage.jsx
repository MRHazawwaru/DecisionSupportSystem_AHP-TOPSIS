import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';
import { Calculator, UserPlus, AlertCircle } from 'lucide-react';
// Kita butuh fungsi register manual dari Firebase (Nanti kita tambahkan di useAuth atau panggil langsung)
// Untuk sekarang, kita buat UI-nya dulu. 

import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../firebase"; // Pastikan path ini benar ke firebase.js kamu

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    // Validasi Sederhana
    if (password !== confirmPassword) {
      return setError("Password konfirmasi tidak cocok.");
    }
    if (password.length < 6) {
      return setError("Password minimal 6 karakter.");
    }

    setLoading(true);
    try {
      // 1. Buat User di Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Update Nama User (Display Name)
      await updateProfile(user, {
        displayName: name
      });

      console.log("Register Success:", user);
      // 3. Redirect ke Dashboard (Auto Login biasanya)
      navigate('/dashboard'); 

    } catch (err) {
      console.error(err);
      // Terjemahkan error firebase yang umum
      if (err.code === 'auth/email-already-in-use') {
        setError("Email ini sudah terdaftar.");
      } else if (err.code === 'auth/weak-password') {
        setError("Password terlalu lemah.");
      } else {
        setError("Gagal mendaftar: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 transition-colors duration-300 p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden p-8 space-y-6 border border-slate-200 dark:border-slate-700">
        
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 mb-4">
            <UserPlus size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
            Buat Akun Baru
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
            Bergabung dengan Sistem SPK <br/>
            <strong>Luna Boga Narayan</strong>
          </p>
        </div>

        {/* Form Register */}
        <form onSubmit={handleRegister} className="space-y-4">
            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2 border border-red-100">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}
            
            {/* Nama Lengkap */}
            <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Nama Lengkap</label>
                <input 
                    type="text" required
                    value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:ring-2 focus:ring-green-500 outline-none transition text-slate-800 dark:text-white"
                    placeholder="Contoh: Budi Santoso"
                />
            </div>

            {/* Email */}
            <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Email</label>
                <input 
                    type="email" required
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:ring-2 focus:ring-green-500 outline-none transition text-slate-800 dark:text-white"
                    placeholder="nama@perusahaan.com"
                />
            </div>

            {/* Password */}
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Password</label>
                    <input 
                        type="password" required
                        value={password} onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:ring-2 focus:ring-green-500 outline-none transition text-slate-800 dark:text-white"
                        placeholder="••••••"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Konfirmasi</label>
                    <input 
                        type="password" required
                        value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:ring-2 focus:ring-green-500 outline-none transition text-slate-800 dark:text-white"
                        placeholder="••••••"
                    />
                </div>
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold shadow transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? 'Mendaftar...' : 'Daftar Akun'}
            </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-sm text-slate-500">
          Sudah punya akun? <Link to="/login" className="text-green-600 font-semibold hover:underline">Login disini</Link>
        </p>
      </div>
    </div>
  );
}