import React from 'react';
import {
  Home,
  Store,
  Building2,
  Car,
  PanelTop,
  Layers,
  HelpCircle,
  Zap,
  Users,
} from 'lucide-react';
import { ElementType } from '../types/project';

// Import Custom Architectural Icons
import { StairIcon } from '../components/icons/architectural/StairIcon';
import { ElevatorIcon } from '../components/icons/architectural/ElevatorIcon';
import { RoofPenthouseIcon } from '../components/icons/architectural/RoofPenthouseIcon';
import { ParkingIcon } from '../components/icons/architectural/ParkingIcon';
import { TechnicalRoomIcon } from '../components/icons/architectural/TechnicalRoomIcon';
import { ShelterIcon } from '../components/icons/architectural/ShelterIcon';
import { HallwayIcon } from '../components/icons/architectural/HallwayIcon';
import { BalconyIcon } from '../components/icons/architectural/BalconyIcon';
import { TerraceIcon } from '../components/icons/architectural/TerraceIcon';

export const getElementIcon = (type: ElementType): React.ComponentType<any> => {
  switch (type) {
    case 'apartment': return Home;
    case 'shop': return Store;
    case 'office': return Building2;
    case 'parking': return ParkingIcon;
    case 'stairs': return StairIcon;
    case 'elevator': return ElevatorIcon;
    case 'shelter': return ShelterIcon;
    case 'technical': return TechnicalRoomIcon;
    case 'terrace': return TerraceIcon;
    case 'duplex': return Layers;
    case 'warehouse': return PanelTop;
    case 'penthouse': return RoofPenthouseIcon;
    case 'balcony': return BalconyIcon;
    case 'hallway': return HallwayIcon;
    case 'shaft': return Zap;
    case 'common': return Users;
    default: return HelpCircle;
  }
};

export const getElementLabel = (type: ElementType): string => {
  switch (type) {
    case 'apartment': return 'Daire';
    case 'shop': return 'Dükkan';
    case 'office': return 'Ofis';
    case 'parking': return 'Otopark';
    case 'stairs': return 'Merdiven';
    case 'elevator': return 'Asansör';
    case 'shelter': return 'Sığınak';
    case 'technical': return 'Teknik Alan';
    case 'terrace': return 'Teras';
    case 'duplex': return 'Dubleks';
    case 'warehouse': return 'Depo';
    case 'penthouse': return 'Çatı Piyesi';
    case 'balcony': return 'Balkon';
    case 'hallway': return 'Kat Holü';
    case 'shaft': return 'Şaft';
    case 'common': return 'Ortak Alan';
    default: return type;
  }
};

export const getFacadeLabel = (facade: string): string => {
  if (!facade || facade.toLowerCase() === 'ortak' || facade.toLowerCase() === 'none') return '';
  return `${facade} Cephe`;
};

interface ElementVisualStyle {
  bgClass: string;
  patternClass: string;
  borderClass: string;
}

export const getElementVisualStyle = (type: ElementType): ElementVisualStyle => {
  switch (type) {
    case 'apartment':
      return {
        bgClass: 'bg-orange-50',
        patternClass: '',
        borderClass: 'border-orange-350',
      };
    case 'shop':
      return {
        bgClass: 'bg-emerald-50/80',
        patternClass: 'border-b-[3px] border-b-emerald-500', // Vitrin hissi
        borderClass: 'border-emerald-350',
      };
    case 'office':
      return {
        bgClass: 'bg-blue-50/90',
        patternClass: '',
        borderClass: 'border-blue-350',
      };
    case 'parking':
      return {
        bgClass: 'bg-slate-100',
        patternClass: 'bg-[repeating-linear-gradient(45deg,transparent,transparent_6px,rgba(71,85,105,0.06)_6px,rgba(71,85,105,0.06)_12px)]',
        borderClass: 'border-slate-400',
      };
    case 'stairs':
      return {
        bgClass: 'bg-zinc-150/90',
        patternClass: 'bg-[repeating-linear-gradient(0deg,transparent,transparent_5px,rgba(0,0,0,0.06)_5px,rgba(0,0,0,0.06)_7px)]',
        borderClass: 'border-zinc-400',
      };
    case 'elevator':
      return {
        bgClass: 'bg-zinc-200',
        patternClass: 'border-x-2 border-x-zinc-400/40',
        borderClass: 'border-zinc-400',
      };
    case 'shelter':
      return {
        bgClass: 'bg-stone-200/90',
        patternClass: 'bg-[repeating-linear-gradient(-45deg,transparent,transparent_6px,rgba(120,113,108,0.08)_6px,rgba(120,113,108,0.08)_12px)]',
        borderClass: 'border-stone-450',
      };
    case 'technical':
      return {
        bgClass: 'bg-neutral-150',
        patternClass: 'bg-[radial-gradient(rgba(0,0,0,0.08)_1.5px,transparent_1.5px)] bg-[size:8px_8px]',
        borderClass: 'border-neutral-400',
      };
    case 'terrace':
      return {
        bgClass: 'bg-sky-50/70',
        patternClass: '',
        borderClass: 'border-sky-350 border-dashed',
      };
    case 'duplex':
      return {
        bgClass: 'bg-amber-50',
        patternClass: 'border-t-[3px] border-t-amber-400', // Çatı hissi
        borderClass: 'border-amber-350',
      };
    case 'warehouse':
      return {
        bgClass: 'bg-neutral-200/90',
        patternClass: '',
        borderClass: 'border-neutral-400',
      };
    case 'penthouse':
      return {
        bgClass: 'bg-amber-50',
        patternClass: 'border-t-[3px] border-t-amber-400',
        borderClass: 'border-amber-350',
      };
    case 'balcony':
      return {
        bgClass: 'bg-orange-50/60',
        patternClass: '',
        borderClass: 'border-orange-300 border-dashed',
      };
    case 'hallway':
      return {
        bgClass: 'bg-slate-100/80',
        patternClass: '',
        borderClass: 'border-slate-350',
      };
    case 'shaft':
      return {
        bgClass: 'bg-zinc-200',
        patternClass: 'bg-[repeating-linear-gradient(-45deg,transparent,transparent_5px,rgba(0,0,0,0.06)_5px,rgba(0,0,0,0.06)_10px)]',
        borderClass: 'border-zinc-400',
      };
    case 'common':
      return {
        bgClass: 'bg-violet-100/70',
        patternClass: '',
        borderClass: 'border-violet-300',
      };
    default:
      return {
        bgClass: 'bg-gray-100',
        patternClass: '',
        borderClass: 'border-gray-300',
      };
  }
};
