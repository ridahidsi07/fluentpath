import React from 'react';
import type { Exercise } from '../../types/curriculum';
import { DictationExercise } from './DictationExercise';
import { WordTileExercise } from './WordTileExercise';
import { BugHunterExercise } from './BugHunterExercise';
import { IpaDecodeExercise } from './IpaDecodeExercise';
import { SpeakCheckExercise } from './SpeakCheckExercise';
import { TapToDefineReading } from './TapToDefineReading';
import { AffixBuilderExercise } from './AffixBuilderExercise';
import { RegisterSortExercise } from './RegisterSortExercise';
import { FormalEmailComposer } from '../studios/FormalEmailComposer';
import { DesertIslandLab } from '../studios/DesertIslandLab';

interface ExerciseRendererProps {
  exercise: Exercise;
  onAnswer: (isCorrect: boolean, skipped?: boolean) => void;
  disabled?: boolean;
}

export const ExerciseRenderer: React.FC<ExerciseRendererProps> = ({
  exercise,
  onAnswer,
  disabled = false,
}) => {
  switch (exercise.type) {
    case 'dictation':
      return <DictationExercise key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'word-tiles':
      return <WordTileExercise key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'bug-hunter':
      return <BugHunterExercise key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'ipa-decode':
      return <IpaDecodeExercise key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'speak-check':
      return <SpeakCheckExercise key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'reading-tap':
      return <TapToDefineReading key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'affix-builder':
      return <AffixBuilderExercise key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'register-sort':
      return <RegisterSortExercise key={exercise.id} exercise={exercise} onAnswer={onAnswer} disabled={disabled} />;
    case 'writing-email':
      return (
        <div className="space-y-4">
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{exercise.prompt}</p>
          <FormalEmailComposer
            key={exercise.id}
            initialScenarioId={exercise.scenarioId}
            onComplete={(passed) => onAnswer(passed)}
          />
        </div>
      );
    case 'desert-island':
      return (
        <div className="space-y-4">
          <p className="text-sm sm:text-base text-[var(--text-secondary)]">{exercise.prompt}</p>
          <DesertIslandLab
            key={exercise.id}
            onComplete={(passed) => onAnswer(passed)}
          />
        </div>
      );
  }
};
