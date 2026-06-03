import React, { useState } from 'react';
import { Lock, User, Award, ArrowRight, AlertCircle, Eye, EyeOff } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError('Lütfen tüm alanları doldurun.');
      return;
    }

    setIsLoading(true);

    // Simulate network delay for a premium feel
    setTimeout(() => {
      if (username === 'admin' && password === 'enes123') {
        sessionStorage.setItem('kentiva_auth', 'true');
        onLoginSuccess();
      } else {
        setError('Hatalı kullanıcı adı veya şifre.');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-brand-sand-50 relative overflow-hidden font-sans p-6">
      {/* Background Architectural Grid Lines Decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[linear-gradient(to_right,#1d2f47_1px,transparent_1px),linear-gradient(to_bottom,#1d2f47_1px,transparent_1px)] bg-[size:30px_30px]" />
      
      {/* Fine corner marks to enhance CAD sheet layout feeling */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t border-l border-brand-sand-300 pointer-events-none opacity-60" />
      <div className="absolute top-4 right-4 w-6 h-6 border-t border-r border-brand-sand-300 pointer-events-none opacity-60" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b border-l border-brand-sand-300 pointer-events-none opacity-60" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b border-r border-brand-sand-300 pointer-events-none opacity-60" />

      {/* Header Accent */}
      <header className="w-full max-w-7xl mx-auto flex justify-between items-center z-10 no-print">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-brand-navy-950 rounded-xl flex items-center justify-center border border-brand-gold-500 shadow-sm">
            <span className="text-white font-display font-extrabold text-lg">K</span>
          </div>
          <span className="text-md font-bold font-display tracking-widest text-brand-navy-950 uppercase">
            Kentiva
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-gold-700 bg-brand-gold-50 border border-brand-gold-200 px-3 py-1.5 rounded-full shadow-sm">
          <Award className="w-4.5 h-4.5" />
          Pro Sürüm
        </div>
      </header>

      {/* Main card */}
      <div className="w-full flex-1 flex items-center justify-center py-10 z-10">
        <div className="w-full max-w-[420px] bg-white border border-brand-sand-200/70 rounded-3xl shadow-[0_15px_40px_rgba(29,47,71,0.05)] p-8 transition-all duration-300 hover:shadow-[0_20px_50px_rgba(29,47,71,0.08)]">
          
          {/* Header Info */}
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold font-display text-brand-navy-950 tracking-tight">
              Sisteme Giriş Yapın
            </h2>
            <div className="w-10 h-0.5 bg-brand-gold-500 mx-auto mt-3 rounded-full" />
            <p className="text-[11px] text-brand-navy-500 font-semibold mt-2.5 leading-relaxed text-center">
              Kat karşılığı imar paylaşım, tasarım ve fizibilite otomasyon paneline erişmek için oturum açın.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="flex items-center gap-2.5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-2xl animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-brand-navy-500 uppercase tracking-wider block">
                Kullanıcı Adı
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-navy-400 group-focus-within:text-brand-navy-950 transition-colors">
                  <User className="w-4 h-4 stroke-[2]" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Kullanıcı adınızı girin"
                  className="w-full bg-white border border-brand-sand-300 rounded-2xl py-3 pl-10 pr-4 text-sm text-brand-navy-950 placeholder-brand-navy-300 focus:outline-none focus:border-brand-navy-800 focus:ring-1 focus:ring-brand-navy-800 transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-brand-navy-500 uppercase tracking-wider block">
                Şifre
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-brand-navy-400 group-focus-within:text-brand-navy-950 transition-colors">
                  <Lock className="w-4 h-4 stroke-[2]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-brand-sand-300 rounded-2xl py-3 pl-10 pr-10 text-sm text-brand-navy-950 placeholder-brand-navy-300 focus:outline-none focus:border-brand-navy-800 focus:ring-1 focus:ring-brand-navy-800 transition-all font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-brand-navy-400 hover:text-brand-navy-950 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-brand-navy-950 hover:bg-brand-navy-900 text-white font-bold py-3.5 px-4 rounded-2xl shadow-md shadow-brand-navy-950/5 flex items-center justify-center gap-2 group transition-all duration-300 hover:shadow-lg hover:shadow-brand-navy-950/15 active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Giriş Yap</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Footer info box resembling CAD Pafta / Sheet info */}
      <footer className="w-full max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center border-t border-brand-sand-200/80 pt-6 text-[10px] text-brand-navy-450 uppercase tracking-widest font-display font-semibold z-10 gap-2">
        <span>© {new Date().getFullYear()} Kentiva Teknoloji A.Ş.</span>
        <span>Mimari Proje Tasarım ve Finansman Yönetimi</span>
      </footer>
    </div>
  );
};
