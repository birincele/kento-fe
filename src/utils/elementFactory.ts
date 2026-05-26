import { BuildingElement, ElementType } from '../types/project';

const generateId = () => Math.random().toString(36).substring(2, 9);

const COMMON_AREA_TYPES = new Set<ElementType>([
  'stairs',
  'parking',
  'elevator',
  'shelter',
  'technical',
  'hallway',
  'shaft',
  'common'
]);

/**
 * Returns whether the element type belongs to 'independent' or 'common' category
 */
export const getDefaultCategoryByElementType = (type: ElementType): 'independent' | 'common' => {
  return COMMON_AREA_TYPES.has(type) ? 'common' : 'independent';
};

/**
 * Returns whether the element type is included in share calculations
 */
export const getDefaultShareCalculationByElementType = (type: ElementType): boolean => {
  return !COMMON_AREA_TYPES.has(type);
};

/**
 * Default gross m² for each element type
 */
export const getDefaultAreaByElementType = (type: ElementType): number => {
  switch (type) {
    case 'apartment':  return 90;
    case 'shop':       return 120;
    case 'office':     return 80;
    case 'warehouse':  return 30;
    case 'duplex':     return 140;
    case 'terrace':    return 40;
    case 'penthouse':  return 50;
    case 'balcony':    return 8;
    case 'stairs':     return 18;
    case 'elevator':   return 6;
    case 'shelter':    return 40;
    case 'parking':    return 25;
    case 'hallway':    return 12;
    case 'shaft':      return 4;
    case 'common':     return 20;
    case 'technical':  return 20;
    default:           return 50;
  }
};

/**
 * Default Turkish name prefix for each element type
 */
export const getDefaultNamePrefixByElementType = (type: ElementType): string => {
  switch (type) {
    case 'apartment':  return 'Daire';
    case 'shop':       return 'Dükkan';
    case 'office':     return 'Ofis';
    case 'warehouse':  return 'Depo';
    case 'duplex':     return 'Dubleks';
    case 'terrace':    return 'Teras';
    case 'penthouse':  return 'Çatı Piyesi';
    case 'balcony':    return 'Balkon';
    case 'stairs':     return 'Merdiven';
    case 'elevator':   return 'Asansör';
    case 'shelter':    return 'Sığınak';
    case 'parking':    return 'Otopark';
    case 'hallway':    return 'Kat Holü';
    case 'shaft':      return 'Şaft';
    case 'common':     return 'Ortak Alan';
    case 'technical':  return 'Teknik Alan';
    default:           return 'Alan';
  }
};

/**
 * Default facade for each element type
 */
export const getDefaultFacadeByElementType = (type: ElementType): string => {
  switch (type) {
    case 'shop':       return 'Ön Cephe';
    case 'warehouse':  return 'Arka Cephe';
    case 'parking':    return 'Bodrum';
    case 'stairs':
    case 'elevator':
    case 'shelter':
    case 'hallway':
    case 'shaft':
    case 'common':
    case 'technical':  return 'Ortak';
    default:           return 'Güney';
  }
};

/**
 * Returns true if the element type gets a balcony by default
 */
export const getDefaultHasBalconyByType = (type: ElementType): boolean => {
  return ['apartment', 'duplex', 'office', 'penthouse'].includes(type);
};

/**
 * Creates a new BuildingElement with custom or sensible defaults.
 */
export const createBuildingElement = (
  type: ElementType,
  floorId: string,
  defaults?: Partial<BuildingElement>
): BuildingElement => {
  const grossM2 = defaults?.grossM2 ?? getDefaultAreaByElementType(type);
  const namePrefix = defaults?.name ?? getDefaultNamePrefixByElementType(type);

  return {
    id: defaults?.id ?? `el_${generateId()}`,
    name: namePrefix,
    type,
    grossM2,
    netM2: defaults?.netM2 ?? Math.round(grossM2 * 0.82),
    facade: defaults?.facade ?? getDefaultFacadeByElementType(type),
    ownerId: defaults?.ownerId ?? '',
    hasBalcony: defaults?.hasBalcony ?? getDefaultHasBalconyByType(type),
    note: defaults?.note ?? '',
    order: defaults?.order ?? 1,
    includeInShareCalculation: defaults?.includeInShareCalculation ?? getDefaultShareCalculationByElementType(type),
    roomLayout: defaults?.roomLayout ?? (type === 'apartment' ? '2+1' : type === 'duplex' ? '4+2' : type === 'penthouse' ? '3+1' : undefined),
    ...defaults
  };
};

/**
 * Creates a new BuildingElement with sensible defaults for the given type.
 * Backwards compatible signature.
 */
export const createDefaultElement = (
  type: ElementType,
  ownerId: string,
  existingCountOfSameType: number,
  order: number
): BuildingElement => {
  const grossM2 = getDefaultAreaByElementType(type);
  const namePrefix = getDefaultNamePrefixByElementType(type);
  const count = existingCountOfSameType + 1;

  return createBuildingElement(type, '', {
    id: `el_${generateId()}`,
    name: `${namePrefix} ${count}`,
    grossM2,
    netM2: Math.round(grossM2 * 0.82),
    ownerId,
    order,
  });
};
