import { Link } from 'react-router-dom';
import { ListTodo, Trophy, FileCode, Code2 } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { Button } from '@/components/ui/button';
import { useAuthContext } from '@/contexts/AuthContext';
import { DifficultyBadge } from '@/components/ui/DifficultyBadge';

export default function DashboardPage() {
  const { profile, isAdmin } = useAuthContext();

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome, {profile?.username || 'Coder'}!</h1>
          <p className="text-muted-foreground">Track your progress and keep solving</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Code2 className="h-5 w-5" />
              </div>
              <span className="text-muted-foreground text-sm">Problems Solved</span>
            </div>
            <p className="text-3xl font-bold">{profile?.problems_solved || 0}</p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <Trophy className="h-5 w-5" />
              </div>
              <span className="text-muted-foreground text-sm">Highest Difficulty</span>
            </div>
            {profile?.highest_difficulty ? (
              <DifficultyBadge difficulty={profile.highest_difficulty} />
            ) : (
              <p className="text-muted-foreground">No problems solved yet</p>
            )}
          </div>

          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <FileCode className="h-5 w-5" />
              </div>
              <span className="text-muted-foreground text-sm">Account Type</span>
            </div>
            <p className="text-lg font-semibold capitalize">{isAdmin ? 'Admin' : 'User'}</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/problems">
                <ListTodo className="h-4 w-4 mr-2" />
                Browse Problems
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/contests">
                <Trophy className="h-4 w-4 mr-2" />
                View Contests
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/submissions">
                <FileCode className="h-4 w-4 mr-2" />
                My Submissions
              </Link>
            </Button>
            {isAdmin && (
              <Button variant="secondary" asChild>
                <Link to="/admin">Admin Dashboard</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
