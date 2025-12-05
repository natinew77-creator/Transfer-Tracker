import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { GraduationCap, CheckCircle2, Target, BarChart3, Sparkles, Search, ArrowRight, Upload, Map, Quote, User } from 'lucide-react';

const Landing = () => {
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
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/50 text-slate-900 overflow-hidden selection:bg-blue-100 selection:text-blue-900">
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
                        className="liquid-button px-6 font-medium"
                    >
                        Start Tracking Free
                    </Button>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="container mx-auto px-6 py-12 md:py-24 relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-100/50 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center relative z-10">
                    <div className="space-y-8 text-center lg:text-left">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-blue-100 bg-white text-sm font-medium text-blue-700 shadow-sm mx-auto lg:mx-0">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                            <span>AI-Powered Transfer Planning</span>
                        </div>

                        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter leading-[1.1] text-slate-900">
                            From Community College <br />
                            <span className="text-slate-500">to University.</span>
                        </h1>

                        <p className="text-xl text-slate-600 max-w-xl leading-relaxed mx-auto lg:mx-0">
                            Stop guessing. Start planning. The intelligent roadmap for your academic journey.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                            <Button
                                size="lg"
                                onClick={() => navigate('/auth')}
                                className="liquid-button text-lg h-14 px-8 font-semibold tracking-tight"
                            >
                                Start Tracking Free <ArrowRight className="ml-2 w-5 h-5" />
                            </Button>
                        </div>
                    </div>

                    {/* Dashboard Mockup */}
                    <div className="relative mx-auto w-full max-w-[600px] lg:max-w-none perspective-1000">
                        <div className="liquid-glass p-6 rotate-y-[-5deg] rotate-x-[5deg] hover:rotate-0 hover:scale-105 hover:-translate-y-4 transition-all duration-700 ease-out shadow-2xl bg-white/80 backdrop-blur-xl border-white/60 group">
                            {/* Mockup Header */}
                            <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">N</div>
                                    <div>
                                        <div className="h-4 w-32 bg-slate-200 rounded animate-pulse mb-1"></div>
                                        <div className="h-3 w-24 bg-slate-100 rounded"></div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <div className="w-8 h-8 rounded-full bg-slate-100"></div>
                                    <div className="w-8 h-8 rounded-full bg-slate-100"></div>
                                </div>
                            </div>

                            {/* Mockup Content - 3 Column Grid */}
                            <div className="grid grid-cols-3 gap-4 mb-6">
                                {/* GPA Card */}
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                                    <p className="text-xs font-bold text-slate-500 mb-2">GPA</p>
                                    <div className="relative w-20 h-10 overflow-hidden mb-2">
                                        <div className="absolute top-0 left-0 w-20 h-20 rounded-full border-[6px] border-slate-100"></div>
                                        <div className="absolute top-0 left-0 w-20 h-20 rounded-full border-[6px] border-blue-500 border-b-transparent border-l-transparent transform -rotate-45"></div>
                                    </div>
                                    <p className="text-xl font-bold text-slate-900">3.8</p>
                                </div>

                                {/* Progress Card */}
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                                    <p className="text-xs font-bold text-slate-500 mb-2">Progress</p>
                                    <div className="relative w-16 h-16 mb-2 flex items-center justify-center">
                                        <div className="absolute inset-0 rounded-full border-[6px] border-slate-100"></div>
                                        <div className="absolute inset-0 rounded-full border-[6px] border-blue-500 border-l-transparent transform -rotate-45"></div>
                                        <span className="text-xs font-bold">75%</span>
                                    </div>
                                </div>

                                {/* Breakdown Card */}
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex flex-col items-center justify-center">
                                    <p className="text-xs font-bold text-slate-500 mb-2">Courses</p>
                                    <div className="flex items-end gap-2 h-16 pb-2">
                                        <div className="w-3 bg-slate-200 rounded-t-sm h-[40%]"></div>
                                        <div className="w-3 bg-blue-300 rounded-t-sm h-[60%]"></div>
                                        <div className="w-3 bg-blue-600 rounded-t-sm h-[80%]"></div>
                                    </div>
                                </div>
                            </div>

                            {/* Advisor Insight Mockup */}
                            <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100 flex items-start gap-3">
                                <div className="p-2 bg-blue-100 rounded-lg text-blue-600 shrink-0">
                                    <Sparkles className="w-4 h-4" />
                                </div>
                                <div className="space-y-2 w-full">
                                    <div className="h-3 w-[90%] bg-blue-200/50 rounded"></div>
                                    <div className="h-3 w-[70%] bg-blue-200/50 rounded"></div>
                                </div>
                            </div>
                        </div>

                        {/* Floating Elements */}
                        <div className="absolute -right-8 top-1/3 liquid-glass p-4 shadow-xl animate-bounce duration-[3000ms]">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                                    <CheckCircle2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900">Transfer Ready!</p>
                                    <p className="text-xs text-slate-500">All reqs met</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-6 py-24">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">Everything You Need to Transfer</h2>
                    <p className="text-xl text-slate-600">A complete toolkit designed for community college students.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Group 1: Automate Your Setup */}
                    <div className="space-y-8">
                        <h3 className="text-2xl font-bold text-slate-900 px-4 border-l-4 border-blue-500">Automate Your Setup</h3>
                        <div className="space-y-6">
                            {[
                                {
                                    icon: Upload,
                                    title: "AI Transcript Import",
                                    desc: "Upload your PDF transcript. We instantly extract your courses and grades."
                                },
                                {
                                    icon: BarChart3,
                                    title: "Real-Time Analytics",
                                    desc: "Visualize your GPA, credit progress, and course breakdown instantly."
                                }
                            ].map((feature, i) => (
                                <div key={i} className="liquid-glass p-8 group hover:border-blue-200/50">
                                    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                        <feature.icon className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <h4 className="text-xl font-bold mb-2 text-slate-900">{feature.title}</h4>
                                    <p className="text-slate-600 leading-relaxed text-sm">
                                        {feature.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Group 2: Build Your Perfect Roadmap */}
                    <div className="space-y-8">
                        <h3 className="text-2xl font-bold text-slate-900 px-4 border-l-4 border-violet-500">Build Your Roadmap</h3>
                        <div className="space-y-6">
                            {[
                                {
                                    icon: Map,
                                    title: "Interactive Planning",
                                    desc: "Drag and drop courses to build your perfect semester-by-semester roadmap."
                                },
                                {
                                    icon: Target,
                                    title: "Degree Audit",
                                    desc: "Track your progress against specific Gen Ed, Major, and Elective requirements."
                                }
                            ].map((feature, i) => (
                                <div key={i} className="liquid-glass p-8 group hover:border-violet-200/50">
                                    <div className="w-12 h-12 bg-violet-50 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                        <feature.icon className="w-6 h-6 text-violet-600" />
                                    </div>
                                    <h4 className="text-xl font-bold mb-2 text-slate-900">{feature.title}</h4>
                                    <p className="text-slate-600 leading-relaxed text-sm">
                                        {feature.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Group 3: Get AI Guidance */}
                    <div className="space-y-8">
                        <h3 className="text-2xl font-bold text-slate-900 px-4 border-l-4 border-emerald-500">Get AI Guidance</h3>
                        <div className="space-y-6">
                            {[
                                {
                                    icon: Sparkles,
                                    title: "AI Advisor Chat",
                                    desc: "24/7 guidance on transfer policies, course equivalencies, and GPA improvement."
                                },
                                {
                                    icon: CheckCircle2,
                                    title: "Smart Task Manager",
                                    desc: "AI-powered to-do list that organizes your deadlines, applications, and exams."
                                }
                            ].map((feature, i) => (
                                <div key={i} className="liquid-glass p-8 group hover:border-emerald-200/50">
                                    <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                        <feature.icon className="w-6 h-6 text-emerald-600" />
                                    </div>
                                    <h4 className="text-xl font-bold mb-2 text-slate-900">{feature.title}</h4>
                                    <p className="text-slate-600 leading-relaxed text-sm">
                                        {feature.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Creator Story Section */}
            <section className="container mx-auto px-6 py-24">
                <div className="max-w-4xl mx-auto liquid-glass p-8 md:p-12 flex flex-col md:flex-row items-center gap-12">
                    <div className="shrink-0">
                        <div className="w-32 h-32 md:w-48 md:h-48 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 p-1 shadow-xl">
                            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-4xl md:text-6xl font-bold text-blue-600">
                                N
                            </div>
                        </div>
                    </div>
                    <div className="text-center md:text-left space-y-6">
                        <h2 className="text-2xl font-bold text-slate-900 mb-4">
                            Built by Students, For Students
                        </h2>
                        <p className="text-lg text-slate-600 leading-relaxed">
                            "Hi, I'm Natneal B. I created Transfer Tracker because navigating the community college transfer process was unnecessarily complicated. I built the tool I wish I had, a simple, intelligent roadmap, so you don't have to guess."
                        </p>
                        <div className="flex items-center justify-center md:justify-start gap-2 text-blue-600 font-medium">
                            <User className="w-5 h-5" />
                            <span>Natneal B, Founder</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="container mx-auto px-6 py-24">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">Your Transfer Journey in 3 Simple Steps</h2>
                    <p className="text-xl text-slate-600">Clear expectations. No confusion.</p>
                </div>

                <div className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
                    {[
                        {
                            icon: Upload,
                            title: "Upload & Analyze",
                            desc: "Upload your community college transcript PDF. Our AI instantly extracts your course history and grades."
                        },
                        {
                            icon: Map,
                            title: "Customize Roadmap",
                            desc: "Drag and drop courses to plan your semesters. See your GPA and credits update in real-time."
                        },
                        {
                            icon: GraduationCap,
                            title: "Transfer & Succeed",
                            desc: "Get personalized advice from the AI Advisor and export your plan when you're ready to apply."
                        }
                    ].map((step, i) => (
                        <div key={i} className="liquid-glass p-8 relative flex flex-col items-center text-center space-y-4">
                            <div className="w-16 h-16 rounded-2xl bg-white/50 border border-white/50 shadow-sm flex items-center justify-center text-blue-600 mb-4 z-10">
                                <step.icon className="w-8 h-8" />
                            </div>
                            {i !== 2 && (
                                <div className="hidden md:block absolute top-16 -right-6 w-12 h-0.5 bg-slate-200 -z-0" />
                            )}
                            <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                            <p className="text-slate-600 leading-relaxed max-w-xs">
                                {step.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Testimonials Section */}
            <section className="container mx-auto px-6 py-24 overflow-hidden">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">Hear From Our Successful Transfers</h2>
                </div>

                <div className="relative w-full max-w-[100vw] overflow-hidden">
                    <div className="flex gap-8 animate-marquee w-max hover:[animation-play-state:paused]">
                        {[
                            {
                                quote: "I transferred to UMD with zero issues because Transfer Tracker ensured I took the right math course. I saved a whole semester of confusion!",
                                name: "Sarah C.",
                                role: "Class of 2026",
                                color: "bg-blue-100 text-blue-600"
                            },
                            {
                                quote: "The AI roadmap was a game changer. It showed me exactly what I needed to take and when. No more guessing.",
                                name: "Michael R.",
                                role: "Transferred to Virginia Tech",
                                color: "bg-violet-100 text-violet-600"
                            },
                            {
                                quote: "I was lost trying to figure out which credits would transfer. This app did it in seconds. Highly recommend!",
                                name: "Jessica L.",
                                role: "Transferred to UNC Chapel Hill",
                                color: "bg-emerald-100 text-emerald-600"
                            },
                            {
                                quote: "The degree audit feature saved me from taking two unnecessary electives. It literally paid for itself.",
                                name: "David K.",
                                role: "Transferred to Penn State",
                                color: "bg-amber-100 text-amber-600"
                            },
                            {
                                quote: "Finally, a tool that actually understands community college transfer agreements. It's about time.",
                                name: "Alex M.",
                                role: "Transferred to UCLA",
                                color: "bg-rose-100 text-rose-600"
                            },
                            {
                                quote: "The task manager kept me on track with all my application deadlines. I didn't miss a single one.",
                                name: "Emily W.",
                                role: "Transferred to UT Austin",
                                color: "bg-cyan-100 text-cyan-600"
                            },
                            // Duplicate for infinite scroll effect
                            {
                                quote: "I transferred to UMD with zero issues because Transfer Tracker ensured I took the right math course. I saved a whole semester of confusion!",
                                name: "Sarah C.",
                                role: "Class of 2026",
                                color: "bg-blue-100 text-blue-600"
                            },
                            {
                                quote: "The AI roadmap was a game changer. It showed me exactly what I needed to take and when. No more guessing.",
                                name: "Michael R.",
                                role: "Transferred to Virginia Tech",
                                color: "bg-violet-100 text-violet-600"
                            },
                            {
                                quote: "I was lost trying to figure out which credits would transfer. This app did it in seconds. Highly recommend!",
                                name: "Jessica L.",
                                role: "Transferred to UNC Chapel Hill",
                                color: "bg-emerald-100 text-emerald-600"
                            },
                            {
                                quote: "The degree audit feature saved me from taking two unnecessary electives. It literally paid for itself.",
                                name: "David K.",
                                role: "Transferred to Penn State",
                                color: "bg-amber-100 text-amber-600"
                            },
                            {
                                quote: "Finally, a tool that actually understands community college transfer agreements. It's about time.",
                                name: "Alex M.",
                                role: "Transferred to UCLA",
                                color: "bg-rose-100 text-rose-600"
                            },
                            {
                                quote: "The task manager kept me on track with all my application deadlines. I didn't miss a single one.",
                                name: "Emily W.",
                                role: "Transferred to UT Austin",
                                color: "bg-cyan-100 text-cyan-600"
                            }
                        ].map((testimonial, i) => (
                            <div key={i} className="w-[400px] shrink-0 liquid-glass bg-white/80 p-8 relative">
                                <Quote className="absolute top-8 left-8 w-8 h-8 text-blue-100" />
                                <p className="text-lg text-slate-600 italic mb-6 relative z-10 pt-6">
                                    "{testimonial.quote}"
                                </p>
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${testimonial.color}`}>
                                        {testimonial.name[0]}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{testimonial.name}</p>
                                        <p className="text-sm text-slate-500">{testimonial.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>



            {/* CTA Section */}
            <section className="container mx-auto px-6 py-32">
                <div className="liquid-glass-dark rounded-[3rem] p-12 md:p-24 text-center text-white relative overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 bg-blue-600/20 blur-[100px]" />
                    <div className="relative z-10 max-w-3xl mx-auto space-y-8">
                        <h2 className="text-4xl md:text-6xl font-bold tracking-tight">Ready to Stop Guessing and Start Planning?</h2>
                        <p className="text-xl text-slate-300">
                            Join thousands of students optimizing their path to university.
                        </p>
                        <Button
                            size="lg"
                            onClick={() => navigate('/auth')}
                            className="liquid-button text-lg h-14 px-10 font-bold"
                        >
                            Start Tracking Free
                        </Button>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12">
                <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-900">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-10 h-10 flex items-center justify-center">
                            <img src="/logo.png" alt="Transfer Tracker Logo" className="w-full h-full object-contain invert" />
                        </div>
                        <span className="text-xl font-bold text-slate-900">Transfer Tracker</span>
                    </div>

                    <div className="flex flex-wrap justify-center gap-6 text-sm font-semibold text-slate-900">
                        <button onClick={() => navigate('/about')} className="hover:text-blue-600 transition-colors">About</button>
                        <button onClick={() => navigate('/terms')} className="hover:text-blue-600 transition-colors">Terms of Service</button>
                        <button onClick={() => navigate('/privacy')} className="hover:text-blue-600 transition-colors">Privacy Policy</button>
                        <button onClick={() => navigate('/help')} className="hover:text-blue-600 transition-colors">Help Center / FAQ</button>
                    </div>

                    <p className="text-sm font-medium">© 2025 Transfer Tracker.</p>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
