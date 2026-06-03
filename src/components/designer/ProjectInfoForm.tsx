import React, { useState } from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { FileText, Landmark, Users, Plus, Trash2 } from 'lucide-react';

export const ProjectInfoForm: React.FC = () => {
  const { project, updateProjectDetails, updateZoningInfo, addLandownerShare, updateLandownerShare, deleteLandownerShare } = useOfferDesignerStore();
  const [activeTab, setActiveTab] = useState<'general' | 'zoning' | 'landowners'>('general');

  if (!project) return null;

  const handleGeneralChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const parsedValue = name === 'landArea' ? Number(value) || 0 : value;
    updateProjectDetails({ [name]: parsedValue });
  };

  const handleZoningChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    updateZoningInfo({ [name]: value });
  };

  return (
    <div className="bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-5 mb-6">
      {/* Tabs */}
      <div className="flex border-b border-brand-sand-200 mb-4">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'general'
              ? 'border-brand-navy-800 text-brand-navy-950'
              : 'border-transparent text-brand-navy-500 hover:text-brand-navy-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          Proje Bilgileri
        </button>
        <button
          onClick={() => setActiveTab('zoning')}
          className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'zoning'
              ? 'border-brand-navy-800 text-brand-navy-950'
              : 'border-transparent text-brand-navy-500 hover:text-brand-navy-800'
          }`}
        >
          <Landmark className="w-4 h-4" />
          İmar / Ön Bilgiler
        </button>
        <button
          onClick={() => setActiveTab('landowners')}
          className={`flex items-center gap-2 pb-3 px-4 text-sm font-medium border-b-2 transition-all ${
            activeTab === 'landowners'
              ? 'border-brand-navy-800 text-brand-navy-950'
              : 'border-transparent text-brand-navy-500 hover:text-brand-navy-800'
          }`}
        >
          <Users className="w-4 h-4" />
          Hak Sahibi Payları
        </button>
      </div>

      {activeTab === 'general' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">Proje Adı</label>
            <input
              type="text"
              name="name"
              value={project.name}
              onChange={handleGeneralChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">Müteahhit Firma</label>
            <input
              type="text"
              name="contractorCompany"
              value={project.contractorCompany}
              onChange={handleGeneralChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">Arsa Alanı (m²)</label>
            <input
              type="number"
              name="landArea"
              value={project.landArea || ''}
              onChange={handleGeneralChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">İl</label>
            <input
              type="text"
              name="city"
              value={project.city}
              onChange={handleGeneralChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">İlçe</label>
            <input
              type="text"
              name="district"
              value={project.district}
              onChange={handleGeneralChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-brand-navy-800 mb-1 text-center">Ada</label>
              <input
                type="text"
                name="blockNo"
                value={project.blockNo}
                onChange={handleGeneralChange}
                className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 text-center focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-navy-800 mb-1 text-center">Pafta</label>
              <input
                type="text"
                name="sheetNo"
                value={project.sheetNo}
                onChange={handleGeneralChange}
                className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 text-center focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-navy-800 mb-1 text-center">Parsel</label>
              <input
                type="text"
                name="parcelNo"
                value={project.parcelNo}
                onChange={handleGeneralChange}
                className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 text-center focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'zoning' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">Emsal / KAKS</label>
            <input
              type="text"
              name="emsal"
              value={project.zoningInfo.emsal}
              onChange={handleZoningChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              placeholder="Örn: 2.00"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">TAKS</label>
            <input
              type="text"
              name="taks"
              value={project.zoningInfo.taks}
              onChange={handleZoningChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              placeholder="Örn: 0.35"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">Kat Adedi</label>
            <input
              type="text"
              name="katAdedi"
              value={project.zoningInfo.katAdedi}
              onChange={handleZoningChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              placeholder="Örn: 6"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">Yapı Nizamı</label>
            <input
              type="text"
              name="yapiNizami"
              value={project.zoningInfo.yapiNizami}
              onChange={handleZoningChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              placeholder="Örn: Ayrık Nizam"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">Çekme Mesafeleri</label>
            <input
              type="text"
              name="cekmeMesafeleri"
              value={project.zoningInfo.cekmeMesafeleri}
              onChange={handleZoningChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              placeholder="Örn: Ön: 5m, Yan: 3m"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-brand-navy-800 mb-1">İmar / Plan Notu</label>
            <textarea
              name="imarNotu"
              rows={1}
              value={project.zoningInfo.imarNotu}
              onChange={handleZoningChange}
              className="w-full text-sm border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950"
              placeholder="İmar notu detayları..."
            />
          </div>
        </div>
      )}

      {activeTab === 'landowners' && (
        <div className="flex flex-col">
          <div className="flex justify-end items-center mb-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-brand-navy-800 cursor-pointer bg-brand-sand-50 py-1.5 px-3 rounded-lg border border-brand-sand-200">
              <input
                type="checkbox"
                checked={project.showLandownerComparisonInReport ?? false}
                onChange={(e) => {
                  if (e.target.checked) {
                    const activeShares = (project.landownerShares || []).filter(s => s.isActive);
                    const totalOldShare = activeShares.reduce((sum, share) => sum + (share.oldSharePercent || 0), 0);
                    if (Math.abs(totalOldShare - 100) > 0.01) {
                      alert(`UYARI: Girdiğiniz Eski Pay oranlarının toplamı %${totalOldShare.toFixed(2)}. Toplamın tam olarak %100 olması gerekmektedir. Lütfen eksik veya fazla payları kontrol edip tekrar deneyin.`);
                      return;
                    }
                  }
                  updateProjectDetails({ showLandownerComparisonInReport: e.target.checked });
                }}
                className="w-4 h-4 text-brand-navy-600 rounded focus:ring-brand-navy-500"
              />
              Eski / Yeni Pay Karşılaştırmasını PDF'te Göster
            </label>
          </div>
          <div className="overflow-x-auto border border-brand-sand-200 rounded-lg">
            <table className="w-full text-sm text-left">
              <thead className="bg-brand-sand-50 text-xs uppercase text-brand-navy-800">
                <tr>
                  <th className="px-4 py-3 font-semibold border-b border-brand-sand-200">Hak Sahibi Adı</th>
                  <th className="px-4 py-3 font-semibold border-b border-brand-sand-200 w-32">Eski Pay (%)</th>
                  <th className="px-4 py-3 font-semibold border-b border-brand-sand-200 w-32">Eski Brüt m²</th>
                  <th className="px-4 py-3 font-semibold border-b border-brand-sand-200 w-24 text-center">Aktif</th>
                  <th className="px-4 py-3 font-semibold border-b border-brand-sand-200 w-16"></th>
                </tr>
              </thead>
              <tbody>
                {(project.landownerShares || []).map((share) => (
                  <tr key={share.id} className="border-b border-brand-sand-100 last:border-0 hover:bg-brand-sand-50/50">
                    <td className="px-4 py-2">
                      <input
                        type="text"
                        value={share.name}
                        onChange={(e) => updateLandownerShare({ ...share, name: e.target.value })}
                        className="w-full p-1 border border-brand-sand-200 rounded focus:border-brand-navy-500 outline-none"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        value={share.oldSharePercent || ''}
                        onChange={(e) => updateLandownerShare({ ...share, oldSharePercent: Number(e.target.value) })}
                        className="w-full p-1 border border-brand-sand-200 rounded focus:border-brand-navy-500 outline-none"
                      />
                    </td>
                    <td className="px-4 py-2">
                      <input
                        type="number"
                        value={share.oldGrossM2 || ''}
                        onChange={(e) => updateLandownerShare({ ...share, oldGrossM2: Number(e.target.value) })}
                        className="w-full p-1 border border-brand-sand-200 rounded focus:border-brand-navy-500 outline-none"
                      />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <input
                        type="checkbox"
                        checked={share.isActive}
                        onChange={(e) => updateLandownerShare({ ...share, isActive: e.target.checked })}
                        className="w-4 h-4 text-brand-navy-600 rounded focus:ring-brand-navy-500"
                      />
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button
                        onClick={() => deleteLandownerShare(share.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {(!project.landownerShares || project.landownerShares.length === 0) && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-brand-navy-500 text-xs">
                      Henüz hak sahibi eklenmemiş. Aşağıdaki butondan yeni hak sahibi ekleyebilirsiniz.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex">
            <button
              onClick={() => addLandownerShare({ name: 'Yeni Hak Sahibi', oldSharePercent: 0, oldGrossM2: 0, isActive: true })}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-navy-800 hover:bg-brand-navy-900 rounded-lg transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Hak Sahibi Ekle
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
