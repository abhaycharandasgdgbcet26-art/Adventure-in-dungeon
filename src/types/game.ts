export type SkillId = 'healer' | 'defender' | 'attacker' | 'mage';

export type GameScreen = 'SKILL_SELECT' | 'COMBAT' | 'FLOOR_CLEAR' | 'GAME_OVER' | 'VICTORY';

export type EnemyArchetype =
  | 'slime'
  | 'goblin'
  | 'skeleton'
  | 'hound'
  | 'knight'
  | 'elemental'
  | 'wraith'
  | 'crypt_sentinel'
  | 'abyssal_sentinel'
  | 'boss_shadow_vanguard'
  | 'boss_ashen_warden'
  | 'boss_duskblade'
  | 'boss_tempest'
  | 'boss_colossus'
  | 'boss_cinder'
  | 'boss_gatekeeper'
  | 'boss_ronin'
  | 'boss_executioner'
  | 'boss_reaper'
  | 'boss_wyrm'
  | 'boss_vortex'
  | 'boss_necromancer'
  | 'boss_voidreaver'
  | 'boss_eclipse'
  | 'boss_celestial'
  | 'boss_warden'
  | 'boss_minotaur'
  | 'boss_lich'
  | 'boss_dragon'
  | 'boss_sovereign';

export interface SkillDefinition {
  id: SkillId;
  name: string;
  tag: string;
  headlineBenefit: string;
  description: string;
  inspectorSummary: string;
  icon: string;
  textColorClass: string;
  borderColorClass: string;
  bgAccentClass: string;
  ringColorClass: string;
  badgeLeft: string;
  badgeRight: string;
  atkLabel: string;
  defLabel: string;
  specialLabel: string;
  atkMultiplier: number;
  damageReduction: number;
  activeSkillName: string;
  activeSkillKey: string;
}

export interface Weapon {
  id: string;
  name: string;
  baseAtk: number;
  rarity: 'Starter' | 'Boss Drop' | 'Mythic';
  unlockedFloor: number;
  costGold: number;
  bonusText: string;
  critBonus: number;
}

export interface Enemy {
  id: string;
  name: string;
  archetype: EnemyArchetype;
  hp: number;
  maxHp: number;
  atk: number;
  isBoss: boolean;
  isElite: boolean;
  burnTurns: number;
}

export interface CombatLogEntry {
  id: string;
  turn: number;
  text: string;
  tone: 'player' | 'enemy' | 'heal' | 'fire' | 'loot' | 'system';
}

export interface FloatingNumber {
  id: string;
  targetId: string;
  value: string;
  tone: 'damage' | 'crit' | 'fire' | 'heal' | 'block';
}

export interface RunStats {
  monstersSlain: number;
  bossesDefeated: number;
  chestsOpened?: number;
  gold?: number;
  bonusMaxHp?: number;
  bonusAtk?: number;
  totalDamageDealt: number;
  totalHealed: number;
  turnsTaken: number;
}

export interface SavedGameState {
  selectedSkill: SkillId;
  floor: number;
  highestFloorReached: number;
  playerHp: number;
  maxHp: number;
  equippedWeaponId: string;
  unlockedWeaponIds: string[];
  stats: RunStats;
}
