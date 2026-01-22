import { useState, useEffect } from 'react';
import { Loader2, Trophy, Medal, Award } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { DifficultyBadge } from '@/components/ui/DifficultyBadge';
import { supabase } from '@/integrations/supabase/client';
import type { LeaderboardEntry, Difficulty } from '@/lib/types';

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, username, problems_solved, highest_difficulty')
        .order('problems_solved', { ascending: false })
        .limit(100);

      if (error) throw error;

      const leaderboard: LeaderboardEntry[] = (data || []).map((profile, index) => ({
        rank: index + 1,
        user_id: profile.user_id,
        username: profile.username,
        problems_solved: profile.problems_solved || 0,
        highest_difficulty: profile.highest_difficulty as Difficulty | null,
      }));

      setEntries(leaderboard);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 2:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 3:
        return <Award className="h-5 w-5 text-amber-600" />;
      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Leaderboard</h1>
          <p className="text-muted-foreground">Top programmers ranked by problems solved</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-16">
            <Trophy className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground text-lg">No rankings yet</p>
            <p className="text-sm text-muted-foreground mt-1">Be the first to solve a problem!</p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left py-3 px-4 text-sm font-medium w-20">Rank</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Username</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Problems Solved</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Highest Difficulty</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr
                    key={entry.user_id}
                    className={`border-b border-border last:border-0 hover:bg-muted/30 ${
                      entry.rank <= 3 ? 'bg-accent/5' : ''
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getRankIcon(entry.rank)}
                        <span className={entry.rank <= 3 ? 'font-bold' : ''}>
                          #{entry.rank}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium">{entry.username}</td>
                    <td className="py-3 px-4">
                      <span className="text-accent font-semibold">{entry.problems_solved}</span>
                    </td>
                    <td className="py-3 px-4">
                      {entry.highest_difficulty ? (
                        <DifficultyBadge difficulty={entry.highest_difficulty} />
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
