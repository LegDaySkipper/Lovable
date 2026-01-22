import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Difficulty } from '@/lib/types';

interface ProblemFiltersProps {
  selectedDifficulty: Difficulty | null;
  onDifficultyChange: (difficulty: Difficulty | null) => void;
}

const difficulties: Difficulty[] = ['A', 'B', 'C', 'D', 'E', 'F'];

export function ProblemFilters({ selectedDifficulty, onDifficultyChange }: ProblemFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-muted-foreground">Filter:</span>
      <Button
        variant={selectedDifficulty === null ? 'default' : 'outline'}
        size="sm"
        onClick={() => onDifficultyChange(null)}
      >
        All
      </Button>
      {difficulties.map((difficulty) => (
        <Button
          key={difficulty}
          variant={selectedDifficulty === difficulty ? 'default' : 'outline'}
          size="sm"
          onClick={() => onDifficultyChange(difficulty)}
          className={cn(
            selectedDifficulty === difficulty &&
              `bg-difficulty-${difficulty.toLowerCase()} hover:bg-difficulty-${difficulty.toLowerCase()}/90 border-difficulty-${difficulty.toLowerCase()}`
          )}
        >
          {difficulty}
        </Button>
      ))}
    </div>
  );
}
