import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Trophy, Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Layout } from '@/components/layout/Layout';

const features = [
  {
    icon: Code2,
    title: 'Curated Problems',
    description: 'Hand-picked algorithmic challenges from easy to extreme difficulty levels.',
  },
  {
    icon: Trophy,
    title: 'Live Contests',
    description: 'Compete in real-time contests with students from your college.',
  },
  {
    icon: Users,
    title: 'Leaderboards',
    description: 'Track your progress and see how you rank against your peers.',
  },
  {
    icon: Zap,
    title: 'Instant Verdicts',
    description: 'Get immediate feedback on your code with detailed verdict analysis.',
  },
];

export default function LandingPage() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary py-24 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-accent/20" />
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-accent rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent rounded-full blur-3xl" />
        </div>
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-accent-foreground mb-6 text-sm font-medium">
              <Zap className="h-4 w-4" />
              Built for College Programmers
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-primary-foreground leading-tight mb-6">
              Master Competitive Programming
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
              Practice algorithmic problems, compete in timed contests, and climb the leaderboard. 
              Your journey to becoming a better programmer starts here.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" className="btn-hero text-lg px-8" asChild>
                <Link to="/signup">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
                <Link to="/problems">Browse Problems</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Excel
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A complete platform designed to help you practice, compete, and improve your programming skills.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
            {features.map((feature) => (
              <div key={feature.title} className="glass-card rounded-xl p-6 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-accent/10 text-accent mb-4">
                  <feature.icon className="h-7 w-7" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Difficulty Section */}
      <section className="py-20 bg-muted/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Difficulty Levels for Everyone
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From beginner-friendly problems to mind-bending challenges, we have something for every skill level.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { level: 'A', name: 'Easy', color: 'difficulty-a' },
              { level: 'B', name: 'Basic', color: 'difficulty-b' },
              { level: 'C', name: 'Medium', color: 'difficulty-c' },
              { level: 'D', name: 'Hard', color: 'difficulty-d' },
              { level: 'E', name: 'Expert', color: 'difficulty-e' },
              { level: 'F', name: 'Extreme', color: 'difficulty-f' },
            ].map((item) => (
              <div
                key={item.level}
                className={`rounded-xl p-6 text-center border ${item.color}`}
              >
                <div className="text-3xl font-bold mb-1">{item.level}</div>
                <div className="text-sm font-medium">{item.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Start Coding?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Join thousands of students who are already improving their skills on CodeArena.
            </p>
            <Button size="lg" className="btn-hero text-lg px-8" asChild>
              <Link to="/signup">
                Create Free Account
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
}
