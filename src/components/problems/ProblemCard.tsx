import { Link } from 'react-router-dom';
import { Clock, Cpu } from 'lucide-react';
import { DifficultyBadge } from '@/components/ui/DifficultyBadge';
import type { Problem } from '@/lib/types';

interface ProblemCardProps {
  problem: Problem;
}

export function ProblemCard({ problem }: ProblemCardProps) {
  return (
    <Link to={`/problems/${problem.id}`} className="problem-card block">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-lg truncate">{problem.title}</h3>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{problem.time_limit}ms</span>
            </div>
            <div className="flex items-center gap-1">
              <Cpu className="h-4 w-4" />
              <span>{problem.memory_limit}MB</span>
            </div>
          </div>
        </div>
        <DifficultyBadge difficulty={problem.difficulty} />
      </div>
    </Link>
  );
}
