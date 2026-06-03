import React from "react";
import { Project } from "../types/project";
import { ProjectStats, generateWrittenShareText, getUnitsByOwner } from "../utils/calculations";
import { Printer, Calendar, ShieldCheck, FileSpreadsheet } from "lucide-react";

interface OfferPreviewProps {
  project: Project;
  stats: ProjectStats;
}

export const OfferPreview: React.FC<OfferPreviewProps> = ({ project, stats }) => {
  const currentDate = new Date().toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handlePrint = () => {
    window.print();
  };

  const getTypeNameTurkish = (type: string) => {
    switch (type) {
      case "shop": return "Dükkan";
      case "storage": return "Depo";
      case "roof": return "Çatı Piyesi";
      case "office": return "Ofis";
      case "apartment":
      default: return "Daire";
    }
  };

  return (
    <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl p-6 backdrop-blur-md shadow-xl text-slate-200">
      {/* Header and Print trigger */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-700/50 mb-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-wide">Teklif Önizleme & PDF</h2>
          <p className="text-xs text-slate-400">Arsa sahibi ile paylaşılacak resmi döküman önizlemesi</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
        >
          <Printer size={16} />
          <span>Yazdır / PDF Oluştur</span>
        </button>
      </div>

      {/* Official A4 styled sheet in dashboard preview */}
      <div className="bg-white text-slate-900 rounded-xl p-8 max-w-4xl mx-auto shadow-2xl border border-slate-250 font-sans print:shadow-none print:border-none print:p-0" id="print-offer-document">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b-2 border-slate-250">
          <div className="flex items-center space-x-4 mb-4 sm:mb-0">
            {project.companyLogoUrl ? (
              <img
                src={project.companyLogoUrl}
                alt={project.companyName}
                onError={(e) => {
                  // Fallback if URL is invalid
                  (e.target as HTMLElement).style.display = 'none';
                  const fallback = document.getElementById('logo-fallback');
                  if (fallback) fallback.style.display = 'flex';
                }}
                className="h-16 w-auto max-w-[160px] object-contain rounded-lg border border-slate-200 p-1"
              />
            ) : null}
            <div 
              id="logo-fallback" 
              className="h-16 w-16 bg-slate-900 text-indigo-400 rounded-lg flex items-center justify-center font-extrabold text-2xl border border-slate-750"
              style={{ display: project.companyLogoUrl ? 'none' : 'flex' }}
            >
              🏢
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-950 uppercase tracking-tight leading-tight">
                {project.companyName}
              </h1>
              <p className="text-xs text-slate-500 font-medium">Kentsel Dönüşüm & Proje Geliştirme</p>
            </div>
          </div>
          
          <div className="text-left sm:text-right shrink-0">
            <div className="flex items-center sm:justify-end text-xs text-slate-500 font-bold mb-1">
              <Calendar size={13} className="mr-1 text-slate-400" />
              Tarih: {currentDate}
            </div>
            <div className="text-xs text-slate-400">Ref No: KD-{Math.floor(100000 + Math.random() * 900000)}</div>
          </div>
        </div>

        {/* Document Title */}
        <div className="text-center my-8">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">KENTSEL DÖNÜŞÜM PAYLAŞIM VE TEKLİF DÖKÜMANI</h2>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">{project.name}</p>
        </div>

        {/* Info Grid (Contractor vs Landowner) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 border border-slate-100 rounded-xl p-5 mb-8">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">TEKLİF SUNAN MÜTEAHHİT</span>
            <div className="text-sm font-bold text-slate-900 mt-1">{project.contractorName}</div>
            <div className="text-xs text-slate-500 mt-0.5">{project.companyName}</div>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">MUHATAP ARSA SAHİBİ</span>
            <div className="text-sm font-bold text-slate-900 mt-1">{project.landOwnerName}</div>
            <div className="text-xs text-slate-500 mt-0.5">Kentsel Dönüşüm Hak Sahipleri Temsilciliği</div>
          </div>
        </div>

        {/* Visual Building Diagram Mini (Floor Blocks Grid) */}
        <div className="mb-8">
          <h3 className="text-xs uppercase font-extrabold text-slate-500 mb-3 tracking-wider flex items-center">
            <ShieldCheck size={14} className="mr-1 text-indigo-600" />
            BİNA PAYLAŞIM ŞEMASI GÖRSELİ
          </h3>
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <div className="flex flex-col space-y-2">
              {[...project.floors]
                .sort((a, b) => b.order - a.order)
                .map((floor) => (
                  <div key={floor.id} className="flex items-center">
                    <span className="w-24 text-[10px] font-bold text-slate-500 text-right pr-4 truncate shrink-0">
                      {floor.name}
                    </span>
                    <div className="flex flex-1 gap-1.5">
                      {floor.units.map((unit) => {
                        const isContractor = unit.owner === "contractor";
                        return (
                          <div
                            key={unit.id}
                            className={`flex-1 text-center py-2 px-1 rounded border text-[10px] font-bold transition-all ${
                              isContractor
                                ? "bg-indigo-600 text-white border-indigo-700"
                                : "bg-slate-100 text-slate-900 border-slate-350"
                            }`}
                          >
                            No {unit.no} ({unit.area}m²)
                            <div className="text-[8px] opacity-75 mt-0.5">
                              {isContractor ? "Müteahhit" : "Arsa Sahibi"}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
            <div className="flex justify-center space-x-6 text-[10px] mt-4 pt-3 border-t border-slate-200">
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded bg-slate-150 border border-slate-300 block"></span>
                <span className="text-slate-500 font-semibold">Arsa Sahibi Hissesi (A)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-3 h-3 rounded bg-indigo-600 block"></span>
                <span className="text-slate-500 font-semibold">Müteahhit Hissesi (M)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Area Table (Alan Dağılım Tablosu) */}
        <div className="mb-8">
          <h3 className="text-xs uppercase font-extrabold text-slate-500 mb-3 tracking-wider flex items-center">
            <FileSpreadsheet size={14} className="mr-1 text-indigo-600" />
            BAĞIMSIZ BÖLÜM ALAN VE SAHİPLİK DAĞILIM TABLOSU
          </h3>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-extrabold border-b border-slate-200">
                  <th className="py-2.5 px-4">Kat Bilgisi</th>
                  <th className="py-2.5 px-4 text-center">Bölüm No</th>
                  <th className="py-2.5 px-4">Bölüm Tipi</th>
                  <th className="py-2.5 px-4 text-right">Net Alan (m²)</th>
                  <th className="py-2.5 px-4 text-center">Hak Sahibi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {[...project.floors]
                  .sort((a, b) => b.order - a.order)
                  .flatMap((floor) => 
                    floor.units.map((unit) => ({
                      floorName: floor.name,
                      ...unit
                    }))
                  )
                  .map((row, idx) => (
                    <tr key={row.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                      <td className="py-2 px-4 font-semibold text-slate-900">{row.floorName}</td>
                      <td className="py-2 px-4 text-center font-bold text-slate-800">{row.no}</td>
                      <td className="py-2 px-4 text-slate-600">{getTypeNameTurkish(row.type)}</td>
                      <td className="py-2 px-4 text-right font-extrabold text-slate-950">{row.area} m²</td>
                      <td className="py-2 px-4 text-center">
                        <span className={`inline-block text-[9px] px-2 py-0.5 font-bold rounded-full border ${
                          row.owner === "contractor"
                            ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                            : "bg-slate-100 text-slate-700 border-slate-250"
                        }`}>
                          {row.owner === "contractor" ? "Müteahhit" : "Arsa Sahibi"}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals Summary and Ratios */}
        <div className="border border-slate-250 rounded-xl overflow-hidden mb-8">
          <div className="bg-slate-100 px-5 py-3 border-b border-slate-250 flex justify-between items-center">
            <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">PAYLAŞIM VE HAK SAHİPLİĞİ ÖZETİ</span>
            <span className="text-[10px] bg-slate-250 text-slate-700 px-2 py-0.5 rounded font-bold">
              {stats.totalUnits} Bağımsız Bölüm
            </span>
          </div>
          <div className="grid grid-cols-3 divide-x divide-slate-200 text-center py-4 bg-white">
            <div className="px-4">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">TOPLAM ALAN</span>
              <span className="text-xl font-black text-slate-900 tracking-tight mt-1 inline-block">
                {stats.totalArea} m²
              </span>
            </div>
            <div className="px-4">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">ARSA SAHİBİ ORANI</span>
              <span className="text-xl font-black text-slate-800 tracking-tight mt-1 inline-block">
                % {stats.landownerRatio}
              </span>
              <div className="text-[10px] text-slate-500 font-bold mt-0.5">{stats.landownerArea} m²</div>
            </div>
            <div className="px-4">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">MÜTEAHHİT ORANI</span>
              <span className="text-xl font-black text-indigo-700 tracking-tight mt-1 inline-block">
                % {stats.contractorRatio}
              </span>
              <div className="text-[10px] text-indigo-500 font-bold mt-0.5">{stats.contractorArea} m²</div>
            </div>
          </div>
        </div>

        {/* Professional Clauses & Notes */}
        <div className="mb-10 text-[10px] text-slate-500 leading-relaxed space-y-1.5 border-t border-slate-200 pt-4">
          <p className="font-bold">⚠️ Açıklamalar ve Teklif Koşulları:</p>
          <p>1. Bu teklif, belirtilen hazır bağımsız bölüm m² alanları ve hak sahipliği oranları temel alınarak kentsel dönüşüm mevzuatına uygun şekilde hazırlanmıştır.</p>
          <p>2. İnşaat alanı paylaşımı, net alanlar üzerinden hesaplanmış olup, resmi belediye ruhsatı onay aşamasındaki brüt alan değişiklikleri yasal sınırlar dahilinde yansıtılacaktır.</p>
          <p>3. Bu döküman bir ön teklif niteliğinde olup tarafların karşılıklı resmi sözleşme imzalamasıyla nihai geçerlilik kazanacaktır.</p>
        </div>

        {/* Signature Area */}
        <div className="grid grid-cols-2 gap-8 text-center pt-8 border-t-2 border-slate-200">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">ARSA SAHİPLERİ TEMSİLCİSİ</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{project.landOwnerName}</div>
            <div className="h-16 mt-3 border border-dashed border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400">
              İmza / Kaşe
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">MÜTEAHHİT FİRMA YETKİLİSİ</div>
            <div className="text-sm font-bold text-slate-900 mt-1">{project.contractorName}</div>
            <div className="h-16 mt-3 border border-dashed border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400">
              İmza / Kaşe
            </div>
          </div>
        </div>

        {/* Page Break for Print */}
        <div className="my-10 border-t-2 border-dashed border-slate-300 print:hidden"></div>

        {/* ==================================================== */}
        {/* Page 2: YAZILI PAYLAŞIM VE ORAN AÇIKLAMASI           */}
        {/* ==================================================== */}
        <div className="print:mt-0 print:pt-0" style={{ pageBreakBefore: "always", breakBefore: "page" }}>
          
          {/* Document Header (Page 2) */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b-2 border-slate-250">
            <div className="flex items-center space-x-4 mb-4 sm:mb-0">
              {project.companyLogoUrl ? (
                <img
                  src={project.companyLogoUrl}
                  alt={project.companyName}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                    const fallback = document.getElementById('logo-fallback-2');
                    if (fallback) fallback.style.display = 'flex';
                  }}
                  className="h-16 w-auto max-w-[160px] object-contain rounded-lg border border-slate-200 p-1"
                />
              ) : null}
              <div 
                id="logo-fallback-2" 
                className="h-16 w-16 bg-slate-900 text-indigo-400 rounded-lg flex items-center justify-center font-extrabold text-2xl border border-slate-750"
                style={{ display: project.companyLogoUrl ? 'none' : 'flex' }}
              >
                🏢
              </div>
              <div>
                <h1 className="text-xl font-black text-slate-950 uppercase tracking-tight leading-tight">
                  {project.companyName}
                </h1>
                <p className="text-xs text-slate-500 font-medium">Kentsel Dönüşüm & Proje Geliştirme</p>
              </div>
            </div>
            
            <div className="text-left sm:text-right shrink-0">
              <div className="flex items-center sm:justify-end text-xs text-slate-500 font-bold mb-1">
                <Calendar size={13} className="mr-1 text-slate-400" />
                Tarih: {currentDate}
              </div>
              <div className="text-xs text-slate-400">Ref No: KD-{Math.floor(100000 + Math.random() * 900000)}</div>
            </div>
          </div>

          {/* Title */}
          <div className="text-center my-8">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">YAZILI PAYLAŞIM VE ORAN AÇIKLAMASI</h2>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">{project.name}</p>
          </div>

          {/* Written Share Narrative Text Box */}
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-6 mb-8 text-sm text-slate-800 leading-relaxed font-sans whitespace-pre-line shadow-inner text-justify">
            {generateWrittenShareText(project)}
          </div>

          {/* Paylaşım Bazlı Detaylı Bölüm Listesi */}
          <div className="mb-8">
            <h3 className="text-xs uppercase font-extrabold text-slate-500 mb-3 tracking-wider flex items-center">
              <ShieldCheck size={14} className="mr-1 text-indigo-600" />
              PAYLAŞIM BAZLI DETAYLI BÖLÜM LİSTESİ
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Landowner Units List */}
              <div className="border border-slate-200 rounded-xl p-4 bg-white">
                <h4 className="text-xs font-bold text-slate-800 border-b border-slate-150 pb-2 mb-2 uppercase flex items-center justify-between">
                  <span>Arsa Sahibi Bölümleri</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold">
                    {getUnitsByOwner(project, "landowner").length} Adet
                  </span>
                </h4>
                <div className="max-h-[220px] overflow-y-auto pr-1 space-y-1.5 scrollbar-thin text-xs text-slate-600">
                  {getUnitsByOwner(project, "landowner").map((u, i) => (
                    <div key={i} className="flex justify-between items-center py-1 border-b border-slate-50 last:border-none">
                      <span className="font-semibold text-slate-850">{u.floorName} / No {u.no}</span>
                      <span className="text-[10px] text-slate-400">({getTypeNameTurkish(u.type)})</span>
                      <span className="font-bold text-slate-900">{u.area} m²</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Contractor Units List */}
              <div className="border border-slate-200 rounded-xl p-4 bg-white">
                <h4 className="text-xs font-bold text-indigo-750 border-b border-indigo-100 pb-2 mb-2 uppercase flex items-center justify-between">
                  <span>Müteahhit Bölümleri</span>
                  <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full font-bold">
                    {getUnitsByOwner(project, "contractor").length} Adet
                  </span>
                </h4>
                <div className="max-h-[220px] overflow-y-auto pr-1 space-y-1.5 scrollbar-thin text-xs text-slate-600">
                  {getUnitsByOwner(project, "contractor").map((u, i) => (
                    <div key={i} className="flex justify-between items-center py-1 border-b border-slate-50 last:border-none">
                      <span className="font-semibold text-slate-850">{u.floorName} / No {u.no}</span>
                      <span className="text-[10px] text-indigo-400">({getTypeNameTurkish(u.type)})</span>
                      <span className="font-bold text-slate-900">{u.area} m²</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Signature Area (Page 2) */}
          <div className="grid grid-cols-2 gap-8 text-center pt-8 border-t-2 border-slate-200 mt-12">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">ARSA SAHİPLERİ TEMSİLCİSİ</div>
              <div className="text-sm font-bold text-slate-900 mt-1">{project.landOwnerName}</div>
              <div className="h-16 mt-3 border border-dashed border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400">
                İmza / Kaşe
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-400">MÜTEAHHİT FİRMA YETKİLİSİ</div>
              <div className="text-sm font-bold text-slate-900 mt-1">{project.contractorName}</div>
              <div className="h-16 mt-3 border border-dashed border-slate-200 rounded flex items-center justify-center text-[10px] text-slate-400">
                İmza / Kaşe
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
