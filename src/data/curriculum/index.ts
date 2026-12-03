import type { CEFRLevel, Exercise, ReadingTapExerciseData, StageDefinition, UnitDefinition } from '../../types/curriculum';
import { STAGE_A1 } from './stageA1';
import { STAGE_A2 } from './stageA2';
import { STAGE_B1 } from './stageB1';
import { STAGE_B2 } from './stageB2';

export const STAGES: StageDefinition[] = [STAGE_A1, STAGE_A2, STAGE_B1, STAGE_B2];

export const ALL_UNITS: UnitDefinition[] = STAGES.flatMap((stage) => stage.units);

export const ALL_UNIT_IDS: string[] = ALL_UNITS.map((unit) => unit.id);

export const UNIT_MAP: Record<string, UnitDefinition> = Object.fromEntries(
  ALL_UNITS.map((unit) => [unit.id, unit])
);

export const STAGE_UNIT_IDS: Record<CEFRLevel, string[]> = {
  A1: STAGE_A1.units.map((u) => u.id),
  A2: STAGE_A2.units.map((u) => u.id),
  B1: STAGE_B1.units.map((u) => u.id),
  B2: STAGE_B2.units.map((u) => u.id),
};

export function getNextUnitId(unitId: string): string | null {
  const index = ALL_UNIT_IDS.indexOf(unitId);
  if (index === -1 || index + 1 >= ALL_UNIT_IDS.length) return null;
  return ALL_UNIT_IDS[index + 1];
}

export function getUnlockedIdsForPlacement(level: CEFRLevel): string[] {
  switch (level) {
    case 'A1':
      return [STAGE_A1.units[0].id];
    case 'A2':
      return [...STAGE_UNIT_IDS.A1, STAGE_A2.units[0].id];
    case 'B1':
      return [...STAGE_UNIT_IDS.A1, ...STAGE_UNIT_IDS.A2, STAGE_B1.units[0].id];
    case 'B2':
      return [
        ...STAGE_UNIT_IDS.A1,
        ...STAGE_UNIT_IDS.A2,
        ...STAGE_UNIT_IDS.B1,
        STAGE_B2.units[0].id,
      ];
  }
}

export interface ReadingLibraryEntry {
  unitId: string;
  unitCode: string;
  unitTitle: string;
  level: CEFRLevel;
  exercise: ReadingTapExerciseData;
}

export const READING_LIBRARY: ReadingLibraryEntry[] = ALL_UNITS.flatMap((unit) =>
  unit.exercises
    .filter((ex): ex is ReadingTapExerciseData => ex.type === 'reading-tap')
    .map((exercise) => ({
      unitId: unit.id,
      unitCode: unit.code,
      unitTitle: unit.title,
      level: unit.level,
      exercise,
    }))
);

export interface DrillPoolEntry {
  unitId: string;
  unitTitle: string;
  level: CEFRLevel;
  exercise: Exercise;
}

export const MIXED_DRILL_POOL: DrillPoolEntry[] = ALL_UNITS.flatMap((unit) =>
  unit.exercises
    .filter((ex) => ex.type !== 'writing-email' && ex.type !== 'desert-island')
    .map((exercise) => ({
      unitId: unit.id,
      unitTitle: unit.title,
      level: unit.level,
      exercise,
    }))
);
