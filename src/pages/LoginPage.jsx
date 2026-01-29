import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Navigate, Link } from 'react-router-dom';
import { Calculator, AlertCircle, Loader2 } from 'lucide-react'; 

export default function LoginPage() {
  const { user, login, loginWithEmail } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 1. Redirect otomatis jika user sudah login
  if (user) return <Navigate to="/dashboard" replace />;

  // --- HANDLER LOGIN MANUAL (EMAIL/PASS) ---
  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
        // Panggil fungsi login dari AuthContext
        await loginWithEmail(email, password);
        
        // Jika sukses, redirect ke dashboard
        navigate('/dashboard');
    } catch (err) {
        console.error(err);
        // Handle Error Firebase yang umum
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
            setError("Email atau password salah.");
        } else if (err.code === 'auth/too-many-requests') {
            setError("Terlalu banyak percobaan. Coba lagi nanti.");
        } else {
            setError("Gagal login: " + err.message);
        }
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 transition-colors duration-300 p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden p-8 space-y-6 border border-slate-200 dark:border-slate-700">
        
        {/* Header Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 mb-4">
            <Calculator size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">
            Selamat Datang
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">
            Sistem Pendukung Keputusan <br/>
            <strong>Luna Boga Narayan</strong>
          </p>
        </div>

        {/* Form Login Biasa */}
        <form onSubmit={handleEmailLogin} className="space-y-4">
            {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}
            <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Email</label>
                <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition text-slate-800 dark:text-white"
                    placeholder="admin@janji.com"
                />
            </div>
            <div>
                 <div className="flex justify-between items-center mb-1">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                    {/* Perbaikan Link: Jangan pakai href .html */}
                    <Link to="/forgot-password" className="text-xs text-indigo-500 hover:underline">Lupa password?</Link>
                 </div>
                <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 dark:bg-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none transition text-slate-800 dark:text-white"
                    placeholder="••••••"
                />
            </div>
            <button 
                type="submit" 
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold shadow transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? <Loader2 className="animate-spin" size={20}/> : 'Masuk'}
            </button>
        </form>

        {/* Divider */}
        <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-slate-800 text-slate-400">Atau masuk dengan</span>
            </div>
        </div>

        {/* Tombol Login Google (Yang Berfungsi Real) */}
        <button
            onClick={login}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-all shadow-sm group"
          >
            {/* Google Icon SVG */}
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.11c-.22-.66-.35-1.36-.35-2.11s.13-1.45.35-2.11V7.05H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.95l3.66-2.84z" />
              <path fill="#EA4335" d="M12 4.62c1.61 0 3.1.56 4.25 1.64l3.18-3.18C17.45 1.19 14.97 0 12 0 7.7 0 3.99 2.47 2.18 7.05l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            <span className="font-semibold text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-white">
              {loading ? 'Memproses...' : 'Google Account'}
            </span>
          </button>

        {/* Footer Link - Pakai <Link> bukan <a> */}
        <p className="text-center text-sm text-slate-500">
          Belum punya akun? <Link to="/register" className="text-indigo-600 font-semibold hover:underline">Daftar sekarang</Link>
        </p>
      </div>
    </div>
  );
}