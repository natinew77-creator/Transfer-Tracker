import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { GraduationCap, CheckCircle2, Target, BarChart3, Sparkles, Search, ArrowRight } from 'lucide-react';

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
        <div className="min-h-screen bg-slate-50 text-slate-900 overflow-hidden selection:bg-blue-100 selection:text-blue-900">
            {/* Navigation */}
            <nav className="container mx-auto px-6 py-8 flex items-center justify-between relative z-50">
                <div className="flex items-center gap-3 group cursor-pointer" onClick={() => navigate('/')}>
                    <div className="w-10 h-10 flex items-center justify-center">
                        <img src="/logo.png" alt="Transfer Tracker Logo" className="w-full h-full object-contain invert" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-slate-900">
                        Transfer Tracker
                    </span>
                </div>
                <div className="flex gap-6 items-center">
                    <Button variant="ghost" onClick={() => navigate('/auth')} className="text-slate-600 hover:text-slate-900 hover:bg-slate-100">Sign In</Button>
                    <Button
                        onClick={() => navigate('/auth')}
                        className="bg-blue-600 text-white hover:bg-blue-700 rounded-full px-6 font-medium shadow-sm hover:shadow-md transition-all"
                    >
                        Get Started
                    </Button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="container mx-auto px-6 py-24 md:py-32 relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-100/50 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-5xl mx-auto space-y-12 relative z-10 text-center md:text-left">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-100 bg-white text-sm font-medium text-blue-700 shadow-sm mx-auto md:mx-0">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        <span>AI-Powered Transfer Planning</span>
                    </div>

                    <h1 className="text-6xl md:text-8xl font-bold tracking-tighter leading-[0.9] text-slate-900">
                        From Community College <br />
                        <span className="text-slate-500">to University.</span>
                    </h1>

                    <p className="text-xl md:text-2xl text-slate-600 max-w-2xl leading-relaxed mx-auto md:mx-0">
                        Stop guessing. Start planning. The intelligent roadmap for your academic journey.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-6 pt-8 justify-center md:justify-start">
                        <Button
                            size="lg"
                            onClick={() => navigate('/auth')}
                            className="bg-blue-600 text-white hover:bg-blue-700 text-lg h-16 px-10 rounded-full font-semibold tracking-tight shadow-lg hover:shadow-xl transition-all"
                        >
                            Start Tracking Free <ArrowRight className="ml-2 w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-6 py-32 border-t border-slate-200">
                <div className="grid md:grid-cols-3 gap-8">
                    {[
                        {
                            icon: BarChart3,
                            title: "Visual Tracking",
                            desc: "Real-time credit visualization. Know exactly where you stand."
                        },
                        {
                            icon: Sparkles,
                            title: "AI Advisor",
                            desc: "Intelligent analysis of your transcripts and transfer requirements."
                        },
                        {
                            icon: Search,
                            title: "Smart Search",
                            desc: "Instant access to transfer agreements and university data."
                        }
                    ].map((feature, i) => (
                        <div key={i} className="group p-8 rounded-2xl border border-slate-100 bg-white hover:border-blue-100 hover:shadow-lg transition-all duration-300">
                            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                <feature.icon className="w-6 h-6 text-blue-600" />
                            </div>
                            <h3 className="text-2xl font-bold mb-4 text-slate-900">{feature.title}</h3>
                            <p className="text-slate-500 leading-relaxed">
                                {feature.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className="container mx-auto px-6 py-32">
                <div className="rounded-[3rem] bg-slate-900 text-white p-12 md:p-24 text-center relative overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-blue-600/20 blur-[100px]" />
                    <div className="relative z-10 max-w-3xl mx-auto space-y-8">
                        <h2 className="text-4xl md:text-6xl font-bold tracking-tight">Ready to transfer?</h2>
                        <p className="text-xl text-slate-300">
                            Join thousands of students optimizing their path to university.
                        </p>
                        <Button
                            size="lg"
                            onClick={() => navigate('/auth')}
                            className="bg-white text-slate-900 hover:bg-slate-100 text-lg h-14 px-10 rounded-full font-bold shadow-lg"
                        >
                            Create Free Account
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-slate-200 py-12 bg-white">
                <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-10 h-10 flex items-center justify-center">
                            <img src="/logo.png" alt="Transfer Tracker Logo" className="w-full h-full object-contain invert" />
                        </div>
                        <span className="text-xl font-bold text-slate-900">Transfer Tracker</span>
                    </div>
                    <p className="text-sm">© 2025 Transfer Tracker.</p>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
