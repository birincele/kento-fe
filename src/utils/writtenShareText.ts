import { Project } from '../types/project';
import { getProjectAreaSummary, getRightsHolderSummaryRows } from './pdfData';

export const generateWrittenShareText = (project: Project): string => {
  const summary = getProjectAreaSummary(project);
  const holderRows = getRightsHolderSummaryRows(project);

  const activeOffer = project.offers.find(o => o.id === project.activeOfferId) || project.offers[0];

  const totalFloors = project.floors.length;
  const basementCount = project.floors.filter(f => f.isBasement || f.level < 0).length;
  const normalCount = totalFloors - basementCount;

  // Describe the structure
  const structureDesc = `${totalFloors} katlı (${normalCount} Normal Kat, ${basementCount} Bodrum Kat) yapı tasarımı`;

  // Rights holders narrative
  const rightsHoldersNarrative = holderRows
    .filter(row => row.ownerName !== 'Ortak Alan' && row.ownerName !== 'Ortak' && row.ownerName !== 'Müteahhit' && row.ownerName !== 'Firma')
    .map(row => {
      return `${row.ownerName} (${row.ownerLetter}) adlı pay sahibine ${row.totalGrossM2} m² brüt alan tahsis edilmiş olup, bu alan toplam paylaşılabilir alanın %${row.sharePercent} oranına karşılık gelmektedir. Hak sahibine ayrılan bölümler: ${row.sectionsReceived}.`;
    })
    .join('\n\n');

  return `Bu teklif dokümanı, ${project.name} projesi kapsamında, ${project.city} ili, ${project.district} ilçesi sınırlarında yer alan ${project.blockNo} Ada / ${project.parcelNo} Parsel imar parseli üzerinde inşa edilecek olan ${structureDesc} için hazırlanmıştır.

Projede toplam ${summary.totalGrossArea} m² toplam brüt inşaat alanı tasarlanmış olup, bunun ${summary.shareableArea} m²'lik kısmı bağımsız bölümlere ayrılmış paylaşılabilir alandır. Binanın ortak kullanımına ve teknik altyapısına hizmet eden merdiven, asansör, sığınak ve otopark gibi ortak alanlar toplamda ${summary.totalCommonArea} m² olup, paylaşım hesabından tamamen ayrı değerlendirilmiştir.

Yapılan ön fizibilite paylaşım planına göre:
Müteahhit firma (${project.contractorCompany}), toplam paylaşılabilir alanın %${summary.contractorRatio} oranına karşılık gelen ${summary.contractorPayM2} m² brüt alana sahip olacaktır.

Hak sahiplerine ayrılan toplam pay ise toplam paylaşılabilir alanın %${summary.landownerRatio} oranına karşılık gelen ${summary.landownerPayM2} m² brüt alandır.

Bireysel hak sahiplerinin aldığı bağımsız bölümler ve alan detayları aşağıda özetlenmiştir:

${rightsHoldersNarrative || 'Detaylı bağımsız bölüm ataması henüz yapılmamıştır.'}

Bu çalışma tamamen teklif ve ön fizibilite amaçlı şematik bir çizim olup, yasal onaylı mimari projeler öncesinde taraflar arası prensip mutabakatının sağlanması amacıyla hazırlanmıştır.`;
};
