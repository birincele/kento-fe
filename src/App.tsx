<<<<<<< HEAD
import React, { useState, useEffect } from "react";
import { Project, Floor, Unit } from "./types/project";
import { getDemoProject, generateProjectFromTemplate, generateFloorsFromTemplate, generateId, createUnits } from "./utils/templates";
import { calculateProjectStats } from "./utils/calculations";
import { ProjectSettingsPanel } from "./components/ProjectSettingsPanel";
import { SummaryCards } from "./components/SummaryCards";
import { BuildingCanvas } from "./components/BuildingCanvas";
import { UnitEditorPanel } from "./components/UnitEditorPanel";
import { OfferPreview } from "./components/OfferPreview";
import { Save, RotateCcw, Building2, CheckCircle2 } from "lucide-react";

const LOCAL_STORAGE_KEY = "kentiva_active_project";

const App: React.FC = () => {
  // Main Project State
  const [project, setProject] = useState<Project>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse local storage, loading demo data instead", e);
      }
    }
    return getDemoProject();
  });

  // Selection states
  const [selectedFloorId, setSelectedFloorId] = useState<string | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Sync to local storage on change
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(project));
  }, [project]);

  // Show status toasts
  const triggerNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  // ----------------------------------------------------
  // Handlers
  // ----------------------------------------------------

  const handleUpdateProjectMeta = (fields: Partial<Project>) => {
    setProject((prev) => ({
      ...prev,
      ...fields,
    }));
  };

  const handleTemplateChange = (templateId: string) => {
    const freshTemplate = generateProjectFromTemplate(templateId);
    setProject((prev) => ({
      ...prev,
      templateType: templateId,
      floors: freshTemplate.floors,
    }));
    setSelectedFloorId(null);
    setSelectedUnitId(null);
    triggerNotification("Bina şablonu ve kat yerleşimleri güncellendi!");
  };

  const handleSelectFloor = (floorId: string) => {
    setSelectedFloorId(floorId);
    // Automatically select first unit of that floor for fast editing
    const floor = project.floors.find((f) => f.id === floorId);
    if (floor && floor.units.length > 0) {
      setSelectedUnitId(floor.units[0].id);
    } else {
      setSelectedUnitId(null);
    }
  };

  const handleSelectUnit = (unitId: string, floorId: string) => {
    setSelectedUnitId(unitId);
    setSelectedFloorId(floorId);
  };

  const handleUpdateUnit = (unitId: string, fields: Partial<Unit>) => {
    setProject((prev) => {
      const updatedFloors = prev.floors.map((floor) => {
        const updatedUnits = floor.units.map((unit) => {
          if (unit.id === unitId) {
            return { ...unit, ...fields };
          }
          return unit;
        });
        return { ...floor, units: updatedUnits };
      });
      return { ...prev, floors: updatedFloors };
    });
  };

  const handleAddFloor = () => {
    const maxOrder = project.floors.length > 0
      ? Math.max(...project.floors.map((f) => f.order))
      : -1;

    const newOrder = maxOrder + 1;
    const newFloorId = `floor-${generateId()}`;

    // Determine unit parameters based on current template choice
    let unitCount = 2;
    let defaultType: "apartment" | "shop" | "roof" | "storage" = "apartment";
    
    if (project.templateType === "kata_3") {
      unitCount = 3;
    }
    
    // Naming logic based on order
    let name = `${newOrder}. Normal Kat`;
    if (newOrder === 0) {
      name = "Zemin Kat";
      if (project.templateType === "dukkan_ust_2") {
        defaultType = "shop";
      }
    } else if (newOrder < 0) {
      name = `${Math.abs(newOrder)}. Bodrum Kat`;
    }

    const newFloor: Floor = {
      id: newFloorId,
      name,
      order: newOrder,
      units: createUnits(newOrder, unitCount, defaultType, newOrder * 10 + 1, 100),
    };

    setProject((prev) => ({
      ...prev,
      floors: [...prev.floors, newFloor],
    }));
    setSelectedFloorId(newFloorId);
    triggerNotification("Yeni kat başarıyla bina tepesine eklendi!");
  };

  const handleCopyFloor = (floorId: string) => {
    const sourceFloor = project.floors.find((f) => f.id === floorId);
    if (!sourceFloor) return;

    const newFloorId = `floor-${generateId()}`;
    const newOrder = sourceFloor.order + 1;

    // Create duplicated units with fresh unique IDs to prevent state leakage
    const duplicatedUnits = sourceFloor.units.map((u) => ({
      ...u,
      id: `unit-${generateId()}`,
      no: `${u.no}A`, // Appending A suffix to represent duplicate section
    }));

    // Adjust all orders above source floor upwards by 1
    const adjustedFloors = project.floors.map((floor) => {
      if (floor.order > sourceFloor.order) {
        return { ...floor, order: floor.order + 1 };
      }
      return floor;
    });

    const copiedFloor: Floor = {
      id: newFloorId,
      name: `${sourceFloor.name} (Kopya)`,
      order: newOrder,
      units: duplicatedUnits,
    };

    setProject((prev) => ({
      ...prev,
      floors: [...adjustedFloors, copiedFloor],
    }));
    setSelectedFloorId(newFloorId);
    triggerNotification("Seçili katın kopyası bir üst kata eklendi!");
  };

  const handleDeleteFloor = (floorId: string) => {
    if (project.floors.length <= 1) {
      triggerNotification("Binada en az 1 kat kalmalıdır!");
      return;
    }

    const remainingFloors = project.floors.filter((f) => f.id !== floorId);
    
    // Sort and re-align floor order sequence to fill the deleted floor's gap
    const sortedRemaining = [...remainingFloors].sort((a, b) => a.order - b.order);
    const alignedFloors = sortedRemaining.map((floor, idx) => ({
      ...floor,
      order: idx, // Sequence: 0, 1, 2...
    }));

    setProject((prev) => ({
      ...prev,
      floors: alignedFloors,
    }));
    setSelectedFloorId(null);
    setSelectedUnitId(null);
    triggerNotification("Kat silindi, kat yükseklikleri yeniden dengelendi!");
  };

  const handleUpdateFloorUnitsCount = (floorId: string, count: number) => {
    setProject((prev) => {
      const updatedFloors = prev.floors.map((floor) => {
        if (floor.id !== floorId) return floor;
        
        const currentCount = floor.units.length;
        if (currentCount === count) return floor;
        
        let newUnits = [...floor.units];
        if (count > currentCount) {
          const diff = count - currentCount;
          const lastUnitNo = currentCount > 0 
            ? Math.max(...floor.units.map(u => Number(u.no) || 0)) 
            : floor.order * 10;
          
          const defaultType: "apartment" | "shop" | "roof" | "storage" | "office" = 
            floor.order === 3 
              ? "roof" 
              : floor.order === 0 
                ? "shop" 
                : floor.order < 0 
                  ? "storage" 
                  : "apartment";

          const addedUnits = Array.from({ length: diff }, (_, i) => {
            const unitNo = lastUnitNo + i + 1;
            const owner = (unitNo % 2 === 0) ? "landowner" : "contractor";
            return {
              id: `unit-${generateId()}`,
              no: String(unitNo),
              type: defaultType,
              area: 100,
              owner
            };
          });
          newUnits = [...newUnits, ...addedUnits];
        } else {
          newUnits = newUnits.slice(0, count);
        }
        
        return {
          ...floor,
          units: newUnits
        };
      });
      
      return {
        ...prev,
        floors: updatedFloors
      };
    });
  };


  const handleResetToDemo = () => {
    if (window.confirm("Projeyi sıfırlamak ve demo verileri yüklemek istediğinize emin misiniz?")) {
      setProject(getDemoProject());
      setSelectedFloorId(null);
      setSelectedUnitId(null);
      triggerNotification("Demo verileri başarıyla geri yüklendi!");
    }
  };

  const handleManualSave = () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(project));
    triggerNotification("Proje değişiklikleri tarayıcı hafızasına (LocalStorage) kaydedildi!");
  };

  // ----------------------------------------------------
  // Statistics and helper models
  // ----------------------------------------------------
  const stats = calculateProjectStats(project);

  // Retrieve selected Unit and Floor Name
  const selectedUnit = project.floors
    .flatMap((f) => f.units)
    .find((u) => u.id === selectedUnitId) || null;

  const selectedFloorName = selectedUnitId
    ? project.floors.find((f) => f.units.some((u) => u.id === selectedUnitId))?.name || null
    : null;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col antialiased">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 flex items-center space-x-2 bg-indigo-600 border border-indigo-400 text-white font-bold text-sm px-4 py-3 rounded-xl shadow-xl shadow-indigo-600/20 animate-fade-in no-print">
          <CheckCircle2 size={16} />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Header / Navigation */}
      <header className="bg-slate-950/80 border-b border-slate-800 backdrop-blur-md px-6 py-4 sticky top-0 z-30 no-print flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Building2 size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center">
              Kentiva
              <span className="ml-2 text-[10px] bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-extrabold px-1.5 py-0.5 rounded-full uppercase">
                MVP
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-medium">Kentsel Dönüşüm Müteahhit Teklif Platformu</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleResetToDemo}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 px-3 py-2 rounded-xl font-bold text-xs transition-colors"
          >
            <RotateCcw size={14} />
            <span>Demoyu Yükle</span>
          </button>
          
          <button
            onClick={handleManualSave}
            className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl font-bold text-xs transition-all shadow-md shadow-indigo-600/10"
          >
            <Save size={14} />
            <span>Kaydet</span>
          </button>
        </div>
      </header>

      {/* Main Layout Area */}
      <main className="flex-1 max-w-8xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Statistics Widgets Row */}
        <div className="no-print">
          <SummaryCards stats={stats} />
        </div>

        {/* Dashboard 3-Column Split Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start no-print">
          
          {/* Left: Project Settings Sidebar */}
          <div className="lg:col-span-3">
            <ProjectSettingsPanel
              project={project}
              selectedFloorId={selectedFloorId}
              onUpdateProject={handleUpdateProjectMeta}
              onTemplateChange={handleTemplateChange}
              onSelectFloor={handleSelectFloor}
              onAddFloor={handleAddFloor}
              onCopyFloor={handleCopyFloor}
              onDeleteFloor={handleDeleteFloor}
              onUpdateFloorUnitsCount={handleUpdateFloorUnitsCount}
            />
          </div>

          {/* Center: Dynamic Interactive SVG Building Canvas */}
          <div className="lg:col-span-6">
            <BuildingCanvas
              project={project}
              selectedUnitId={selectedUnitId}
              onSelectUnit={handleSelectUnit}
            />
          </div>

          {/* Right: Selected Unit Editor Panel */}
          <div className="lg:col-span-3">
            <UnitEditorPanel
              selectedUnit={selectedUnit}
              selectedFloorName={selectedFloorName}
              onUpdateUnit={handleUpdateUnit}
            />
          </div>

        </div>

        {/* PDF Proposal Preview Sheet (Full Width at bottom) */}
        <div className="pt-6 border-t border-slate-800">
          <OfferPreview project={project} stats={stats} />
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800/60 py-6 text-center text-xs text-slate-500 no-print mt-12">
        <p>© 2026 Kentiva Proje Geliştirme Sistemleri. Tüm hakları saklıdır.</p>
        <p className="mt-1 text-[10px] text-slate-650">Gelişmiş kentsel dönüşüm fizibilite ve A4 teklif üretici.</p>
      </footer>

    </div>
=======
import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomePage } from './pages/HomePage';
import { OfferDesignerPage } from './pages/OfferDesignerPage';
import { ProfitAnalysisPage } from './pages/ProfitAnalysisPage';
import { LoginPage } from './pages/LoginPage';

// Create TanStack Query client for future Spring Boot REST API integration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

type AppPage = 'home' | 'designer' | 'profit';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('kentiva_auth') === 'true';
  });
  const [currentPage, setCurrentPage] = useState<AppPage>('home');

  const handleNavigate = (page: AppPage) => {
    setCurrentPage(page);
    // Smooth scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    sessionStorage.removeItem('kentiva_auth');
    setIsAuthenticated(false);
    setCurrentPage('home');
  };

  return (
    <QueryClientProvider client={queryClient}>
      {!isAuthenticated ? (
        <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />
      ) : currentPage === 'home' ? (
        <HomePage onNavigate={handleNavigate} onLogout={handleLogout} />
      ) : currentPage === 'designer' ? (
        <OfferDesignerPage onNavigate={handleNavigate} onLogout={handleLogout} />
      ) : (
        <ProfitAnalysisPage onNavigate={handleNavigate} onLogout={handleLogout} />
      )}
    </QueryClientProvider>
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
  );
};

export default App;
<<<<<<< HEAD

/**
 * -----------------------------------------------------------------------------
 * N8N WEBHOOK INTEGRATION PAYLOAD SPECIFICATION
 * -----------------------------------------------------------------------------
 *
 * This system is fully architected to support direct webhooks pushing current state
 * to n8n triggers (e.g. for generating advanced Excel sheets, contract PDFs, or emails).
 *
 * Webhook URL: POST https://your-n8n-instance.com/webhook/kentiva-proposal
 * Header: Content-Type: application/json
 * 
 * MOCK JSON PAYLOAD STRUCTURE TRANSMITTED ON EXPORT:
 * 
 * {
 *   "event": "PROPOSAL_CREATED",
 *   "timestamp": "2026-05-18T00:56:00.000Z",
 *   "projectId": "demo-project-id",
 *   "projectName": "Kentiva Örnek Kentsel Dönüşüm Projesi",
 *   "company": {
 *     "name": "Demo İnşaat Ltd. Şti.",
 *     "logoUrl": "https://images.unsplash.com/photo-1545235617-9465d2a55698?w=200&auto=format&fit=crop&q=60"
 *   },
 *   "stakeholders": {
 *     "landownerName": "Ahmet Yılmaz & Hissedarları",
 *     "contractorName": "Seçkin Yapı A.Ş."
 *   },
 *   "blueprintTemplate": "kata_2",
 *   "metrics": {
 *     "totalConstructionAreaSqM": 550.0,
 *     "landownerTotalAreaSqM": 275.0,
 *     "contractorTotalAreaSqM": 275.0,
 *     "landownerRatioPercent": 50.0,
 *     "contractorRatioPercent": 50.0,
 *     "totalIndependentUnitsCount": 8
 *   },
 *   "buildingLayout": [
 *     {
 *       "floorName": "Çatı Katı",
 *       "floorOrder": 3,
 *       "units": [
 *         {
 *           "unitId": "unit-7",
 *           "unitNo": "7",
 *           "type": "roof",
 *           "areaSqM": 85,
 *           "owner": "landowner"
 *         },
 *         {
 *           "unitId": "unit-8",
 *           "unitNo": "8",
 *           "type": "roof",
 *           "areaSqM": 85,
 *           "owner": "contractor"
 *         }
 *       ]
 *     },
 *     {
 *       "floorName": "2. Normal Kat",
 *       "floorOrder": 2,
 *       "units": [
 *         {
 *           "unitId": "unit-5",
 *           "unitNo": "5",
 *           "type": "apartment",
 *           "areaSqM": 115,
 *           "owner": "contractor"
 *         },
 *         {
 *           "unitId": "unit-6",
 *           "unitNo": "6",
 *           "type": "apartment",
 *           "areaSqM": 115,
 *           "owner": "landowner"
 *         }
 *       ]
 *     },
 *     {
 *       "floorName": "1. Normal Kat",
 *       "floorOrder": 1,
 *       "units": [
 *         {
 *           "unitId": "unit-3",
 *           "unitNo": "3",
 *           "type": "apartment",
 *           "areaSqM": 115,
 *           "owner": "landowner"
 *         },
 *         {
 *           "unitId": "unit-4",
 *           "unitNo": "4",
 *           "type": "apartment",
 *           "areaSqM": 115,
 *           "owner": "contractor"
 *         }
 *       ]
 *     },
 *     {
 *       "floorName": "Zemin Kat",
 *       "floorOrder": 0,
 *       "units": [
 *         {
 *           "unitId": "unit-1",
 *           "unitNo": "1",
 *           "type": "shop",
 *           "areaSqM": 130,
 *           "owner": "landowner"
 *         },
 *         {
 *           "unitId": "unit-2",
 *           "unitNo": "2",
 *           "type": "shop",
 *           "areaSqM": 130,
 *           "owner": "contractor"
 *         }
 *       ]
 *     }
 *   ]
 * }
 */
=======
>>>>>>> 38c1e147d611755ffa077acb9b72a4b2091a3065
