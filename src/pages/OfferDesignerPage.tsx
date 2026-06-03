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

import { PdfPreviewModal } from '../components/designer/PdfPreviewModal';

import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { 
  ArrowLeft, FileText, RefreshCw, 
  Plus, AlertCircle, Trash2, Award, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

interface OfferDesignerPageProps {
  onNavigate: (page: 'home' | 'designer' | 'profit') => void;
  onLogout?: () => void;
}

export const OfferDesignerPage: React.FC<OfferDesignerPageProps> = ({ onNavigate, onLogout }) => {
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
  const [isPaletteOpen, setIsPaletteOpen] = useState(true);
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

    // Retrieve floorId and blockId from the droppable block area target
    const toFloorId = over.data.current?.floorId as string;
    const targetBlockId = over.data.current?.blockId as string;

    const isFromPalette = active.data.current?.fromPalette;
    const isFromFloor = active.data.current?.elementId && active.data.current?.fromFloorId;
    
    if (!toFloorId) return;

    // Determine target index inside the target floor
    let targetIndex = 0;
    const targetFloor = project?.floors.find(f => f.id === toFloorId);
    if (targetFloor) {
      // In multi-block setups, we filter elements on target floor belonging to targetBlockId
      const blockElements = targetFloor.elements.filter(el => {
        if (el.blockId === targetBlockId) return true;
        if (targetFloor.isBasement || targetFloor.level < 0) return true; // shared basement has all elements
        const firstBlockId = project?.blocks?.[0]?.id;
        if ((!el.blockId || el.blockId === firstBlockId) && targetBlockId === firstBlockId) return true;
        return false;
      });
      targetIndex = blockElements.length;
    }

    if (isFromPalette) {
      const elementType = active.data.current?.type;
      addElementToFloorAtIndex(toFloorId, elementType, targetIndex, targetBlockId);
    } else if (isFromFloor) {
      const elementId = active.data.current.elementId as string;
      const fromFloorId = active.data.current.fromFloorId as string;
      const currentBlockId = active.data.current.element?.blockId as string;
      
      if (fromFloorId !== toFloorId || currentBlockId !== targetBlockId) {
        // Drag across different floors or different blocks
        moveElementToFloorAtIndex(elementId, fromFloorId, toFloorId, targetIndex, targetBlockId);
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

            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 bg-white hover:bg-red-50 text-slate-500 hover:text-red-750 border border-slate-200 hover:border-red-200 px-3 py-1.5 rounded-2xl text-[11px] md:text-xs font-bold transition-all duration-200 shadow-sm shrink-0 cursor-pointer active:scale-95"
                title="Sistemden Çıkış Yap"
              >
                <span>Çıkış Yap</span>
              </button>
            )}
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



          {/* HORIZONTAL TOP CARDS: Templates & Stakeholders */}
          <div className="space-y-6 mb-6">
            {/* 1. Hazır Şablonlar */}
            {designMode === 'template' && (
              <div className="bg-white rounded-2xl border border-brand-sand-200 shadow-premium p-4">
                <h3 className="text-xs font-bold font-display text-brand-navy-950 uppercase tracking-wider mb-3">
                  Hazır Şablonlar
                </h3>
                <TemplatePanel />
              </div>
            )}

            {/* 2. Hak Sahipleri */}
            <OwnerPanel />
          </div>

          {/* ── ÜST PANEL: Yatay Kat / Eleman Editörü ── */}
          <div className="bg-white rounded-2xl border border-brand-sand-200/50 shadow-[0_2px_8px_-1px_rgba(15,23,42,0.04)] px-4 py-3 overflow-x-auto mb-6">
            <SelectedElementEditor isHorizontal />
          </div>

          {/* ── ALT ALAN: Collapsible Palet + Canvas ── */}
          <div className="flex gap-4 items-start">

            {/* SOL: Collapsible Element Palette */}
            <div className={`flex flex-col shrink-0 transition-all duration-200 ${
              isPaletteOpen ? 'w-[200px]' : 'w-9'
            }`}>

              {isPaletteOpen ? (
                /* Palet açık: kart içinde başlık + kapat butonu + içerik */
                <div className="bg-white rounded-2xl border border-brand-sand-200/50 shadow-[0_1px_4px_rgba(15,23,42,0.025)] overflow-hidden">
                  {/* Kart başlığı + kapat butonu — tek satır */}
                  <div className="flex items-center justify-between px-3 py-2 border-b border-brand-sand-200/50">
                    <span className="text-[10px] font-bold text-brand-navy-950 uppercase tracking-wider select-none">
                      Bina Elemanları
                    </span>
                    <button
                      onClick={() => setIsPaletteOpen(false)}
                      className="p-1 text-brand-navy-400 hover:text-brand-navy-950 hover:bg-brand-sand-50 rounded-lg transition-colors"
                      title="Paleti Kapat"
                    >
                      <PanelLeftClose className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-3">
                    <ElementPalette onAddElement={handleAddElement} />
                  </div>
                </div>
              ) : (
                /* Palet kapalı: dar dikey şerit */
                <button
                  onClick={() => setIsPaletteOpen(true)}
                  className="flex flex-col items-center justify-start gap-2 w-full pt-3 pb-4 rounded-2xl border border-brand-sand-200/70 bg-white shadow-sm text-brand-navy-500 hover:text-brand-navy-950 hover:bg-brand-sand-50 transition-all"
                  title="Paleti Aç"
                >
                  <PanelLeftOpen className="w-3.5 h-3.5 shrink-0" />
                  <span
                    className="text-[8.5px] font-bold uppercase tracking-widest"
                    style={{ writingMode: 'vertical-rl', textOrientation: 'mixed', transform: 'rotate(180deg)' }}
                  >
                    Bina Elemanları
                  </span>
                </button>
              )}
            </div>

            {/* SAĞ: Canvas — kalan alanın tamamını kaplar */}
            <div className="flex-1 min-w-0">
              <div className="bg-white rounded-2xl border border-brand-sand-200/50 shadow-[0_4px_20px_-2px_rgba(15,23,42,0.06)] p-5 min-h-[720px] flex flex-col justify-start items-stretch overflow-hidden">
                <BuildingCanvas />
              </div>
            </div>

          </div>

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
