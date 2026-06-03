import { Project, Owner, Floor, BuildingElement } from '../types/project';

// Initial Mock Data representing a realistic urban transformation project in Kadikoy, Istanbul
const MOCK_PROJECT: Project = {
  id: 'proj_yildiz_apartmani',
  name: 'Yıldız Apartmanı Kentsel Dönüşüm Projesi',
  city: 'İstanbul',
  district: 'Kadıköy',
  blockNo: '1042',
  sheetNo: 'F22-C',
  parcelNo: '18',
  landArea: 850,
  contractorCompany: 'Kent Yapı İnşaat A.Ş.',
  date: new Date().toISOString().split('T')[0],
  zoningInfo: {
    emsal: '2.50',
    taks: '0.35',
    katAdedi: '6',
    yapiNizami: 'Ayrık Nizam',
    cekmeMesafeleri: 'Ön: 5m, Yan: 3m, Arka: 4m',
    imarNotu: 'Zemin kat ticaret imarlı olup dükkan yapılabilir. Üst katlar konut niteliğindedir. Otopark bodrum katta çözülecektir.',
  },
  activeOfferId: 'offer_a',
  offers: [
    {
      id: 'offer_a',
      name: 'Teklif A (%45 Müteahhit / %55 Arsa Sahipleri)',
      contractorSharePercent: 45,
      landOwnerSharePercent: 55,
      note: 'Standart kat karşılığı teklifimiz. A sınıfı malzeme ve asansörlü, kapalı otoparklı proje teslimi.'
    },
    {
      id: 'offer_b',
      name: 'Teklif B (%40 Müteahhit / %60 Arsa Sahipleri - Premium)',
      contractorSharePercent: 40,
      landOwnerSharePercent: 60,
      note: 'Dubleks dairelerin tamamı arsa sahiplerine verilmiştir. İnşaat süresi 18 aydır.'
    }
  ],
  owners: [
    {
      id: 'owner-contractor',
      name: 'Müteahhit',
      type: 'contractor',
      color: '#1e3a8a' // Soft Lacivert (Tailwind blue-900)
    },
    {
      id: 'owner-landowner-1',
      name: 'Arsa Sahibi',
      type: 'landowner',
      color: '#d97706' // Altın/Amber (Tailwind amber-600)
    },
    {
      id: 'owner-common',
      name: 'Ortak Kullanım Alanı',
      type: 'common',
      color: '#94a3b8' // Slate (Tailwind slate-400)
    }
  ],
  floors: [
    {
      id: 'floor_b1',
      name: '1. Bodrum Kat',
      level: -1,
      isBasement: true,
      heightMeter: 3.20,
      elements: [
        {
          id: 'el_b1_otopark',
          name: 'Kapalı Otopark',
          type: 'parking',
          grossM2: 240,
          netM2: 200,
          facade: 'Bodrum',
          ownerId: 'owner-common',
          hasBalcony: false,
          note: 'Tüm daireler için 1er araçlık otopark yeri ayrılmıştır.',
          order: 1
        },
        {
          id: 'el_b1_siginak',
          name: 'Sığınak & Ortak Alan',
          type: 'shelter',
          grossM2: 60,
          netM2: 50,
          facade: 'Bodrum',
          ownerId: 'owner-common',
          hasBalcony: false,
          note: 'Yasal sığınak alanı.',
          order: 2
        }
      ]
    },
    {
      id: 'floor_zemin',
      name: 'Zemin Kat',
      level: 0,
      isBasement: false,
      heightMeter: 3.10,
      elements: [
        {
          id: 'el_z_dukkan1',
          name: 'Dükkan A (Cadde)',
          type: 'shop',
          grossM2: 120,
          netM2: 100,
          facade: 'Güney (Cadde)',
          ownerId: 'owner-contractor',
          hasBalcony: false,
          note: 'Cadde cepheli ticari alan.',
          order: 1
        },
        {
          id: 'el_z_dukkan2',
          name: 'Dükkan B',
          type: 'shop',
          grossM2: 80,
          netM2: 65,
          facade: 'Kuzey',
          ownerId: 'owner-landowner-1',
          hasBalcony: false,
          note: 'Pasaj içi ticari alan.',
          order: 2
        },
        {
          id: 'el_z_merdiven',
          name: 'Giriş & Merdiven',
          type: 'stairs',
          grossM2: 30,
          netM2: 25,
          facade: 'Ortak',
          ownerId: 'owner-common',
          hasBalcony: false,
          note: 'Bina ana girişi.',
          order: 3
        }
      ]
    },
    {
      id: 'floor_1',
      name: '1. Normal Kat',
      level: 1,
      isBasement: false,
      heightMeter: 3.00,
      elements: [
        {
          id: 'el_1_daire1',
          name: 'Daire 1',
          type: 'apartment',
          grossM2: 95,
          netM2: 80,
          facade: 'Güney-Doğu',
          ownerId: 'owner-landowner-1',
          hasBalcony: true,
          note: '3+1 ebeveyn banyolu daire.',
          order: 1
        },
        {
          id: 'el_1_daire2',
          name: 'Daire 2',
          type: 'apartment',
          grossM2: 95,
          netM2: 80,
          facade: 'Kuzey-Batı',
          ownerId: 'owner-landowner-1',
          hasBalcony: true,
          note: '3+1 standart daire.',
          order: 2
        },
        {
          id: 'el_1_merdiven',
          name: 'Merdiven',
          type: 'stairs',
          grossM2: 20,
          netM2: 15,
          facade: 'Ortak',
          ownerId: 'owner-common',
          hasBalcony: false,
          note: 'Kat holü.',
          order: 3
        }
      ]
    },
    {
      id: 'floor_2',
      name: '2. Normal Kat',
      level: 2,
      isBasement: false,
      heightMeter: 3.00,
      elements: [
        {
          id: 'el_2_daire3',
          name: 'Daire 3',
          type: 'apartment',
          grossM2: 95,
          netM2: 80,
          facade: 'Güney-Doğu',
          ownerId: 'owner-contractor',
          hasBalcony: true,
          note: '3+1 ebeveyn banyolu daire.',
          order: 1
        },
        {
          id: 'el_2_daire4',
          name: 'Daire 4',
          type: 'apartment',
          grossM2: 95,
          netM2: 80,
          facade: 'Kuzey-Batı',
          ownerId: 'owner-landowner-1',
          hasBalcony: true,
          note: '3+1 standart daire.',
          order: 2
        },
        {
          id: 'el_2_merdiven',
          name: 'Merdiven',
          type: 'stairs',
          grossM2: 20,
          netM2: 15,
          facade: 'Ortak',
          ownerId: 'owner-common',
          hasBalcony: false,
          note: 'Kat holü.',
          order: 3
        }
      ]
    },
    {
      id: 'floor_3',
      name: '3. Normal Kat (Çatı Katı)',
      level: 3,
      isBasement: false,
      heightMeter: 2.60,
      elements: [
        {
          id: 'el_3_dubleks1',
          name: 'Daire 5 (Dubleks)',
          type: 'duplex',
          grossM2: 135,
          netM2: 110,
          facade: 'Güney (Yol Cephe)',
          ownerId: 'owner-contractor',
          hasBalcony: true,
          note: '4+1 dubleks daire, geniş teraslı.',
          order: 1
        },
        {
          id: 'el_3_daire6',
          name: 'Daire 6',
          type: 'apartment',
          grossM2: 75,
          netM2: 60,
          facade: 'Kuzey-Batı',
          ownerId: 'owner-landowner-1',
          hasBalcony: false,
          note: '2+1 kompakt daire.',
          order: 2
        },
        {
          id: 'el_3_merdiven',
          name: 'Merdiven',
          type: 'stairs',
          grossM2: 20,
          netM2: 15,
          facade: 'Ortak',
          ownerId: 'owner-common',
          hasBalcony: false,
          note: 'Çatı kat holü.',
          order: 3
        }
      ]
    }
  ]
};

// Simulation delay helper
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const projectService = {
  /**
   * Fetches active project data. Simulates REST API GET /api/projects/:id
   */
  async getProject(id: string): Promise<Project> {
    await delay(300);
    // In a real app we'd load by ID. Here we load our mock database
    const local = localStorage.getItem(`kentiva_project_${id}`);
    if (local) {
      return JSON.parse(local);
    }
    return { ...MOCK_PROJECT, id };
  },

  /**
   * Saves project data. Simulates REST API POST /api/projects
   */
  async saveProject(project: Project): Promise<Project> {
    await delay(400);
    localStorage.setItem(`kentiva_project_${project.id}`, JSON.stringify(project));
    return project;
  },

  /**
   * Resets project to initial mock data.
   */
  async resetProject(id: string): Promise<Project> {
    await delay(200);
    localStorage.removeItem(`kentiva_project_${id}`);
    return { ...MOCK_PROJECT, id };
  }
};
