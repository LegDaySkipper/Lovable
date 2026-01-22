import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Cpu, Upload, Loader2, Send } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { DifficultyBadge } from '@/components/ui/DifficultyBadge';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuthContext } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import type { Problem, Language } from '@/lib/types';

export default function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [problem, setProblem] = useState<Problem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<Language>('cpp');

  useEffect(() => {
    if (id) fetchProblem();
  }, [id]);

  const fetchProblem = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('problems')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setProblem(data as unknown as Problem);
    } catch (error) {
      console.error('Error fetching problem:', error);
      toast({
        title: 'Error',
        description: 'Problem not found',
        variant: 'destructive',
      });
      navigate('/problems');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!user) {
      toast({
        title: 'Login required',
        description: 'Please log in to submit your solution',
        variant: 'destructive',
      });
      navigate('/login');
      return;
    }

    if (!code.trim()) {
      toast({
        title: 'Empty code',
        description: 'Please write some code before submitting',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('submissions').insert({
        user_id: user.id,
        problem_id: id,
        language,
        code,
        verdict: 'pending',
      });

      if (error) throw error;

      toast({
        title: 'Submitted!',
        description: 'Your solution has been submitted for evaluation.',
      });
      navigate('/submissions');
    } catch (error) {
      console.error('Error submitting:', error);
      toast({
        title: 'Submission failed',
        description: 'Please try again',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (extension === 'cpp' || extension === 'cc' || extension === 'cxx') {
      setLanguage('cpp');
    } else if (extension === 'py') {
      setLanguage('python');
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setCode(event.target?.result as string);
    };
    reader.readAsText(file);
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

  if (!problem) return null;

  return (
    <Layout>
      <div className="container py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Problem Statement */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-2xl font-bold">{problem.title}</h1>
                <DifficultyBadge difficulty={problem.difficulty} />
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>Time Limit: {problem.time_limit}ms</span>
                </div>
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4" />
                  <span>Memory Limit: {problem.memory_limit}MB</span>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6 space-y-6">
              <div>
                <h2 className="font-semibold mb-2">Problem Statement</h2>
                <div className="prose prose-sm max-w-none text-foreground/90 whitespace-pre-wrap">
                  {problem.statement}
                </div>
              </div>

              <div>
                <h2 className="font-semibold mb-2">Input Format</h2>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{problem.input_format}</p>
              </div>

              <div>
                <h2 className="font-semibold mb-2">Output Format</h2>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{problem.output_format}</p>
              </div>

              <div className="grid gap-4">
                <div>
                  <h2 className="font-semibold mb-2">Sample Input</h2>
                  <pre className="bg-muted p-3 rounded-md font-mono text-sm overflow-x-auto">
                    {problem.sample_input}
                  </pre>
                </div>
                <div>
                  <h2 className="font-semibold mb-2">Sample Output</h2>
                  <pre className="bg-muted p-3 rounded-md font-mono text-sm overflow-x-auto">
                    {problem.sample_output}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          {/* Code Editor */}
          <div className="space-y-4">
            <CodeEditor
              code={code}
              language={language}
              onCodeChange={setCode}
              onLanguageChange={setLanguage}
            />

            <div className="flex items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".cpp,.cc,.cxx,.py"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload File
              </Button>
              <Button
                className="btn-hero flex-1"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Send className="h-4 w-4 mr-2" />
                )}
                Submit Solution
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
