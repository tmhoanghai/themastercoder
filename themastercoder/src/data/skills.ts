export interface SkillNode {
  id: string;
  name: string;
  description: string;
  type: 'Efficiency' | 'Knowledge' | 'Speed';
  category: 'active' | 'passive';
  key?: string;
  cost: number;
  maxLevel: number;
}

export const SKILL_TREES: Record<string, SkillNode[]> = {
  'Efficiency': [
    { id: 'eff1', name: 'Time Stop', description: 'Stop time for 14 seconds. Cooldown: 180 seconds.', type: 'Efficiency', category: 'active', key: 'E', cost: 0, maxLevel: 1 },
    { id: 'eff3', name: 'Time Erase', description: 'Skip the current theory or lesson section. Cooldown: 300 seconds.', type: 'Efficiency', category: 'active', key: 'R', cost: 5, maxLevel: 1 },
    { id: 'eff4', name: 'Gold Experience Requiem', description: 'Return to Zero: Prevent any XP loss or reset state. Cooldown: 600 seconds.', type: 'Efficiency', category: 'active', key: 'T', cost: 10, maxLevel: 1 },
  ],
  'Knowledge': [
    { id: 'knw1', name: 'Deep Focus', description: 'Increase EXP gain from lessons by 15%.', type: 'Knowledge', category: 'passive', cost: 3, maxLevel: 5 },
    { id: 'knw4', name: 'Grand Scholar', description: 'Ultimate knowledge boost for all learning.', type: 'Knowledge', category: 'passive', cost: 12, maxLevel: 1 },
  ],
  'Speed': [
    { id: 'spd1', name: 'Quick Reflexes', description: 'Increase spin rate for daily rewards.', type: 'Speed', category: 'passive', cost: 2, maxLevel: 5 },
    { id: 'spd2', name: 'The Hand', description: 'Erase 2 wrong answers from any Quiz. Cooldown: 240 seconds.', type: 'Speed', category: 'active', key: 'Y', cost: 5, maxLevel: 1 },
    { id: 'spd3', name: 'Acceleration', description: 'Triple XP and SP gain speed for 2 minutes. Cooldown: 900 seconds.', type: 'Speed', category: 'active', key: 'P', cost: 30, maxLevel: 1 },
    { id: 'spd4', name: 'Sonic Developer', description: 'Maximum speed in all game interactions.', type: 'Speed', category: 'passive', cost: 15, maxLevel: 1 },
  ]
};

export const ALL_SKILLS = [...SKILL_TREES['Efficiency'], ...SKILL_TREES['Knowledge'], ...SKILL_TREES['Speed']];
