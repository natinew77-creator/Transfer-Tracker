import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { GraduationCap, CheckCircle2, Target, BarChart3, Sparkles, Search, ArrowRight } from 'lucide-react';

import { ModeToggle } from '@/components/mode-toggle';

const Landing = () => {
    const navigate = useNavigate();

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
            navigate('/dashboard');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
            {/* Navigation */}
            <nav className="container mx-auto px-4 py-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
                        <GraduationCap className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                        Transfer Tracker
                    </span>
                </div>
                <div className="flex gap-4 items-center">
                    <ModeToggle />
                    <Button variant="ghost" onClick={() => navigate('/auth')}>Sign In</Button>
                    <Button onClick={() => navigate('/auth')} className="bg-primary hover:bg-primary/90">Get Started</Button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="container mx-auto px-4 py-20 md:py-32">
                <div className="max-w-4xl mx-auto text-center space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium animate-in fade-in zoom-in duration-500">
                        <Sparkles className="w-4 h-4" />
                        New: AI Advisor powered by Gemini
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold leading-tight animate-in fade-in slide-in-from-bottom-4 duration-700">
                        Your Roadmap from <br />
                        <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                            Community College to University
                        </span>
                    </h1>

                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                        Stop guessing which courses transfer. Get a personalized plan, track your credits, and transfer with confidence.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                        <Button
                            size="lg"
                            onClick={() => navigate('/auth')}
                            className="bg-gradient-to-r from-primary to-accent hover:opacity-90 text-lg h-14 px-8 rounded-full"
                        >
                            Start Tracking Free <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-4 py-20 bg-card/50 backdrop-blur-sm border-y relative overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto relative z-10">
                    <div className="p-8 rounded-3xl bg-background border hover:shadow-xl transition-all hover:-translate-y-1 duration-300">
                        <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                            <BarChart3 className="w-7 h-7 text-blue-600" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3">Visual Progress Tracking</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            See exactly how many credits you have left. Our dashboard visualizes your journey so you always know where you stand.
                        </p>
                    </div>

                    <div className="p-8 rounded-3xl bg-background border hover:shadow-xl transition-all hover:-translate-y-1 duration-300">
                        <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6">
                            <Sparkles className="w-7 h-7 text-purple-600" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3">AI Personal Advisor</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            Get real-time advice on your GPA and timeline. Our AI analyzes your specific situation to keep you on track for a 2-year transfer.
                        </p>
                    </div>

                    <div className="p-8 rounded-3xl bg-background border hover:shadow-xl transition-all hover:-translate-y-1 duration-300">
                        <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                            <Search className="w-7 h-7 text-green-600" />
                        </div>
                        <h3 className="text-2xl font-bold mb-3">Live Resource Links</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            Powered by Google Search, we find the exact, up-to-date transfer requirements and application links for your target university.
                        </p>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="container mx-auto px-4 py-32">
                <div className="max-w-4xl mx-auto text-center space-y-8 p-12 rounded-[2.5rem] bg-gradient-to-br from-emerald-500 via-primary to-emerald-700 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:32px_32px] opacity-20"></div>
                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-5xl font-bold">Ready to Transfer?</h2>
                        <p className="text-xl text-white/90 max-w-2xl mx-auto">
                            Join thousands of students who are saving time and money by planning their transfer correctly.
                        </p>
                        <Button
                            size="lg"
                            variant="secondary"
                            onClick={() => navigate('/auth')}
                            className="text-lg h-14 px-10 rounded-full text-primary font-bold hover:bg-white/90"
                        >
                            Create Free Account
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t py-12 bg-background">
                <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6 text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <GraduationCap className="w-5 h-5" />
                        <span className="font-semibold text-foreground">Transfer Tracker</span>
                    </div>
                    <p className="text-sm">© 2025 Transfer Tracker. All rights reserved. Built with ❤️ for students, by student.</p>
                    <div className="flex gap-6 text-sm">
                        <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
                        <a href="#" className="hover:text-foreground transition-colors">Terms</a>
                        <a href="#" className="hover:text-foreground transition-colors">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
