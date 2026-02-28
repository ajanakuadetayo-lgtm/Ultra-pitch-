export type CardTier = 'Base' | 'Trending' | 'Legend';
export type LiveForm = 'A' | 'B' | 'C' | 'D' | 'E';
export type TacticalStyle = 'Tiki-Taka' | 'Counter-Attack' | 'High-Press';

export interface PlayerAttributes {
  speed: number;
  acceleration: number;
  finishing: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
  stamina: number;
  power: number;
}

export interface PlayerCard {
  id: string;
  name: string;
  clubId: string;
  position: string;
  tier: CardTier;
  form: LiveForm;
  overall: number;
  attributes: PlayerAttributes;
  level: number;
  maxLevel: number;
  xp: number;
  price: number;
  priceHistory: number[];
}

export interface Club {
  id: string;
  name: string;
  color: string;
  secondaryColor: string;
  tacticalStyle: TacticalStyle;
  logoUrl?: string;
}

export interface UserState {
  coins: number;
  xp: number;
  squad: PlayerCard[];
  activeFormation: string;
}
