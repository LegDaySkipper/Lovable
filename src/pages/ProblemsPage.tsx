import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ProblemCard } from '@/components/problems/ProblemCard';
import { ProblemFilters } from '@/components/problems/ProblemFilters';
import { supabase } from '@/integrations/supabase/client';
import type { Problem, Difficulty } from '@/lib/types';

export default function ProblemsPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null);

  useEffect(() => {
    fetchProblems();
  }, [selectedDifficulty]);

  const fetchProblems = async () => {
    setIsLoading(true);
    try {
      let query = supabase.from('problems').select('*').order('difficulty', { ascending: true });
      
      if (selectedDifficulty) {
        query = query.eq('difficulty', selectedDifficulty);
      }

      const { data, error } = await query;
      if (error) throw error;
      setProblems((data || []) as unknown as Problem[]);
    } catch (error) {
      console.error('Error fetching problems:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Problems</h1>
          <p className="text-muted-foreground">Practice algorithmic problems from easy to extreme difficulty</p>
        </div>

        <div className="mb-6">
          <ProblemFilters
            selectedDifficulty={selectedDifficulty}
            onDifficultyChange={setSelectedDifficulty}
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : problems.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-lg">No problems found.</p>
            <p className="text-sm text-muted-foreground mt-1">
              {selectedDifficulty ? 'Try selecting a different difficulty level.' : 'Check back soon for new problems!'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 stagger-children">
            {problems.map((problem) => (
              <ProblemCard key={problem.id} problem={problem} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
