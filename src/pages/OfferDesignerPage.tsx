import React, { useEffect, useState } from 'react';
import { useOfferDesignerStore } from '../store/offerDesignerStore';
import { KpiCards } from '../components/designer/KpiCards';
import { ProjectInfoForm } from '../components/designer/ProjectInfoForm';
import { ModeSelector } from '../components/designer/ModeSelector';
import { TemplatePanel } from '../components/designer/TemplatePanel';
import { OwnerPanel } from '../components/designer/OwnerPanel';
import { ElementPalette } from '../components/designer/ElementPalette';
import { SelectedElementEditor } from '../components/designer/SelectedElementEditor';
import { BuildingCanvas } from '../components/designer/BuildingCanvas';
import { FacadeCanvas } from '../components/designer/FacadeCanvas';
import { PdfPreviewModal } from '../components/designer/PdfPreviewModal';

import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { 
  ArrowLeft, FileText, RefreshCw, 
  Plus, AlertCircle, Trash2, Award, LayoutGrid, Image as ImageIcon
} from 'lucide-react';

interface OfferDesignerPageProps {
  onNavigate: (page: 'home' | 'designer' | 'profit') => void;
}

export const OfferDesignerPage: React.FC<OfferDesignerPageProps> = ({ onNavigate }) => {
  const { 
    project, 
    loading, 
    error, 
    loadProject, 
    designMode, 
    addElementToFloor,
    addElementToFloorAtIndex,
    moveElementToFloor,
    moveElementToFloorAtIndex,
    reorderElements,
    addOffer,
    updateOffer,
    deleteOffer,
    setActiveOffer,
    resetProjectState,
    saveProjectState
  } = useOfferDesignerStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isNewOfferAdding, setIsNewOfferAdding] = useState(false);
  const [newOfferName, setNewOfferName] = useState('');
  const [newOfferContractorShare, setNewOfferContractorShare] = useState(50);
  const [activeTab, setActiveTab] = useState<'section' | 'facade'>('section');
  const [activeDragType, setActiveDragType] = useState<string | null>(null);
  const [activeDragElementId, setActiveDragElementId] = useState<string | null>(null);
  const [activeDragFromFloorId, setActiveDragFromFloorId] = useState<string | null>(null);

  // Load project mock data on mount
  useEffect(() => {
    loadProject('proj_yildiz_apartmani');
  }, [loadProject]);

  // Auto-save project state to localStorage on changes to instantly update all calculations and PDF previews
  useEffect(() => {
    if (project) {
      localStorage.setItem(`kentiva_project_${project.id}`, JSON.stringify(project));
    }
  }, [project]);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-sand-50 flex flex-col justify-center items-center">
        <RefreshCw className="w-8 h-8 text-brand-navy-500 animate-spin mb-2" />
        <span className="text-xs font-semibold text-brand-navy-800">Kentiva verileri yükleniyor...</span>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-brand-sand-50 flex flex-col justify-center items-center p-4">
        <AlertCircle className="w-12 h-12 text-red-500 mb-2" />
        <h3 className="text-sm font-bold text-brand-navy-950">Bir Hata Oluştu</h3>
        <p className="text-xs text-brand-navy-500 mt-1">{error || 'Proje yüklenemedi.'}</p>
        <button 
          onClick={() => loadProject('proj_yildiz_apartmani')}
          className="mt-4 bg-brand-navy-800 text-white text-xs font-bold px-4 py-2 rounded-xl"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.fromPalette) {
      setActiveDragType(active.data.current.type as string);
      setActiveDragElementId(null);
      setActiveDragFromFloorId(null);
    } else if (active.data.current?.elementId) {
      setActiveDragElementId(active.data.current.elementId as string);
      setActiveDragFromFloorId(active.data.current.fromFloorId as string);
      setActiveDragType(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragType(null);
    setActiveDragElementId(null);
    setActiveDragFromFloorId(null);
    if (!over) return;

    const toFloorId = over.data.current?.isFloor 
      ? (over.id as string) 
      : (over.data.current?.fromFloorId as string);

    const isFromPalette = active.data.current?.fromPalette;
    const isFromFloor = active.data.current?.elementId && active.data.current?.fromFloorId;
    
    if (!toFloorId) return;

    // Determine target index inside the target floor
    let targetIndex = 0;
    const targetFloor = project?.floors.find(f => f.id === toFloorId);
    if (targetFloor) {
      if (over.data.current?.isFloor) {
        // Dropped directly on the floor container -> append to end
        targetIndex = targetFloor.elements.length;
      } else if (over.data.current?.elementId) {
        // Dropped over a specific element -> insert at its position
        const overElId = over.data.current.elementId;
        const idx = targetFloor.elements.findIndex(el => el.id === overElId);
        targetIndex = idx !== -1 ? idx : targetFloor.elements.length;
      }
    }

    if (isFromPalette) {
      const elementType = active.data.current?.type;
      addElementToFloorAtIndex(toFloorId, elementType, targetIndex);
    } else if (isFromFloor) {
      const elementId = active.data.current.elementId as string;
      const fromFloorId = active.data.current.fromFloorId as string;
      
      if (fromFloorId !== toFloorId) {
        // Drag across different floors (Requirement 7)
        moveElementToFloorAtIndex(elementId, fromFloorId, toFloorId, targetIndex);
      } else {
        // Sort/reorder within the same floor (Requirement 4)
        if (targetFloor) {
          const fromIdx = targetFloor.elements.findIndex(el => el.id === elementId);
          if (fromIdx !== -1 && fromIdx !== targetIndex) {
            const newElements = [...targetFloor.elements];
            const [moved] = newElements.splice(fromIdx, 1);
            newElements.splice(targetIndex, 0, moved);
            reorderElements(toFloorId, newElements);
          }
        }
      }
    }
  };

  const handleAddElement = (type: import('../types/project').ElementType, floorId?: string) => {
    const targetFloor = floorId 
      ? project?.floors.find(f => f.id === floorId)
      : project?.floors[0];
    if (targetFloor) {
      addElementToFloor(targetFloor.id, type);
    }
  };

  const handleAddOfferSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfferName.trim()) return;

    addOffer({
      name: newOfferName,
      contractorSharePercent: newOfferContractorShare,
      landOwnerSharePercent: 100 - newOfferContractorShare,
      note: `Hedef Paylaşım: %${newOfferContractorShare} Müteahhit / %${100 - newOfferContractorShare} Arsa Sahibi olarak planlanmıştır.`
    });

    setNewOfferName('');
    setIsNewOfferAdding(false);
  };

  const activeOffer = project.offers.find(o => o.id === project.activeOfferId) || project.offers[0];

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="min-h-screen bg-brand-sand-50 flex flex-col">
        
        {/* Header Navigation */}
        <header className="bg-white/80 backdrop-blur-md border-b border-brand-sand-200/50 px-6 py-3 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-40 shadow-[0_1px_3px_rgba(15,23,42,0.02)] no-print">
          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              onClick={() => onNavigate('home')}
              className="p-2 text-brand-navy-450 hover:text-brand-navy-950 hover:bg-brand-sand-100/65 rounded-full transition-all duration-200 hover:scale-105 active:scale-95"
              title="Ana Sayfaya Dön"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
            </button>
            
            <div className="h-6 w-[1px] bg-brand-sand-200/50 hidden sm:block mx-1" />

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm md:text-base lg:text-[17px] font-bold font-display text-brand-navy-950 tracking-tight truncate max-w-[280px] sm:max-w-md">
                  {project.name}
                </h1>
                <span className="text-[8px] font-bold bg-brand-gold-50/50 text-brand-gold-600/90 border border-brand-gold-200/30 px-1.5 py-0.5 rounded-md uppercase tracking-wider select-none shrink-0">
                  Teklif Hazırla
                </span>
              </div>
              <p className="text-[9px] md:text-[10px] text-brand-navy-400 mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                <span className="font-medium text-brand-navy-500">{project.contractorCompany}</span>
                <span className="text-brand-sand-200/80 font-light">•</span>
                <span>{project.city} / {project.district}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap sm:flex-nowrap">
            {/* Offer Alternative Selector */}
            <div className="flex items-center bg-brand-sand-50/50 hover:bg-brand-sand-100/60 border border-brand-sand-200/70 pl-2.5 pr-1.5 py-1 rounded-2xl text-[11px] md:text-xs transition-all duration-200 group shadow-sm shrink-0">
              <span className="text-[9px] font-bold text-brand-navy-400 uppercase tracking-wider mr-1 select-none">
                Teklif:
              </span>
              <select
                value={project.activeOfferId}
                onChange={(e) => setActiveOffer(e.target.value)}
                className="bg-transparent font-semibold text-brand-navy-950 pr-4 focus:outline-none border-none cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3F%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22none%22%3E%3Cpath%20d%3D%22M7%209l3%203%203-3%22%20stroke%3D%22%231d2f47%22%20stroke-width%3D%221.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.15rem_1.15rem] bg-no-repeat bg-[right_-0.45rem_center] py-0.5"
              >
                {project.offers.map((offer) => (
                  <option key={offer.id} value={offer.id} className="bg-white text-brand-navy-950 font-sans text-xs">
                    {offer.name}
                  </option>
                ))}
              </select>
              <div className="w-[1px] h-3.5 bg-brand-sand-200/80 mx-1.5" />
              <button
                onClick={() => setIsNewOfferAdding(!isNewOfferAdding)}
                className="p-1 hover:bg-brand-sand-200/50 rounded-lg text-brand-navy-500 hover:text-brand-navy-950 transition-colors"
                title="Yeni Alternatif Teklif Ekle"
              >
                <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
              </button>
            </div>

            <button
              onClick={resetProjectState}
              className="group flex items-center gap-1.5 bg-brand-sand-50/60 hover:bg-brand-sand-100/80 border border-brand-sand-200/80 text-brand-navy-600 hover:text-brand-navy-950 px-2.5 md:px-3 py-1.5 rounded-2xl text-[11px] md:text-xs font-semibold transition-all duration-200 shadow-sm shrink-0"
              title="Varsayılan duruma sıfırla"
            >
              <RefreshCw className="w-3.5 h-3.5 stroke-[1.75] group-hover:rotate-180 transition-transform duration-500 ease-out" />
              <span>Sıfırla</span>
            </button>

            <button
              onClick={() => setIsPdfModalOpen(true)}
              className="flex items-center gap-1.5 bg-brand-navy-950 hover:bg-brand-navy-900 text-white font-semibold border border-brand-navy-950/20 px-3 md:px-4 py-1.5 rounded-2xl text-[11px] md:text-xs transition-all duration-200 shadow-[0_2px_6px_rgba(29,47,71,0.15)] hover:shadow-[0_4px_12px_rgba(29,47,71,0.25)] hover:-translate-y-0.5 active:translate-y-0 shrink-0"
            >
              <FileText className="w-3.5 h-3.5 stroke-[1.75]" />
              <span>PDF Önizleme / Oluştur</span>
            </button>
          </div>
        </header>

        {/* Modal Add Offer Alternative */}
        {isNewOfferAdding && (
          <div className="bg-white border-b border-brand-sand-200 px-6 py-4 flex justify-center animate-fade-in shadow-inner no-print">
            <form onSubmit={handleAddOfferSubmit} className="flex flex-wrap items-end gap-4 max-w-3xl w-full text-xs">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-[10px] font-bold text-brand-navy-800 uppercase mb-1">Alternatif Adı</label>
                <input
                  type="text"
                  value={newOfferName}
                  onChange={(e) => setNewOfferName(e.target.value)}
                  className="w-full text-xs border border-brand-sand-200 rounded-lg p-2 bg-brand-sand-50 focus:outline-none"
                  placeholder="Örn: Teklif C (%43 / %57)"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-brand-navy-800 uppercase mb-1">
                  Müteahhit Payı: %{newOfferContractorShare}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="10"
                    max="90"
                    value={newOfferContractorShare}
                    onChange={(e) => setNewOfferContractorShare(Number(e.target.value))}
                    className="w-32 accent-brand-navy-800"
                  />
                  <span className="font-bold text-brand-navy-950">% {100 - newOfferContractorShare} (Arsa Sahibi)</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsNewOfferAdding(false)}
                  className="px-3 py-2 bg-brand-sand-100 hover:bg-brand-sand-200 text-brand-navy-800 font-bold rounded-lg"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-navy-800 hover:bg-brand-navy-950 text-white font-bold rounded-lg"
                >
                  Alternatif Ekle
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Workspace Body */}
        <div className="flex-1 max-w-[1600px] w-full mx-auto px-6 py-6 flex flex-col no-print">
          
          {/* KPI Dashboard */}
          <KpiCards />

          {/* Project Details Forms */}
          <ProjectInfoForm />

          {/* Mode Selector Tab */}
          <ModeSelector />

          {/* Live Manual Share Ratio Overrider Card */}
          <div className="bg-brand-gold-50/50 border border-brand-gold-200 rounded-2xl p-4 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-brand-gold-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-brand-navy-950 font-display uppercase tracking-wider">
                  Alternatif Paylaşım Oranlarını Özelleştir
                </h4>
                <p className="text-[10px] text-brand-navy-600 mt-0.5">
                  Seçili {activeOffer.name} alternatifi için hedeflenen sözleşme oranlarını buradan manuel olarak güncelleyebilirsiniz.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0 text-xs w-full md:w-auto">
              <div className="flex items-center gap-2 flex-1 md:flex-none">
                <span className="font-medium text-brand-navy-500">Müt. %:</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={activeOffer.contractorSharePercent}
                  onChange={(e) => updateOffer({
                    ...activeOffer,
                    contractorSharePercent: Number(e.target.value) || 0,
                    landOwnerSharePercent: 100 - (Number(e.target.value) || 0)
                  })}
                  className="w-14 text-center text-xs border border-brand-sand-200 rounded-lg p-1 bg-white font-bold"
                />
              </div>
              <div className="flex items-center gap-2 flex-1 md:flex-none">
                <span className="font-medium text-brand-navy-500">Arsa Sahibi %:</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={activeOffer.landOwnerSharePercent}
                  onChange={(e) => updateOffer({
                    ...activeOffer,
                    landOwnerSharePercent: Number(e.target.value) || 0,
                    contractorSharePercent: 100 - (Number(e.target.value) || 0)
                  })}
                  className="w-14 text-center text-xs border border-brand-sand-200 rounded-lg p-1 bg-white font-bold"
                />
              </div>
              {project.offers.length > 1 && (
                <button
                  type="button"
                  onClick={() => deleteOffer(activeOffer.id)}
                  className="p-1.5 text-brand-navy-450 hover:text-red-500 rounded-lg hover:bg-red-50"
                  title="Seçili Alternatifi Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* HORIZONTAL TOP CARDS: Templates & Stakeholders */}
          <div className="space-y-6 mb-6">
            {/* 1. Hazır Şablonlar */}
            {designMode === 'template' ? (
              <div className="bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-4">
                <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-wider mb-3">
                  Hazır Şablonlar
                </h3>
                <TemplatePanel />
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-4 text-center text-brand-navy-500">
                <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-wider mb-2">
                  Serbest Tasarım Aktif
                </h3>
                <p className="text-[10px] leading-relaxed">
                  Şu an serbest tasarım modundasınız. Sağ taraftaki eleman paletinden dilediğiniz bağımsız bölümü sürükleyip katlara bırakarak binanızı tamamen özelleştirebilirsiniz.
                  <button
                    onClick={() => useOfferDesignerStore.setState({ designMode: 'template' })}
                    className="ml-2 font-bold text-brand-navy-800 hover:underline"
                  >
                    Şablon seçimine geri dön
                  </button>
                </p>
              </div>
            )}

            {/* 2. Hak Sahipleri */}
            <OwnerPanel />
          </div>

          {activeTab === 'facade' ? (
            /* ── CEPHE ÖNİZLEME: FacadeCanvas kendi iç kolonlarını yönetiyor ── */
            <div className="flex flex-col gap-4">
              {/* Tabs */}
              <div className="flex items-center justify-center">
                <div className="bg-white border border-brand-sand-200 rounded-xl p-1 flex shadow-sm">
                  <button
                    onClick={() => setActiveTab('section')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all text-brand-navy-500 hover:text-brand-navy-900 hover:bg-brand-sand-50"
                  >
                    <LayoutGrid className="w-4 h-4" />
                    Şematik Kesit
                  </button>
                  <button
                    onClick={() => setActiveTab('facade')}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-brand-navy-950 text-white shadow"
                  >
                    <ImageIcon className="w-4 h-4" />
                    Cephe Önizleme
                  </button>
                </div>
              </div>
              {/* Full-width facade card */}
              <div className="bg-white rounded-2xl border border-brand-sand-200/50 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.06)] p-5 min-h-[680px]">
                <FacadeCanvas />
              </div>
            </div>
          ) : (
            /* ── ŞEMATİK KESİT: 3 kolonlu yerleşim ── */
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-6 items-start">

              {/* COLUMN 1: LEFT PANEL (Sol Panel) */}
              <div className="order-2 lg:order-1">
                <ElementPalette onAddElement={handleAddElement} />
              </div>

              {/* COLUMN 2: MIDDLE AREA (Orta Alan — Pafta) */}
              <div className="order-1 lg:order-2 flex flex-col gap-4">
                {/* Centered Top Tab Navigation */}
                <div className="flex items-center justify-center">
                  <div className="bg-white border border-brand-sand-200 rounded-xl p-1 flex shadow-sm">
                    <button
                      onClick={() => setActiveTab('section')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all bg-brand-navy-950 text-white shadow"
                    >
                      <LayoutGrid className="w-4 h-4" />
                      Şematik Kesit
                    </button>
                    <button
                      onClick={() => setActiveTab('facade')}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all text-brand-navy-500 hover:text-brand-navy-900 hover:bg-brand-sand-50"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Cephe Önizleme
                    </button>
                  </div>
                </div>

                {/* Large Premium White Canvas Card (Pafta Hissi) */}
                <div className="bg-white rounded-2xl border border-brand-sand-200/50 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.06)] p-5 min-h-[720px] flex flex-col justify-start items-stretch overflow-hidden">
                  <BuildingCanvas />
                </div>
              </div>

              {/* COLUMN 3: RIGHT PANEL (Sağ Panel) */}
              <div className="order-3 lg:order-3">
                <SelectedElementEditor />
              </div>

            </div>
          )}

        </div>

        {/* Modal: A4 Multi-page Proposal Review */}
        <PdfPreviewModal 
          isOpen={isPdfModalOpen} 
          onClose={() => setIsPdfModalOpen(false)} 
        />

        {/* Premium Drag Overlay (Requirement 10) */}
        <DragOverlay>
          {activeDragType ? (
            <div className="bg-white/90 backdrop-blur-md rounded-2xl border border-violet-200 shadow-[0_15px_30px_rgba(109,40,217,0.18)] px-5 py-3.5 flex items-center gap-3.5 scale-105 rotate-1 opacity-90 cursor-grabbing animate-pulse">
              <div className="p-2 bg-violet-50 text-violet-750 rounded-xl">
                <Plus className="w-4 h-4 stroke-[2]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-violet-600 uppercase tracking-widest leading-none mb-0.5">Yeni Bölüm Ekle</span>
                <span className="text-xs font-bold text-brand-navy-950">
                  {activeDragType === 'apartment' ? 'Daire' : 
                   activeDragType === 'shop' ? 'Dükkan' : 
                   activeDragType === 'office' ? 'Ofis' : 
                   activeDragType === 'duplex' ? 'Dubleks' : 
                   activeDragType === 'penthouse' ? 'Çatı Piyesi' : 
                   activeDragType === 'terrace' ? 'Teras' : 
                   activeDragType === 'balcony' ? 'Balkon' : 
                   activeDragType === 'warehouse' ? 'Depo' : 
                   activeDragType === 'stairs' ? 'Merdiven' : 
                   activeDragType === 'elevator' ? 'Asansör' : 
                   activeDragType === 'parking' ? 'Otopark' : 
                   activeDragType === 'shelter' ? 'Sığınak' : 
                   activeDragType === 'technical' ? 'Teknik Alan' : 'Bina Elemanı'}
                </span>
              </div>
            </div>
          ) : activeDragElementId ? (() => {
            // Find active element details
            let dragEl: any = null;
            let dragFloor: any = null;
            for (const floor of project.floors) {
              const el = floor.elements.find(e => e.id === activeDragElementId);
              if (el) {
                dragEl = el;
                dragFloor = floor;
                break;
              }
            }
            if (!dragEl) return null;
            const owner = project.owners.find(o => o.id === dragEl.ownerId);

            return (
              <div 
                className="w-48 bg-white/95 backdrop-blur-md rounded-2xl border border-brand-sand-300 shadow-[0_20px_40px_rgba(29,47,71,0.18)] p-3.5 flex flex-col justify-between scale-105 -rotate-1 opacity-95 cursor-grabbing"
                style={{
                  borderTop: owner ? `3px solid ${owner.color}` : '1px solid #e2e8f0'
                }}
              >
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-brand-navy-950 truncate max-w-[110px]">{dragEl.name}</span>
                  <span className="text-[8px] font-bold text-brand-navy-450 bg-brand-sand-50 px-1 py-0.5 rounded uppercase">{dragFloor.name.split(' ')[0]} Kat</span>
                </div>
                <div className="flex justify-between items-end mt-3">
                  <span className="text-[9px] font-bold text-brand-navy-700 bg-brand-sand-100/70 px-1.5 py-0.5 rounded-lg">{dragEl.grossM2} m²</span>
                  <span className="text-[8px] font-bold text-brand-navy-400 uppercase tracking-wide">Taşı / Sırala</span>
                </div>
              </div>
            );
          })() : null}
        </DragOverlay>

      </div>
    </DndContext>
  );
};
