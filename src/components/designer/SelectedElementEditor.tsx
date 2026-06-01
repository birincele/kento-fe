import React, { useState } from 'react';
import { useOfferDesignerStore } from '../../store/offerDesignerStore';
import { ElementType } from '../../types/project';
import { Save, Trash2, X, Info, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';

const ELEMENT_TYPE_LABELS: Record<ElementType, string> = {
  apartment: 'Daire',
  terrace: 'Teras',
  shop: 'Dükkan',
  duplex: 'Dubleks',
  office: 'Ofis',
  warehouse: 'Depo',
  penthouse: 'Çatı Piyesi',
  balcony: 'Balkon',
  stairs: 'Merdiven',
  parking: 'Otopark',
  elevator: 'Asansör',
  shelter: 'Sığınak',
  hallway: 'Kat Holü',
  shaft: 'Şaft',
  common: 'Ortak Alan',
  technical: 'Teknik Alan',
};

interface SelectedElementEditorProps {
  isHorizontal?: boolean;
}

export const SelectedElementEditor: React.FC<SelectedElementEditorProps> = ({ isHorizontal = false }) => {
  const {
    project,
    selectedElement,
    selectedFloorId,
    updateSelectedElement,
    saveSelectedElement,
    deleteSelectedElement,
    selectElement,
    updateFloorHeight
  } = useOfferDesignerStore();

  const [targetFloorId, setTargetFloorId] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState<string>('');

  if (!project) return null;

  const showFeedback = (msg: string) => {
    setCopySuccess(msg);
    setTimeout(() => setCopySuccess(''), 2000);
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      updateSelectedElement({ [name]: checked });
    } else if (name === 'grossM2') {
      const gross = Number(value) || 0;
      updateSelectedElement({ grossM2: gross, netM2: Math.round(gross * 0.82) });
    } else if (name === 'netM2') {
      updateSelectedElement({ [name]: Number(value) || 0 });
    } else {
      updateSelectedElement({ [name]: value });
    }
  };

  const handleDuplicate = () => {
    if (!currentFloor) return;
    const generateId = () => Math.random().toString(36).substring(2, 9);
    const newElement = {
      ...selectedElement!,
      id: `el_${generateId()}`,
      name: `${selectedElement!.name} Kopya`,
      order: currentFloor.elements.length + 1
    };
    const updatedFloors = project.floors.map(f => {
      if (f.id !== selectedFloorId) return f;
      return { ...f, elements: [...f.elements, newElement] };
    });
    useOfferDesignerStore.setState({ project: { ...project, floors: updatedFloors } });
    showFeedback('Bölüm kopyalandı');
  };

  const handleCopyFloorLayout = () => {
    if (!currentFloor || !targetFloorId) return;
    const generateId = () => Math.random().toString(36).substring(2, 9);
    const updatedFloors = project.floors.map(f => {
      if (targetFloorId === 'all') {
        if (f.id === selectedFloorId) return f;
        return { ...f, elements: currentFloor.elements.map((el, i) => ({ ...el, id: `el_${generateId()}`, order: i + 1 })) };
      }
      if (f.id === targetFloorId) {
        return { ...f, elements: currentFloor.elements.map((el, i) => ({ ...el, id: `el_${generateId()}`, order: i + 1 })) };
      }
      return f;
    });
    useOfferDesignerStore.setState({ project: { ...project, floors: updatedFloors } });
    showFeedback('Kat yerleşimi kopyalandı');
    setTargetFloorId('');
  };

  const currentFloor = project.floors.find(f => f.id === selectedFloorId);
  const otherFloors = project.floors.filter(f => f.id !== selectedFloorId);

  // ─────────────────────────────────────────────────────────
  // HORIZONTAL MODE
  // ─────────────────────────────────────────────────────────
  if (isHorizontal) {
    // No element selected → floor height list horizontal
    if (!selectedElement || !selectedFloorId) {
      return (
        <div className="flex items-start gap-4 w-full min-h-0">
          {/* Label */}
          <div className="shrink-0 flex flex-col justify-start pt-0.5">
            <span className="text-[10px] font-bold font-display text-brand-navy-950 uppercase tracking-wider whitespace-nowrap">
              Kat Yükseklikleri
            </span>
            <span className="text-[8px] font-semibold text-brand-navy-400 mt-0.5 whitespace-nowrap">
              Her katı özelleştir
            </span>
          </div>

          {/* Divider */}
          <div className="w-px self-stretch bg-brand-sand-200/70 shrink-0" />

          {/* Floor cards — horizontal scrollable row */}
          <div className="flex items-center gap-2 overflow-x-auto flex-1 pb-0.5 no-scrollbar">
            {project.floors.length === 0 ? (
              <p className="text-[10px] text-brand-navy-400 italic">Henüz kat eklenmedi.</p>
            ) : (
              project.floors.map((floor) => (
                <div
                  key={floor.id}
                  className="flex items-center gap-2 px-2.5 py-1.5 bg-brand-sand-50/60 rounded-xl border border-brand-sand-200/50 hover:bg-brand-sand-100/60 transition-colors shrink-0"
                >
                  <div className="flex flex-col leading-none">
                    <span className="text-[10px] font-bold text-brand-navy-950 whitespace-nowrap">{floor.name}</span>
                    <span className="text-[7.5px] font-semibold text-brand-navy-400 uppercase mt-0.5">
                      {floor.isBasement ? 'Bodrum' : 'Normal'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      step="0.05"
                      min="1.5"
                      max="6.0"
                      value={floor.heightMeter ?? 3.0}
                      onChange={(e) => updateFloorHeight(floor.id, Number(e.target.value) || 3.0)}
                      className="w-12 text-[11px] font-bold text-brand-navy-950 border border-brand-sand-200 rounded-lg px-1.5 py-0.5 bg-white text-center focus:outline-none focus:ring-1 focus:ring-brand-navy-300 transition-all"
                    />
                    <span className="text-[9px] font-semibold text-brand-navy-400">m</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Hint */}
          <div className="shrink-0 hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 bg-brand-sand-50/50 border border-brand-sand-200/40 rounded-xl">
            <Info className="w-3 h-3 text-brand-navy-400 shrink-0" />
            <span className="text-[8.5px] text-brand-navy-400 whitespace-nowrap">Düzenlemek için bölüme tıklayın</span>
          </div>
        </div>
      );
    }

    // Element selected → compact horizontal form
    return (
      <div className="flex items-center gap-3 w-full min-w-0">
        {/* Element header badge */}
        <div className="shrink-0 flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full border border-black/10 shrink-0"
              style={{ backgroundColor: project.owners.find(o => o.id === selectedElement.ownerId)?.color || '#94a3b8' }}
            />
            <span className="text-[11px] font-bold text-brand-navy-950 whitespace-nowrap max-w-[100px] truncate">
              {selectedElement.name}
            </span>
          </div>
          <span className="text-[8px] text-brand-navy-400 font-semibold uppercase mt-0.5 whitespace-nowrap">
            {currentFloor?.name} • {ELEMENT_TYPE_LABELS[selectedElement.type]}
          </span>
        </div>

        <div className="w-px self-stretch bg-brand-sand-200/70 shrink-0" />

        {/* Name */}
        <div className="flex flex-col gap-0.5 shrink-0 w-32">
          <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider">Ad</label>
          <input
            type="text"
            name="name"
            value={selectedElement.name}
            onChange={handleFieldChange}
            className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-400 text-brand-navy-950 font-semibold transition-all w-full"
          />
        </div>

        {/* Type */}
        <div className="flex flex-col gap-0.5 shrink-0 w-28">
          <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider">Tip</label>
          <select
            name="type"
            value={selectedElement.type}
            onChange={handleFieldChange}
            className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-brand-sand-50/50 focus:outline-none text-brand-navy-950 font-medium cursor-pointer w-full"
          >
            {Object.entries(ELEMENT_TYPE_LABELS).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>

        {/* Owner */}
        <div className="flex flex-col gap-0.5 shrink-0 w-28">
          <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider">Hak Sahibi</label>
          <select
            name="ownerId"
            value={selectedElement.ownerId}
            onChange={handleFieldChange}
            className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-brand-sand-50/50 focus:outline-none text-brand-navy-950 font-semibold cursor-pointer w-full"
          >
            {project.owners.map((owner) => (
              <option key={owner.id} value={owner.id}>{owner.name}</option>
            ))}
          </select>
        </div>

        {/* Brüt m² */}
        <div className="flex flex-col gap-0.5 shrink-0 w-20">
          <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider">Brüt m²</label>
          <input
            type="number"
            name="grossM2"
            value={selectedElement.grossM2 || ''}
            onChange={handleFieldChange}
            className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-400 text-brand-navy-950 font-medium w-full"
          />
        </div>

        {/* Net m² */}
        <div className="flex flex-col gap-0.5 shrink-0 w-20">
          <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider">Net m²</label>
          <input
            type="number"
            name="netM2"
            value={selectedElement.netM2 || ''}
            onChange={handleFieldChange}
            className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-400 text-brand-navy-950 font-medium w-full"
          />
        </div>

        {/* Facade */}
        <div className="flex flex-col gap-0.5 shrink-0 w-28">
          <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider">Cephe</label>
          <select
            name="facade"
            value={selectedElement.facade}
            onChange={handleFieldChange}
            className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-brand-sand-50/50 focus:outline-none text-brand-navy-950 font-medium cursor-pointer w-full"
          >
            {selectedElement.facade && !['Kuzey','Güney','Doğu','Batı','Kuzey-Doğu','Kuzey-Batı','Güney-Doğu','Güney-Batı','Kuzey-Güney','Doğu-Batı'].includes(selectedElement.facade) && (
              <option value={selectedElement.facade}>{selectedElement.facade}</option>
            )}
            <option value="Kuzey">Kuzey</option>
            <option value="Güney">Güney</option>
            <option value="Doğu">Doğu</option>
            <option value="Batı">Batı</option>
            <option value="Kuzey-Doğu">Kuzey-Doğu</option>
            <option value="Kuzey-Batı">Kuzey-Batı</option>
            <option value="Güney-Doğu">Güney-Doğu</option>
            <option value="Güney-Batı">Güney-Batı</option>
            <option value="Kuzey-Güney">Kuzey-Güney</option>
            <option value="Doğu-Batı">Doğu-Batı</option>
          </select>
        </div>

        {/* Balkon */}
        <div className="flex flex-col gap-0.5 shrink-0 items-center justify-center pt-3">
          <input
            type="checkbox"
            id="hasBalcony-h"
            name="hasBalcony"
            checked={selectedElement.hasBalcony}
            onChange={handleFieldChange}
            className="w-3.5 h-3.5 accent-brand-navy-800 cursor-pointer rounded"
          />
          <label htmlFor="hasBalcony-h" className="text-[8px] font-semibold text-brand-navy-600 cursor-pointer select-none whitespace-nowrap">
            Balkon
          </label>
        </div>

        {/* Room layout — only for apartment/duplex */}
        {(selectedElement.type === 'apartment' || selectedElement.type === 'duplex') && (
          <div className="flex flex-col gap-0.5 shrink-0 w-24">
            <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider">Oda Tipi</label>
            <select
              name="roomLayout"
              value={selectedElement.roomLayout || '2+1'}
              onChange={handleFieldChange}
              className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-brand-sand-50/50 focus:outline-none text-brand-navy-950 font-medium cursor-pointer w-full"
            >
              <option value="1+0">1+0</option>
              <option value="1+1">1+1</option>
              <option value="2+1">2+1</option>
              <option value="3+1">3+1</option>
              <option value="4+1">4+1</option>
              <option value="3+2">3+2</option>
              <option value="4+2">4+2</option>
              <option value="5+1">5+1</option>
              <option value="5+2">5+2</option>
            </select>
          </div>
        )}

        <div className="w-px self-stretch bg-brand-sand-200/70 shrink-0" />

        {/* Copy floor layout — compact */}
        {otherFloors.length > 0 && (
          <div className="flex items-end gap-1 shrink-0">
            <div className="flex flex-col gap-0.5">
              <label className="text-[8px] font-bold text-brand-navy-500 uppercase tracking-wider whitespace-nowrap">Kata Kopyala</label>
              <select
                value={targetFloorId}
                onChange={(e) => setTargetFloorId(e.target.value)}
                className="text-[11px] border border-brand-sand-200 rounded-lg px-2 py-1 bg-white focus:outline-none text-brand-navy-950 cursor-pointer font-medium w-36"
              >
                <option value="">Hedef Kat...</option>
                <option value="all">Tüm Diğer Katlara</option>
                {otherFloors.map((floor) => (
                  <option key={floor.id} value={floor.id}>{floor.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleCopyFloorLayout}
              disabled={!targetFloorId}
              className="px-2 py-1 bg-brand-navy-800 hover:bg-brand-navy-950 disabled:opacity-40 text-white rounded-lg text-[10px] font-bold transition-all shrink-0"
            >
              Uygula
            </button>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-1.5 ml-auto shrink-0">
          {copySuccess && (
            <span className="flex items-center gap-1 text-emerald-700 text-[10px] font-bold bg-emerald-50 border border-emerald-100 rounded-lg px-2 py-1">
              <Check className="w-3 h-3" /> {copySuccess}
            </span>
          )}
          <button
            type="button"
            onClick={handleDuplicate}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-white hover:bg-brand-sand-50 text-brand-navy-700 text-[11px] font-semibold rounded-lg border border-brand-sand-200/70 transition-all"
            title="Kopyala"
          >
            <Copy className="w-3.5 h-3.5" />
            Kopyala
          </button>
          <button
            type="button"
            onClick={saveSelectedElement}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-brand-navy-950 hover:bg-brand-navy-900 text-white text-[11px] font-bold rounded-lg transition-all shadow-sm"
          >
            <Save className="w-3.5 h-3.5" />
            Kaydet
          </button>
          <button
            type="button"
            onClick={deleteSelectedElement}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-[11px] font-bold rounded-lg border border-red-100 transition-all"
            title="Sil"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => selectElement(null, null)}
            className="p-1.5 text-brand-navy-400 hover:text-brand-navy-950 hover:bg-brand-sand-50 rounded-lg transition-colors"
            title="Kapat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────
  // VERTICAL MODE (original)
  // ─────────────────────────────────────────────────────────
  if (!selectedElement || !selectedFloorId) {
    return (
      <div className="bg-white rounded-2xl border border-brand-sand-200/60 shadow-[0_1px_4px_rgba(15,23,42,0.025)] p-4 flex flex-col gap-4 animate-fade-in select-none">
        <div>
          <h3 className="text-[11px] font-bold font-display text-brand-navy-950 uppercase tracking-wider">
            Bina Kat Yükseklikleri
          </h3>
          <p className="text-[9px] font-semibold text-brand-navy-400 uppercase tracking-wider mt-0.5">
            Kat Yüksekliklerini Özelleştir
          </p>
        </div>

        <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
          {project.floors.map((floor) => (
            <div key={floor.id} className="flex items-center justify-between p-2 bg-brand-sand-50/50 rounded-xl border border-brand-sand-200/40 hover:bg-brand-sand-50 transition-colors">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-brand-navy-950">{floor.name}</span>
                <span className="text-[8px] font-semibold text-brand-navy-400 uppercase">
                  {floor.isBasement ? 'Bodrum Kat' : 'Normal Kat'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.05"
                  min="1.5"
                  max="6.0"
                  value={floor.heightMeter ?? 3.0}
                  onChange={(e) => updateFloorHeight(floor.id, Number(e.target.value) || 3.0)}
                  className="w-14 text-xs font-bold text-brand-navy-950 border border-brand-sand-200 rounded-lg px-1.5 py-0.5 bg-white text-center focus:outline-none focus:ring-2 focus:ring-brand-navy-200 transition-all"
                />
                <span className="text-[10px] font-semibold text-brand-navy-500">m</span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-brand-sand-50/40 border border-brand-sand-200/50 rounded-xl p-2.5 text-[9px] text-brand-navy-450 leading-normal">
          <Info className="w-3.5 h-3.5 inline mr-1 text-brand-navy-400" />
          Her katın yüksekliği kendi bağımsız değerine göre çizilir ve kat kotları buna göre otomatik hesaplanır.
        </div>

        <div className="border-t border-brand-sand-200/60 pt-3 text-center flex flex-col justify-center items-center">
          <div className="w-8 h-8 rounded-xl bg-brand-sand-50 flex items-center justify-center mb-2 border border-brand-sand-200/40">
            <Info className="w-4 h-4 text-brand-navy-400 stroke-[1.75]" />
          </div>
          <h4 className="text-[10px] font-bold font-display text-brand-navy-950 uppercase tracking-wider mb-1">
            Bölüm Düzenleme
          </h4>
          <p className="text-[9.5px] text-brand-navy-455 leading-relaxed max-w-[180px] mx-auto">
            Herhangi bir bağımsız bölümün detaylarını düzenlemek için bina şemasındaki bölüme tıklayın.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-brand-sand-200/60 shadow-[0_1px_4px_rgba(15,23,42,0.025)] p-4 relative flex flex-col gap-4 animate-fade-in">
      <button
        onClick={() => selectElement(null, null)}
        className="absolute top-4 right-4 text-brand-navy-400 hover:text-brand-navy-950 p-1 hover:bg-brand-sand-50 rounded-lg transition-colors"
        title="Kapat"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      <div>
        <h3 className="text-[11px] font-bold font-display text-brand-navy-950 uppercase tracking-wider flex items-center gap-2">
          <span
            className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
            style={{ backgroundColor: project.owners.find(o => o.id === selectedElement.ownerId)?.color || '#94a3b8' }}
          />
          {selectedElement.name}
        </h3>
        <p className="text-[9px] font-semibold text-brand-navy-400 uppercase tracking-wider mt-0.5">
          {currentFloor?.name} • {ELEMENT_TYPE_LABELS[selectedElement.type]}
        </p>
      </div>

      {copySuccess && (
        <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl p-2 text-center text-[10px] font-bold flex items-center justify-center gap-1.5 animate-fade-in">
          <Check className="w-3.5 h-3.5 stroke-[2]" />
          {copySuccess}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <div>
          <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Eleman Adı</label>
          <input
            type="text"
            name="name"
            value={selectedElement.name}
            onChange={handleFieldChange}
            className="w-full text-xs border border-brand-sand-200 rounded-xl px-3 py-2 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950 font-bold transition-all"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Tip</label>
            <select name="type" value={selectedElement.type} onChange={handleFieldChange}
              className="w-full text-xs border border-brand-sand-200 rounded-xl px-2.5 py-2 bg-brand-sand-50/50 focus:outline-none text-brand-navy-950 font-medium cursor-pointer">
              {Object.entries(ELEMENT_TYPE_LABELS).map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Hak Sahibi</label>
            <select name="ownerId" value={selectedElement.ownerId} onChange={handleFieldChange}
              className="w-full text-xs border border-brand-sand-200 rounded-xl px-2.5 py-2 bg-brand-sand-50/50 focus:outline-none text-brand-navy-950 font-semibold cursor-pointer">
              {project.owners.map((owner) => (
                <option key={owner.id} value={owner.id}>{owner.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Brüt Alan (m²)</label>
            <input type="number" name="grossM2" value={selectedElement.grossM2 || ''} onChange={handleFieldChange}
              className="w-full text-xs border border-brand-sand-200 rounded-xl px-3 py-2 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950 font-medium" />
          </div>
          <div>
            <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Net Alan (m²)</label>
            <input type="number" name="netM2" value={selectedElement.netM2 || ''} onChange={handleFieldChange}
              className="w-full text-xs border border-brand-sand-200 rounded-xl px-3 py-2 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950 font-medium" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 items-center">
          <div>
            <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Cephe</label>
            <select name="facade" value={selectedElement.facade} onChange={handleFieldChange}
              className="w-full text-xs border border-brand-sand-200 rounded-xl px-2.5 py-2 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950 font-medium cursor-pointer">
              {selectedElement.facade && !['Kuzey','Güney','Doğu','Batı','Kuzey-Doğu','Kuzey-Batı','Güney-Doğu','Güney-Batı','Kuzey-Güney','Doğu-Batı'].includes(selectedElement.facade) && (
                <option value={selectedElement.facade}>{selectedElement.facade}</option>
              )}
              <option value="Kuzey">Kuzey</option>
              <option value="Güney">Güney</option>
              <option value="Doğu">Doğu</option>
              <option value="Batı">Batı</option>
              <option value="Kuzey-Doğu">Kuzey-Doğu</option>
              <option value="Kuzey-Batı">Kuzey-Batı</option>
              <option value="Güney-Doğu">Güney-Doğu</option>
              <option value="Güney-Batı">Güney-Batı</option>
              <option value="Kuzey-Güney">Kuzey-Güney</option>
              <option value="Doğu-Batı">Doğu-Batı</option>
            </select>
          </div>
          <div className="flex items-center gap-2 mt-4 pl-1">
            <input type="checkbox" id="hasBalcony" name="hasBalcony" checked={selectedElement.hasBalcony}
              onChange={handleFieldChange}
              className="w-4 h-4 text-brand-navy-800 border-brand-sand-200 rounded-lg focus:ring-brand-navy-500 accent-brand-navy-800 cursor-pointer" />
            <label htmlFor="hasBalcony" className="text-xs font-semibold text-brand-navy-800 cursor-pointer select-none">Balkon Var</label>
          </div>
        </div>

        {(selectedElement.type === 'apartment' || selectedElement.type === 'duplex') && (
          <div>
            <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Oda Tipi / Düzeni</label>
            <select name="roomLayout" value={selectedElement.roomLayout || '2+1'} onChange={handleFieldChange}
              className="w-full text-xs border border-brand-sand-200 rounded-xl px-2.5 py-2 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950 font-medium cursor-pointer">
              <option value="1+0">1+0 (Stüdyo)</option>
              <option value="1+1">1+1</option>
              <option value="2+1">2+1</option>
              <option value="3+1">3+1</option>
              <option value="4+1">4+1</option>
              <option value="3+2">3+2 Dubleks</option>
              <option value="4+2">4+2 Dubleks</option>
              <option value="5+1">5+1</option>
              <option value="5+2">5+2</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-[9px] font-bold text-brand-navy-850 uppercase tracking-wider mb-1">Notlar</label>
          <textarea name="note" rows={2} value={selectedElement.note} onChange={handleFieldChange}
            className="w-full text-xs border border-brand-sand-200 rounded-xl p-2 bg-brand-sand-50/50 focus:outline-none focus:border-brand-navy-500 text-brand-navy-950 resize-none transition-all"
            placeholder="Müşteri talebi, ek detaylar..." />
        </div>
      </div>

      <button type="button" onClick={saveSelectedElement}
        className="w-full flex items-center justify-center gap-1.5 bg-brand-navy-950 hover:bg-brand-navy-900 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm active:scale-98">
        <Save className="w-4 h-4 stroke-[1.75]" />
        Değişiklikleri Kaydet
      </button>

      <div className="border-t border-brand-sand-200/60 my-1" />

      <div className="flex flex-col gap-2 bg-brand-sand-50/30 p-2.5 rounded-xl border border-brand-sand-200/40">
        <span className="text-[9px] font-bold text-brand-navy-450 uppercase tracking-wider block mb-1">Hızlı İşlemler</span>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={handleDuplicate}
            className="flex items-center justify-center gap-1.5 bg-white hover:bg-brand-sand-50 text-brand-navy-800 text-[11px] font-semibold py-2 rounded-xl border border-brand-sand-200/70 transition-all active:scale-98">
            <Copy className="w-3.5 h-3.5 text-brand-navy-500" />
            Kopyala
          </button>
          <button type="button" onClick={deleteSelectedElement}
            className="flex items-center justify-center gap-1.5 bg-red-50/55 hover:bg-red-50 text-red-700 text-[11px] font-bold py-2 rounded-xl border border-red-100 transition-all active:scale-98">
            <Trash2 className="w-3.5 h-3.5 text-red-500" />
            Sil
          </button>
        </div>
        {otherFloors.length > 0 && (
          <div className="mt-1 flex flex-col gap-1.5">
            <span className="text-[8px] font-bold text-brand-navy-400 uppercase tracking-wider block">Kat Planını Başka Kata Kopyala</span>
            <div className="flex gap-1.5">
              <select value={targetFloorId} onChange={(e) => setTargetFloorId(e.target.value)}
                className="flex-1 text-[11px] border border-brand-sand-200 rounded-xl px-2 py-1.5 bg-white focus:outline-none text-brand-navy-950 cursor-pointer font-medium">
                <option value="">Hedef Kat Seçin...</option>
                <option value="all">Tüm Diğer Katlara Kopyala</option>
                {otherFloors.map((floor) => (
                  <option key={floor.id} value={floor.id}>{floor.name}</option>
                ))}
              </select>
              <button type="button" onClick={handleCopyFloorLayout} disabled={!targetFloorId}
                className="px-2.5 py-1.5 bg-brand-navy-850 hover:bg-brand-navy-900 disabled:opacity-40 text-white rounded-xl text-[10px] font-bold transition-all shrink-0 flex items-center justify-center">
                Uygula
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
