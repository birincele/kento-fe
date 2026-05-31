import React from 'react';
import { FileText, Calculator, TrendingUp, Compass, Award, ShieldCheck, Landmark, Sparkles } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: 'home' | 'designer' | 'profit') => void;
  onLogout?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate, onLogout }) => {
  return (
    <div className="min-h-screen bg-brand-sand-50 relative flex flex-col justify-between overflow-hidden">
      
      {/* Background Architectural Grid Lines Decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(to_right,#1d2f47_1px,transparent_1px),linear-gradient(to_bottom,#1d2f47_1px,transparent_1px)] bg-[size:30px_30px]" />
      
      {/* Header Accent */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-brand-navy-950 rounded-xl flex items-center justify-center border border-brand-gold-500 shadow-sm">
            <span className="text-white font-display font-extrabold text-lg">K</span>
          </div>
          <span className="text-md font-bold font-display tracking-widest text-brand-navy-950 uppercase">
            Kentiva
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-gold-700 bg-brand-gold-50 border border-brand-gold-200 px-3 py-1.5 rounded-full">
            <Award className="w-4.5 h-4.5" />
            Pro Sürüm
          </div>
          {onLogout && (
            <button
              onClick={onLogout}
              className="text-xs font-bold text-slate-500 hover:text-red-650 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-200 px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1 cursor-pointer shadow-sm active:scale-95"
            >
              Çıkış Yap
            </button>
          )}
        </div>
      </header>

      {/* Main Hero & Module Cards */}
      <main className="w-full max-w-7xl mx-auto px-6 py-12 flex-1 flex flex-col justify-center z-10">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-extrabold font-display text-brand-navy-950 tracking-tight leading-none mb-4">
            Kentiva
          </h1>
          <div className="w-16 h-1 bg-brand-gold-500 mx-auto mb-6 rounded-full" />
          <p className="text-sm md:text-base text-brand-navy-600 max-w-xl mx-auto font-medium leading-relaxed">
            Kentsel dönüşüm ve kat karşılığı inşaat projeleri için teklif hazırlama, kar/zarar analizi ve fizibilite platformu.
          </p>
        </div>

        {/* Module Cards Grid — responsive: 1 col mobile / 2 col md / 3 col xl */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto w-full">
          
          {/* Card 1: Teklif Hazırla (ACTIVE) */}
          <button
            onClick={() => onNavigate('designer')}
            className="group relative bg-white border border-brand-sand-200 rounded-3xl p-6 text-left transition-all duration-300 shadow-premium hover:shadow-premium-hover hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between min-h-[260px]"
          >
            <div className="absolute top-4 right-4 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Aktif
            </div>
            
            <div className="p-3 bg-brand-sand-100 group-hover:bg-brand-navy-950 group-hover:text-white rounded-2xl w-fit text-brand-navy-950 transition-colors duration-300">
              <FileText className="w-6 h-6" />
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold font-display text-brand-navy-950 group-hover:text-brand-navy-800 transition-colors">
                Teklif Hazırla
              </h3>
              <p className="text-xs text-brand-navy-500 mt-2 leading-relaxed font-medium">
                AutoCAD şablonlu şematik kesit çizimi, kat ve bağımsız bölüm yerleşimi, arsa sahibi oran paylaşımı ve 4 sayfalık PDF teklifi oluşturun.
              </p>
            </div>
          </button>

          {/* Card 2: Kar/Zarar Hesapla (ACTIVE) */}
          <button
            onClick={() => onNavigate('profit')}
            className="group relative bg-white border border-brand-sand-200 rounded-3xl p-6 text-left transition-all duration-300 shadow-premium hover:shadow-premium-hover hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between min-h-[260px]"
          >
            <div className="absolute top-4 right-4 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Aktif
            </div>

            <div className="p-3 bg-brand-sand-100 group-hover:bg-brand-navy-950 group-hover:text-white rounded-2xl w-fit text-brand-navy-950 transition-colors duration-300">
              <Calculator className="w-6 h-6" />
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold font-display text-brand-navy-950 group-hover:text-brand-navy-800 transition-colors">
                Kar/Zarar Hesapla
              </h3>
              <p className="text-xs text-brand-navy-500 mt-2 leading-relaxed font-medium">
                İnşaat maliyet girdileri, hafriyat, kaba işler, ince işler hesapları ve müteahhit kâr marjı analiz modülü.
              </p>
            </div>
          </button>

          {/* Card 3: Fizibilite (INACTIVE) */}
          <div className="group relative bg-slate-50/50 border border-slate-200/50 rounded-3xl p-6 text-left select-none flex flex-col justify-between min-h-[260px] opacity-75">
            <div className="absolute top-4 right-4 bg-brand-sand-200 text-brand-navy-500 text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Yakında
            </div>
            
            <div className="p-3 bg-slate-200/50 text-slate-500 rounded-2xl w-fit">
              <TrendingUp className="w-6 h-6" />
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold font-display text-slate-400">
                Fizibilite Raporu
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Bölgedeki emlak satış m² fiyatları üzerinden amortisman süreleri, yatırım geri dönüş analizleri ve bölgesel emsal raporları.
              </p>
            </div>
          </div>

          {/*
           * Card 4: Teminat & Finans Analizi (YAKINDA)
           *
           * Planned features:
           * - Tahmini teminat ihtiyacı
           * - Yaklaşık proje maliyeti
           * - m² bazlı inşaat maliyet analizi
           * - Beklenen satış geliri
           * - Müteahhit kâr marjı
           * - Risk seviyesi
           * - Finansal yeterlilik simülasyonu
           * - Nakit akışı ön analizi
           * - Banka teminat senaryoları
           */}
          <div
            onClick={() => alert('Bu modül yakında aktif olacaktır.')}
            className="group relative bg-slate-50/50 border border-slate-200/50 rounded-3xl p-6 text-left select-none flex flex-col justify-between min-h-[260px] opacity-75 cursor-pointer hover:opacity-90 hover:border-brand-gold-200 hover:shadow-premium transition-all duration-300"
          >
            <div className="absolute top-4 right-4 bg-brand-sand-200 text-brand-navy-500 text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Yakında
            </div>

            <div className="p-3 bg-slate-200/50 text-slate-500 rounded-2xl w-fit group-hover:bg-brand-gold-50 group-hover:text-brand-gold-700 transition-colors duration-300">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold font-display text-slate-400 group-hover:text-brand-navy-700 transition-colors duration-300">
                Teminat &amp; Finans Analizi
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Kentsel dönüşüm ve kat karşılığı projeler için yaklaşık teminat ihtiyacı, proje maliyeti, nakit gereksinimi ve finansal risk analizi modülü.
              </p>
            </div>
          </div>

          {/* Card 5: Resmi Giderler (YAKINDA) */}
          <div
            onClick={() => alert('Bu modül yakında aktif olacaktır.')}
            className="group relative bg-slate-50/50 border border-slate-200/50 rounded-3xl p-6 text-left select-none flex flex-col justify-between min-h-[260px] opacity-75 cursor-pointer hover:opacity-90 hover:border-brand-gold-200 hover:shadow-premium transition-all duration-300"
          >
            <div className="absolute top-4 right-4 bg-brand-sand-200 text-brand-navy-500 text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Yakında
            </div>

            <div className="p-3 bg-slate-200/50 text-slate-500 rounded-2xl w-fit group-hover:bg-brand-gold-50 group-hover:text-brand-gold-700 transition-colors duration-300">
              <Landmark className="w-6 h-6" />
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold font-display text-slate-400 group-hover:text-brand-navy-700 transition-colors duration-300">
                Resmi Giderler Analizi
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Belediye harçları, yapı denetim giderleri, şantiye su/elektrik abonelik bedelleri ve diğer resmi kurum ödemeleri tahmini.
              </p>
            </div>
          </div>

          {/* Card 6: Gelecek Modül (YAKINDA) */}
          <div
            onClick={() => alert('Bu modül yakında aktif olacaktır.')}
            className="group relative bg-slate-50/50 border border-slate-200/50 rounded-3xl p-6 text-left select-none flex flex-col justify-between min-h-[260px] opacity-75 cursor-pointer hover:opacity-90 hover:border-brand-gold-200 hover:shadow-premium transition-all duration-300"
          >
            <div className="absolute top-4 right-4 bg-brand-sand-200 text-brand-navy-500 text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              Yakında
            </div>

            <div className="p-3 bg-slate-200/50 text-slate-500 rounded-2xl w-fit group-hover:bg-brand-gold-50 group-hover:text-brand-gold-700 transition-colors duration-300">
              <Sparkles className="w-6 h-6" />
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-bold font-display text-slate-400 group-hover:text-brand-navy-700 transition-colors duration-300">
                Gelecek Modül
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Kentiva ekosistemine entegre edilecek yeni profesyonel yönetim araçları için bizi takip etmeye devam edin.
              </p>
            </div>
          </div>

        </div>
      </main>

      {/* Footer Decoration */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row justify-between items-center border-t border-brand-sand-200 text-[10px] text-brand-navy-450 uppercase tracking-widest font-display font-medium z-10 gap-2">
        <span>© {new Date().getFullYear()} Kentiva Teknoloji Hizmetleri</span>
        <span className="flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-brand-gold-500" />
          Mimari Proje Tasarım ve Finansman Yönetimi
        </span>
      </footer>

    </div>
  );
};
