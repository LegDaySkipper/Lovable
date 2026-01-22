import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Users, Loader2, Trophy } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuthContext } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import type { Contest } from '@/lib/types';
import { format, isPast, isFuture } from 'date-fns';

type ContestStatus = 'upcoming' | 'running' | 'ended';

export default function ContestsPage() {
  const { user } = useAuthContext();
  const { toast } = useToast();
  const [contests, setContests] = useState<Contest[]>([]);
  const [participatingContests, setParticipatingContests] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchContests();
    if (user) fetchParticipation();
  }, [user]);

  const fetchContests = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('contests')
        .select('*')
        .order('start_time', { ascending: false });

      if (error) throw error;
      setContests((data || []) as unknown as Contest[]);
    } catch (error) {
      console.error('Error fetching contests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchParticipation = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('contest_participants')
        .select('contest_id')
        .eq('user_id', user.id);

      if (error) throw error;
      setParticipatingContests((data || []).map((p) => p.contest_id));
    } catch (error) {
      console.error('Error fetching participation:', error);
    }
  };

  const getContestStatus = (contest: Contest): ContestStatus => {
    const now = new Date();
    const start = new Date(contest.start_time);
    const end = new Date(contest.end_time);

    if (isFuture(start)) return 'upcoming';
    if (isPast(end)) return 'ended';
    return 'running';
  };

  const getStatusBadge = (status: ContestStatus) => {
    switch (status) {
      case 'running':
        return <Badge className="bg-verdict-accepted text-white">Live</Badge>;
      case 'upcoming':
        return <Badge variant="secondary">Upcoming</Badge>;
      case 'ended':
        return <Badge variant="outline">Ended</Badge>;
    }
  };

  const handleJoinContest = async (contestId: string) => {
    if (!user) {
      toast({
        title: 'Login required',
        description: 'Please log in to join the contest',
        variant: 'destructive',
      });
      return;
    }

    try {
      const { error } = await supabase.from('contest_participants').insert({
        user_id: user.id,
        contest_id: contestId,
      });

      if (error) throw error;

      setParticipatingContests([...participatingContests, contestId]);
      toast({
        title: 'Joined!',
        description: 'You have successfully joined the contest.',
      });
    } catch (error) {
      console.error('Error joining contest:', error);
      toast({
        title: 'Error',
        description: 'Failed to join the contest',
        variant: 'destructive',
      });
    }
  };

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Contests</h1>
          <p className="text-muted-foreground">Compete in timed programming contests</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : contests.length === 0 ? (
          <div className="text-center py-16">
            <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground text-lg">No contests available</p>
            <p className="text-sm text-muted-foreground mt-1">Check back soon for upcoming contests!</p>
          </div>
        ) : (
          <div className="grid gap-6 stagger-children">
            {contests.map((contest) => {
              const status = getContestStatus(contest);
              const isParticipating = participatingContests.includes(contest.id);

              return (
                <div key={contest.id} className="contest-card">
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-xl font-bold">{contest.name}</h2>
                          {getStatusBadge(status)}
                        </div>
                        {contest.description && (
                          <p className="text-muted-foreground">{contest.description}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground mb-4">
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
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{contest.problem_ids?.length || 0} problems</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {status === 'running' || status === 'upcoming' ? (
                        isParticipating ? (
                          <Button asChild>
                            <Link to={`/contests/${contest.id}`}>
                              {status === 'running' ? 'Enter Contest' : 'View Contest'}
                            </Link>
                          </Button>
                        ) : (
                          <Button onClick={() => handleJoinContest(contest.id)}>
                            Join Contest
                          </Button>
                        )
                      ) : (
                        <Button variant="outline" asChild>
                          <Link to={`/contests/${contest.id}`}>View Results</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
