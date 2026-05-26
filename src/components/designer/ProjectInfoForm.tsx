import React, { useState } from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { FileText, Landmark } from 'lucide-react';

export const ProjectInfoForm: React.FC = () => {
  const { project, updateProjectDetails, updateZoningInfo } = useOfferDesignerStore();
  const [activeTab, setActiveTab] = useState<'general' | 'zoning'>('general');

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
      </div>

      {activeTab === 'general' ? (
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
      ) : (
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
    </div>
  );
};
