import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Clock, FileCode } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { VerdictBadge } from '@/components/ui/VerdictBadge';
import { useAuthContext } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import type { Submission, Problem, Language } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

interface SubmissionWithProblem extends Submission {
  problems: Pick<Problem, 'title' | 'difficulty'>;
}

export default function SubmissionsPage() {
  const { user } = useAuthContext();
  const [submissions, setSubmissions] = useState<SubmissionWithProblem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) fetchSubmissions();
  }, [user]);

  const fetchSubmissions = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('submissions')
        .select('*, problems(title, difficulty)')
        .eq('user_id', user?.id)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      setSubmissions((data || []) as unknown as SubmissionWithProblem[]);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLanguageLabel = (lang: Language) => {
    return lang === 'cpp' ? 'C++ 17' : 'Python 3';
  };

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Submissions</h1>
          <p className="text-muted-foreground">View your submission history and verdicts</p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="text-center py-16">
            <FileCode className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground text-lg">No submissions yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              <Link to="/problems" className="text-accent hover:underline">
                Start solving problems
              </Link>{' '}
              to see your submissions here
            </p>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-left py-3 px-4 text-sm font-medium">Problem</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Language</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Verdict</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Time</th>
                  <th className="text-left py-3 px-4 text-sm font-medium">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {submissions.map((submission) => (
                  <tr key={submission.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                    <td className="py-3 px-4">
                      <Link
                        to={`/problems/${submission.problem_id}`}
                        className="text-accent hover:underline font-medium"
                      >
                        {submission.problems?.title || 'Unknown Problem'}
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm font-mono">{getLanguageLabel(submission.language)}</span>
                    </td>
                    <td className="py-3 px-4">
                      <VerdictBadge verdict={submission.verdict} />
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      {submission.execution_time ? `${submission.execution_time}ms` : '-'}
                    </td>
                    <td className="py-3 px-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(submission.submitted_at), { addSuffix: true })}
                      </div>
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
