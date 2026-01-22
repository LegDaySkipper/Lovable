import { cn } from '@/lib/utils';
import type { Verdict } from '@/lib/types';

interface VerdictBadgeProps {
  verdict: Verdict;
  className?: string;
}

const verdictLabels: Record<Verdict, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  wrong_answer: 'Wrong Answer',
  time_limit_exceeded: 'TLE',
  compilation_error: 'CE',
  runtime_error: 'RE',
};

const verdictStyles: Record<Verdict, string> = {
  pending: 'verdict-pending',
  accepted: 'verdict-accepted',
  wrong_answer: 'verdict-wrong',
  time_limit_exceeded: 'verdict-tle',
  compilation_error: 'verdict-ce',
  runtime_error: 'verdict-rte',
};

export function VerdictBadge({ verdict, className }: VerdictBadgeProps) {
  return (
    <span className={cn('verdict-badge', verdictStyles[verdict], className)}>
      {verdictLabels[verdict]}
    </span>
  );
}
