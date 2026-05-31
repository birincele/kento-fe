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
        bgClass: 'bg-orange-50/60',
        patternClass: '',
        borderClass: 'border-orange-200/50',
      };
    case 'shop':
      return {
        bgClass: 'bg-emerald-50/60',
        patternClass: 'border-b-[3px] border-b-emerald-400/50', // Vitrin hissi
        borderClass: 'border-emerald-200/50',
      };
    case 'office':
      return {
        bgClass: 'bg-blue-50/60',
        patternClass: '',
        borderClass: 'border-blue-200/50',
      };
    case 'parking':
      return {
        bgClass: 'bg-slate-100',
        patternClass: 'bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(0,0,0,0.03)_4px,rgba(0,0,0,0.03)_8px)]',
        borderClass: 'border-slate-300',
      };
    case 'stairs':
      return {
        bgClass: 'bg-gray-100/80',
        patternClass: 'bg-[repeating-linear-gradient(0deg,transparent,transparent_4px,rgba(0,0,0,0.04)_4px,rgba(0,0,0,0.04)_6px)]',
        borderClass: 'border-gray-300',
      };
    case 'elevator':
      return {
        bgClass: 'bg-gray-200/60',
        patternClass: 'border-x-2 border-x-gray-400/30',
        borderClass: 'border-gray-300',
      };
    case 'shelter':
      return {
        bgClass: 'bg-stone-200/80',
        patternClass: '',
        borderClass: 'border-stone-400/50',
      };
    case 'technical':
      return {
        bgClass: 'bg-zinc-100/90',
        patternClass: 'bg-[radial-gradient(rgba(0,0,0,0.05)_1px,transparent_1px)] bg-[size:6px_6px]',
        borderClass: 'border-zinc-300',
      };
    case 'terrace':
      return {
        bgClass: 'bg-sky-50/40',
        patternClass: '',
        borderClass: 'border-sky-200/40 border-dashed',
      };
    case 'duplex':
      return {
        bgClass: 'bg-amber-50/70',
        patternClass: 'border-t-[3px] border-t-amber-300/60', // Çatı hissi
        borderClass: 'border-amber-200/50',
      };
    case 'warehouse':
      return {
        bgClass: 'bg-neutral-100',
        patternClass: '',
        borderClass: 'border-neutral-300',
      };
    case 'penthouse':
      return {
        bgClass: 'bg-amber-50/50',
        patternClass: 'border-t-[3px] border-t-amber-400/60',
        borderClass: 'border-amber-200/50',
      };
    case 'balcony':
      return {
        bgClass: 'bg-orange-50/40',
        patternClass: '',
        borderClass: 'border-orange-200/40 border-dashed',
      };
    case 'hallway':
      return {
        bgClass: 'bg-slate-50/70',
        patternClass: '',
        borderClass: 'border-slate-200',
      };
    case 'shaft':
      return {
        bgClass: 'bg-zinc-200/40',
        patternClass: 'bg-[repeating-linear-gradient(-45deg,transparent,transparent_4px,rgba(0,0,0,0.03)_4px,rgba(0,0,0,0.03)_8px)]',
        borderClass: 'border-zinc-300',
      };
    case 'common':
      return {
        bgClass: 'bg-violet-50/40',
        patternClass: '',
        borderClass: 'border-violet-200/40',
      };
    default:
      return {
        bgClass: 'bg-gray-50',
        patternClass: '',
        borderClass: 'border-gray-200',
      };
  }
};
