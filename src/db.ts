import { Club, PlayerCard } from './types';

export const CLUBS: Club[] = [
  { id: 'c1', name: 'Madrid Whites', color: '#FFFFFF', secondaryColor: '#1A1A1A', tacticalStyle: 'Counter-Attack' },
  { id: 'c2', name: 'Manchester Blue', color: '#6CABDD', secondaryColor: '#FFFFFF', tacticalStyle: 'Tiki-Taka' },
  { id: 'c3', name: 'Catalonia FC', color: '#A50044', secondaryColor: '#004D98', tacticalStyle: 'Tiki-Taka' },
  { id: 'c4', name: 'Munich Reds', color: '#DC052D', secondaryColor: '#FFFFFF', tacticalStyle: 'High-Press' },
];

export const INITIAL_MARKET: PlayerCard[] = [
  {
    id: 'p1', name: 'K. Mbappe', clubId: 'c1', position: 'ST', tier: 'Trending', form: 'A', overall: 94,
    attributes: { speed: 98, acceleration: 97, finishing: 93, passing: 80, dribbling: 92, defending: 36, physical: 78, stamina: 88, power: 89 },
    level: 1, maxLevel: 30, xp: 0, price: 1500000, priceHistory: [1200000, 1300000, 1450000, 1500000]
  },
  {
    id: 'p2', name: 'E. Haaland', clubId: 'c2', position: 'ST', tier: 'Base', form: 'B', overall: 93,
    attributes: { speed: 89, acceleration: 82, finishing: 96, passing: 65, dribbling: 80, defending: 45, physical: 93, stamina: 85, power: 94 },
    level: 1, maxLevel: 25, xp: 0, price: 1200000, priceHistory: [1100000, 1150000, 1200000, 1200000]
  },
  {
    id: 'p3', name: 'L. Messi', clubId: 'c3', position: 'RW', tier: 'Legend', form: 'A', overall: 95,
    attributes: { speed: 80, acceleration: 87, finishing: 95, passing: 97, dribbling: 98, defending: 30, physical: 65, stamina: 70, power: 85 },
    level: 1, maxLevel: 10, xp: 0, price: 2500000, priceHistory: [2000000, 2200000, 2400000, 2500000]
  },
  {
    id: 'p4', name: 'K. De Bruyne', clubId: 'c2', position: 'CM', tier: 'Base', form: 'C', overall: 91,
    attributes: { speed: 74, acceleration: 76, finishing: 85, passing: 95, dribbling: 87, defending: 65, physical: 78, stamina: 89, power: 92 },
    level: 1, maxLevel: 20, xp: 0, price: 800000, priceHistory: [850000, 820000, 800000, 800000]
  },
  {
    id: 'p5', name: 'V. Junior', clubId: 'c1', position: 'LW', tier: 'Trending', form: 'A', overall: 90,
    attributes: { speed: 95, acceleration: 95, finishing: 84, passing: 81, dribbling: 94, defending: 29, physical: 68, stamina: 84, power: 77 },
    level: 1, maxLevel: 35, xp: 0, price: 1100000, priceHistory: [900000, 1000000, 1050000, 1100000]
  },
  {
    id: 'p6', name: 'R. Dias', clubId: 'c2', position: 'CB', tier: 'Base', form: 'B', overall: 89,
    attributes: { speed: 65, acceleration: 68, finishing: 39, passing: 70, dribbling: 60, defending: 92, physical: 88, stamina: 82, power: 75 },
    level: 1, maxLevel: 25, xp: 0, price: 600000, priceHistory: [550000, 580000, 600000, 600000]
  }
];

// Mock Live Service Update (Buff/Nerf based on Form)
export const applyLiveFormUpdate = (players: PlayerCard[]): PlayerCard[] => {
  return players.map(p => {
    let buff = 0;
    if (p.form === 'A') buff = 5;
    if (p.form === 'B') buff = 2;
    if (p.form === 'D') buff = -2;
    if (p.form === 'E') buff = -5;
    
    // Legends have permanent max form
    if (p.tier === 'Legend') buff = 5;

    return {
      ...p,
      attributes: {
        ...p.attributes,
        finishing: Math.min(99, p.attributes.finishing + buff),
        speed: Math.min(99, p.attributes.speed + buff),
      }
    };
  });
};
