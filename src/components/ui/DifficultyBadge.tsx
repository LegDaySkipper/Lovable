import { cn } from '@/lib/utils';
import type { Difficulty } from '@/lib/types';

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  className?: string;
}

const difficultyLabels: Record<Difficulty, string> = {
  A: 'Easy',
  B: 'Basic',
  C: 'Medium',
  D: 'Hard',
  E: 'Expert',
  F: 'Extreme',
};

export function DifficultyBadge({ difficulty, className }: DifficultyBadgeProps) {
  return (
    <span
      className={cn(
        'difficulty-badge',
        `difficulty-${difficulty.toLowerCase()}`,
        className
      )}
    >
      {difficulty} - {difficultyLabels[difficulty]}
    </span>
  );
}
