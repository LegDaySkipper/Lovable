import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Clock, Loader2 } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ProblemCard } from '@/components/problems/ProblemCard';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import type { Contest, Problem } from '@/lib/types';
import { format, isPast, isFuture } from 'date-fns';

export default function ContestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [contest, setContest] = useState<Contest | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) fetchContestDetails();
  }, [id]);

  const fetchContestDetails = async () => {
    setIsLoading(true);
    try {
      // Fetch contest
      const { data: contestData, error: contestError } = await supabase
        .from('contests')
        .select('*')
        .eq('id', id)
        .single();

      if (contestError) throw contestError;
      setContest(contestData as unknown as Contest);

      // Fetch problems if any
      if (contestData?.problem_ids?.length > 0) {
        const { data: problemsData, error: problemsError } = await supabase
          .from('problems')
          .select('*')
          .in('id', contestData.problem_ids);

        if (problemsError) throw problemsError;
        setProblems((problemsData || []) as unknown as Problem[]);
      }
    } catch (error) {
      console.error('Error fetching contest:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getContestStatus = () => {
    if (!contest) return 'unknown';
    const now = new Date();
    const start = new Date(contest.start_time);
    const end = new Date(contest.end_time);

    if (isFuture(start)) return 'upcoming';
    if (isPast(end)) return 'ended';
    return 'running';
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (!contest) {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <p className="text-muted-foreground">Contest not found</p>
        </div>
      </Layout>
    );
  }

  const status = getContestStatus();

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <h1 className="text-3xl font-bold">{contest.name}</h1>
            {status === 'running' && (
              <Badge className="bg-verdict-accepted text-white">Live</Badge>
            )}
            {status === 'upcoming' && <Badge variant="secondary">Upcoming</Badge>}
            {status === 'ended' && <Badge variant="outline">Ended</Badge>}
          </div>
          {contest.description && (
            <p className="text-muted-foreground mb-4">{contest.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(contest.start_time), 'PPP')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>
                {format(new Date(contest.start_time), 'p')} -{' '}
                {format(new Date(contest.end_time), 'p')}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">Problems</h2>
          {problems.length === 0 ? (
            <p className="text-muted-foreground">No problems in this contest yet.</p>
          ) : (
            <div className="grid gap-4">
              {problems.map((problem) => (
                <ProblemCard key={problem.id} problem={problem} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
