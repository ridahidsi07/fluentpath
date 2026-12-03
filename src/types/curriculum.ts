export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2';

export type SkillKey =
  | 'listening'
  | 'speaking'
  | 'reading'
  | 'writing'
  | 'grammar'
  | 'vocabulary';

export type SpeechAccent = 'en-US' | 'en-GB';

export type NavTab = 'dashboard' | 'ipa' | 'mistakes' | 'sandbox';

export interface GlossaryEntry {
  word: string;
  ipa: string;
  partOfSpeech: string;
  definition: string;
  example: string;
  origin?: string;
}

export interface MicroLessonRule {
  title: string;
  summary: string;
  formula?: string;
  examples: Array<{
    text: string;
    ipa?: string;
    note?: string;
    highlight?: string;
  }>;
}

export interface ArabicLoanword {
  english: string;
  ipa: string;
  arabicScript: string;
  transliteration: string;
  originalMeaning: string;
  modernExample: string;
}

export interface MicroLesson {
  title: string;
  overview: string;
  keyTakeaway: string;
  rules: MicroLessonRule[];
  etymologyShowcase?: ArabicLoanword[];
}

export interface BaseExercise {
  id: string;
  skill: SkillKey;
  xp?: number;
}

export interface DictationExerciseData extends BaseExercise {
  type: 'dictation';
  mode: 'type' | 'match';
  prompt: string;
  audioText: string;
  ipa?: string;
  hint?: string;
  acceptedAnswers?: string[];
  options?: string[];
  correctOptionIndex?: number;
  explanation: string;
}

export interface WordTileExerciseData extends BaseExercise {
  type: 'word-tiles';
  prompt: string;
  hint?: string;
  audioText: string;
  tiles: string[];
  acceptedSentences?: string[];
  explanation: string;
}

export interface BugHunterExerciseData extends BaseExercise {
  type: 'bug-hunter';
  prompt: string;
  sentenceTokens: string[];
  bugIndex: number;
  correctionOptions: string[];
  correctReplacement: string;
  correctedSentence: string;
  explanation: string;
}

export interface IpaDecodeExerciseData extends BaseExercise {
  type: 'ipa-decode';
  prompt: string;
  ipa: string;
  audioWord: string;
  hint?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SpeakCheckExerciseData extends BaseExercise {
  type: 'speak-check';
  prompt: string;
  targetSentence: string;
  ipa: string;
  focusNote: string;
  minAccuracy?: number;
}

export interface ReadingTapExerciseData extends BaseExercise {
  type: 'reading-tap';
  prompt: string;
  passageTitle: string;
  passageMeta?: string;
  paragraphs: string[];
  glossary: Record<string, GlossaryEntry>;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AffixBuilderExerciseData extends BaseExercise {
  type: 'affix-builder';
  prompt: string;
  targetMeaning: string;
  rootWord: string;
  prefixes: string[];
  suffixes: string[];
  correctPrefix: string;
  correctSuffix: string;
  resultWord: string;
  resultIpa: string;
  spellingNote?: string;
  exampleSentence: string;
  explanation: string;
}

export interface RegisterSortExerciseData extends BaseExercise {
  type: 'register-sort';
  prompt: string;
  mode: 'register' | 'contronym' | 'antonym';
  items: Array<{
    id: string;
    text: string;
    clue?: string;
    targetCategory: string;
  }>;
  categories: Array<{
    id: string;
    label: string;
    description: string;
  }>;
  explanation: string;
}

export interface WritingEmailExerciseData extends BaseExercise {
  type: 'writing-email';
  prompt: string;
  scenarioId: string;
}

export interface DesertIslandExerciseData extends BaseExercise {
  type: 'desert-island';
  prompt: string;
}

export type Exercise =
  | DictationExerciseData
  | WordTileExerciseData
  | BugHunterExerciseData
  | IpaDecodeExerciseData
  | SpeakCheckExerciseData
  | ReadingTapExerciseData
  | AffixBuilderExerciseData
  | RegisterSortExerciseData
  | WritingEmailExerciseData
  | DesertIslandExerciseData;

export interface UnitDefinition {
  id: string;
  code: string;
  level: CEFRLevel;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  baseXp: number;
  focusSkills: SkillKey[];
  microLesson: MicroLesson;
  exercises: Exercise[];
}

export interface StageDefinition {
  level: CEFRLevel;
  title: string;
  tagline: string;
  description: string;
  accentColor: string;
  units: UnitDefinition[];
}

export interface IpaPhoneme {
  id: string;
  symbol: string;
  usSymbol?: string;
  group: 'monophthongs' | 'diphthongs' | 'consonants';
  voicing?: 'voiced' | 'voiceless';
  pairWith?: string;
  label: string;
  anchorWord: string;
  anchorIpaUk: string;
  anchorIpaUs: string;
  tip: string;
  minimalPair: string;
  examples: Array<{
    word: string;
    ipaUk: string;
    ipaUs: string;
  }>;
}

export interface IpaDecoderChallenge {
  id: string;
  level: CEFRLevel;
  word: string;
  ipaUk: string;
  ipaUs: string;
  hint: string;
  options: string[];
  explanation: string;
}

export interface SpeakChallenge {
  id: string;
  level: CEFRLevel;
  category: string;
  sentence: string;
  ipa: string;
  focusNote: string;
}

export interface PlacementQuestion {
  id: string;
  level: CEFRLevel;
  skill: SkillKey;
  prompt: string;
  audioText?: string;
  contextSentence?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface EmailScenario {
  id: string;
  title: string;
  recipient: string;
  context: string;
  goal: string;
  minWords: number;
  maxWords: number;
  suggestedPrompts: string[];
  modelSubject: string;
  modelBody: string;
}

export interface SurvivalItem {
  id: string;
  name: string;
  category: 'Hydration' | 'Shelter' | 'Fire' | 'Rescue' | 'Medical' | 'Utility' | 'Food';
  spec: string;
  utilityNote: string;
}

export interface UnitProgress {
  completed: boolean;
  bestAccuracy: number;
  attempts: number;
  xpEarned: number;
  lastCompletedAt?: string;
}

export interface MistakeItem {
  id: string;
  unitId: string;
  unitTitle: string;
  level: CEFRLevel;
  exercise: Exercise;
  wrongCount: number;
  correctStreak: number; // Cleared permanently once correctStreak reaches 2
  addedAt: string;
  lastReviewedAt?: string;
}

export interface DailyActivityEntry {
  date: string; // YYYY-MM-DD
  xp: number;
  exercisesCompleted: number;
}

export interface LearnerState {
  version: number;
  hasCompletedOnboarding: boolean;
  placementLevel: CEFRLevel | null;
  currentLevel: CEFRLevel;
  xp: number;
  dailyXpGoal: number;
  streakDays: number;
  lastActiveDate: string | null;
  unlockedUnitIds: string[];
  unitProgress: Record<string, UnitProgress>;
  skillScores: Record<SkillKey, number>;
  mistakes: MistakeItem[];
  clearedMistakesCount: number;
  totalAnswered: number;
  totalCorrect: number;
  dailyActivity: DailyActivityEntry[];
  theme: 'light' | 'dark';
  accent: SpeechAccent;
  demoUnlockAll: boolean;
}
