import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { GraduationCap, CheckCircle2, Target, BarChart3 } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  const checkAuth = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      navigate('/dashboard');
    }
  }, [navigate]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-3xl mb-6 animate-in fade-in zoom-in duration-500">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>

          <h1 className="text-5xl md:text-6xl font-bold leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700">
            Track Your Path to{' '}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              University Transfer
            </span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
            A simple, powerful dashboard for community college students to track their progress
            toward transferring to their dream university.
          </p>

          <div className="flex gap-4 justify-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
            <Button
              size="lg"
              onClick={() => navigate('/auth')}
              className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-lg h-14 px-8"
            >
              Get Started Free
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/auth')}
              className="border-2 text-lg h-14 px-8"
            >
              Sign In
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center space-y-4 p-6 rounded-2xl bg-card border-2 hover:shadow-lg transition-all animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-bold">Smart Course Tracking</h3>
            <p className="text-muted-foreground">
              Automatically populate required courses based on your major and track your progress.
            </p>
          </div>

          <div className="text-center space-y-4 p-6 rounded-2xl bg-card border-2 hover:shadow-lg transition-all animate-in fade-in slide-in-from-bottom-4 duration-700 delay-400">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary/10 rounded-2xl">
              <BarChart3 className="w-8 h-8 text-secondary" />
            </div>
            <h3 className="text-xl font-bold">Visual Progress</h3>
            <p className="text-muted-foreground">
              See your transfer readiness at a glance with beautiful progress indicators.
            </p>
          </div>

          <div className="text-center space-y-4 p-6 rounded-2xl bg-card border-2 hover:shadow-lg transition-all animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-2xl">
              <Target className="w-8 h-8 text-accent" />
            </div>
            <h3 className="text-xl font-bold">Personalized Advice</h3>
            <p className="text-muted-foreground">
              Get dynamic recommendations based on your current progress and goals.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center space-y-6 p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border-2">
          <h2 className="text-4xl font-bold">Ready to Start Your Journey?</h2>
          <p className="text-xl text-muted-foreground">
            Join students who are successfully tracking their path to university transfer.
          </p>
          <Button
            size="lg"
            onClick={() => navigate('/auth')}
            className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-lg h-14 px-8"
          >
            Create Your Free Account
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2025 Transfer Tracker. Built with ❤️ for students, by student.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
