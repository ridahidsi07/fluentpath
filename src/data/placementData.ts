import type { CEFRLevel, PlacementQuestion } from '../types/curriculum';

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pl-a1-1',
    level: 'A1',
    skill: 'grammar',
    prompt: 'Choose the grammatically correct sentence for introducing your family.',
    audioText: 'His parents are very friendly and they live in Madrid.',
    options: [
      'His parents is very friendly and they live in Madrid.',
      'His parents are very friendly and they live in Madrid.',
      'He parents are very friendly and they lives in Madrid.',
      'His parents be very friendly and them live in Madrid.',
    ],
    correctIndex: 1,
    explanation:
      'Use the possessive adjective "His" before "parents", and pair plural "parents" with "are".',
  },
  {
    id: 'pl-a1-2',
    level: 'A1',
    skill: 'listening',
    prompt: 'Listen carefully and choose the correct preposition for both blanks: "The fresh milk is ___ the fridge, and our class starts ___ 9:00 a.m."',
    audioText: 'The fresh milk is in the fridge, and our class starts at 9:00 a.m.',
    options: [
      'on / in',
      'at / on',
      'in / at',
      'in / on',
    ],
    correctIndex: 2,
    explanation:
      'Use "in" for enclosed spaces (in the fridge) and "at" for exact clock times (at 9:00 a.m.).',
  },
  {
    id: 'pl-a2-1',
    level: 'A2',
    skill: 'grammar',
    prompt: 'Complete the dialogue with the right tense: "Quiet please — my little brother ___ TV right now, and I ___ my homework ten minutes ago."',
    contextSentence: 'Ongoing action now vs. finished action in the past.',
    options: [
      'watches / finish',
      'is watching / finished',
      'watched / am finishing',
      'is watch / did finished',
    ],
    correctIndex: 1,
    explanation:
      'Use Present Continuous ("is watching") for actions happening right now and Past Simple ("finished") for completed past events.',
  },
  {
    id: 'pl-a2-2',
    level: 'A2',
    skill: 'listening',
    prompt: 'Which English word matches the IPA transcription /ʃiːp/ with a LONG vowel sound?',
    audioText: 'sheep',
    options: [
      'ship',
      'cheap',
      'sheep',
      'shop',
    ],
    correctIndex: 2,
    explanation:
      '/ʃiːp/ starts with "sh" (/ʃ/) and holds the long vowel /iː/, forming "sheep" (whereas "ship" is /ʃɪp/).',
  },
  {
    id: 'pl-b1-1',
    level: 'B1',
    skill: 'vocabulary',
    prompt: 'Choose the exact derived word that completes the sentence: "Sudden airline ___ removed decades of strict route restrictions."',
    contextSentence: 'Root word: regulate (prefix + suffix transformation)',
    options: [
      'unregulation',
      'deregulation',
      'disregulatability',
      'regulativeness',
    ],
    correctIndex: 1,
    explanation:
      'The prefix "de-" means reversal/removal, and "-tion" converts the verb "regulate" into the noun "deregulation".',
  },
  {
    id: 'pl-b1-2',
    level: 'B1',
    skill: 'grammar',
    prompt: 'Choose the sentence that uses an indefinite pronoun and urgent advice ("had better") accurately.',
    options: [
      'Everyone have to update their password, and you had better to enable 2FA today.',
      'Everyone has to update their password, and you had better enable 2FA today.',
      'Anyone have to update their password, and you ought enable 2FA today.',
      'Nobody are allowed to skip updates, and you had better enabling 2FA today.',
    ],
    correctIndex: 1,
    explanation:
      '"Everyone" takes a singular verb ("has"), and "had better" is always followed directly by the bare infinitive ("enable", never "to enable").',
  },
  {
    id: 'pl-b2-1',
    level: 'B2',
    skill: 'grammar',
    prompt: 'Select the sentence with flawless Subject–Verb Agreement.',
    options: [
      'The number of bilingual graduates have doubled, and the news are encouraging.',
      'A number of bilingual graduates has doubled, and linguistics are fascinating.',
      'The number of bilingual graduates has doubled, and the news is encouraging.',
      'Neither the instructor nor the students was informed about the room change.',
    ],
    correctIndex: 2,
    explanation:
      '"The number of" refers to a single exact count (singular "has"), and "news" is always uncountable and singular ("is").',
  },
  {
    id: 'pl-b2-2',
    level: 'B2',
    skill: 'grammar',
    prompt: 'Identify the accurate 3rd Conditional sentence expressing an unreal past regret.',
    options: [
      'If she would have studied harder, she would have passed the exam.',
      'If she studied harder last spring, she would have passed the exam.',
      'If she had studied harder, she would have passed the exam.',
      'If she had studied harder, she will have passed the exam.',
    ],
    correctIndex: 2,
    explanation:
      'The 3rd Conditional uses "If + Past Perfect (had + past participle), would have + past participle". Never put "would" inside the if-clause.',
  },
];

export function evaluatePlacementLevel(correctByLevel: Record<CEFRLevel, number>): {
  recommendedLevel: CEFRLevel;
  summary: string;
  totalCorrect: number;
} {
  const totalCorrect =
    correctByLevel.A1 + correctByLevel.A2 + correctByLevel.B1 + correctByLevel.B2;

  if (totalCorrect >= 7 && correctByLevel.B2 >= 1) {
    return {
      recommendedLevel: 'B2',
      totalCorrect,
      summary:
        'Strong command of grammar, vocabulary nuance, and complex clauses. Stages A1–B1 are unlocked for quick review, and Stage B2 is ready for precision mastery.',
    };
  }
  if (totalCorrect >= 5 && correctByLevel.B1 >= 1) {
    return {
      recommendedLevel: 'B1',
      totalCorrect,
      summary:
        'Solid elementary foundation with confident tense control. Stages A1 and A2 are unlocked, and you will start at Stage B1 (Word Formation, Register & Digital Literacy).',
    };
  }
  if (totalCorrect >= 3 && correctByLevel.A1 >= 1) {
    return {
      recommendedLevel: 'A2',
      totalCorrect,
      summary:
        'Good grasp of beginner essentials! Stage A1 is unlocked for review, and you will begin at Stage A2 (Elementary Fluency, Tenses & Listening Precision).',
    };
  }
  return {
    recommendedLevel: 'A1',
    totalCorrect,
    summary:
      'Starting from Stage A1 will build rock-solid pronunciation, core verbs, and everyday sentence patterns step by step.',
  };
}
