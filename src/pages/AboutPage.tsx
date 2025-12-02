import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Target, Lightbulb, Shield, Zap, Users, Github, Linkedin } from 'lucide-react';
import { Button } from '@/components/ui/button';

const AboutPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50/50 text-slate-900 font-sans selection:bg-blue-500/30">
            {/* Navigation */}
            <nav className="container mx-auto px-6 py-6">
                <Button
                    variant="ghost"
                    onClick={() => navigate('/')}
                    className="text-slate-500 hover:text-slate-900 hover:bg-slate-200/50 gap-2 pl-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Home
                </Button>
            </nav>

            <main className="container mx-auto px-6 pb-20 space-y-24">
                {/* Header */}
                <header className="text-center max-w-3xl mx-auto space-y-6 pt-10">
                    <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                        About Transfer Tracker
                    </h1>
                    <p className="text-xl text-slate-600 leading-relaxed">
                        Empowering community college students to navigate their transfer journey with confidence.
                    </p>
                </header>

                {/* Our Story */}
                <section className="max-w-4xl mx-auto">
                    <div className="liquid-glass p-8 md:p-12 hover:-translate-y-2 transition-transform duration-300">
                        <div className="flex items-start gap-6">
                            <div className="p-3 rounded-2xl bg-blue-100 text-blue-600 shrink-0">
                                <Heart className="w-8 h-8" />
                            </div>
                            <div className="space-y-6">
                                <h2 className="text-3xl font-bold text-slate-900">Our Story</h2>
                                <div className="space-y-4 text-slate-600 leading-relaxed text-lg">
                                    <p>
                                        Transfer Tracker was born out of frustration. As a student navigating the community college transfer process, I experienced firsthand the confusion of scattered requirements, the anxiety of missed deadlines, and the struggle to find clear, reliable advice. I built this platform to be the tool I wish I had.
                                    </p>
                                    <p className="font-semibold text-blue-600">
                                        "Built with ❤️ for students, by a student."
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Mission & Problem Grid */}
                <section className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
                    {/* Our Mission */}
                    <div className="liquid-glass p-8 md:p-10 hover:-translate-y-2 transition-transform duration-300 group">
                        <div className="p-3 rounded-2xl bg-teal-100 text-teal-600 w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                            <Target className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold mb-4 text-slate-900">Our Mission</h2>
                        <p className="text-slate-600 leading-relaxed mb-6">
                            Our mission is to democratize the transfer process and ensure every community college student has a clear, confident path to their bachelor's degree. We believe that access to higher education shouldn't be a maze, it should be a bridge.
                        </p>
                        <p className="text-teal-600 font-medium">
                            "To replace uncertainty with clarity, and guesswork with data-driven success."
                        </p>
                    </div>

                    {/* The Problem We Solve */}
                    <div className="liquid-glass p-8 md:p-10 hover:-translate-y-2 transition-transform duration-300 group">
                        <div className="p-3 rounded-2xl bg-violet-100 text-violet-600 w-fit mb-6 group-hover:scale-110 transition-transform duration-300">
                            <Lightbulb className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold mb-4 text-slate-900">The Problem We Solve</h2>
                        <p className="text-slate-600 leading-relaxed">
                            For too long, transfer students have had to rely on scattered information, confusing course equivalency databases, and outdated spreadsheets. It's easy to take the wrong class, miss a prerequisite, or fall behind. Transfer Tracker solves this by providing a centralized dashboard that organizes all your academic data, tracks your progress in real-time, and provides an AI Advisor to guide you every step of the way.
                        </p>
                    </div>
                </section>

                {/* Values */}
                <section className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                    {[
                        { icon: Shield, title: "Transparency", desc: "Always providing clear, unbiased, and accurate information you can trust.", color: "text-teal-600", bg: "bg-teal-100" },
                        { icon: Zap, title: "Simplicity", desc: "Making complex academic planning easy to understand and use.", color: "text-blue-600", bg: "bg-blue-100" },
                        { icon: Users, title: "Empowerment", desc: "Giving students the tools and data they need to take control of their future.", color: "text-purple-600", bg: "bg-purple-100" }
                    ].map((value, i) => (
                        <div key={i} className="liquid-glass p-8 text-center hover:-translate-y-2 transition-transform duration-300">
                            <div className={`mx-auto w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${value.bg} ${value.color}`}>
                                <value.icon className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold mb-3 text-slate-900">{value.title}</h3>
                            <p className="text-slate-600 text-sm leading-relaxed">{value.desc}</p>
                        </div>
                    ))}
                </section>

                {/* Founder & Developer */}
                <section className="max-w-2xl mx-auto text-center space-y-12 pt-10">
                    <h2 className="text-3xl font-bold text-slate-900">Founder & Developer</h2>

                    <div className="liquid-glass p-10 hover:-translate-y-2 transition-transform duration-300">
                        <div className="relative z-10 flex flex-col items-center">
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 p-1 mb-6 shadow-lg">
                                <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-3xl font-bold text-blue-600">
                                    N
                                </div>
                            </div>

                            <h3 className="text-2xl font-bold text-slate-900 mb-2">Natneal Belete</h3>
                            <p className="text-blue-600 font-medium mb-8">Founder & Developer</p>

                            <p className="text-slate-600 leading-relaxed mb-8 max-w-lg">
                                Hi, I'm Natneal, a community college student who built this app out of frustration with the transfer process. I wanted to create a solution that would help students like me navigate their journey with clarity and confidence.
                            </p>

                            <div className="flex gap-4">
                                <a
                                    href="https://github.com/natinew77-creator"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-900 hover:text-white transition-all hover:scale-110"
                                >
                                    <Github className="w-6 h-6" />
                                </a>
                                <a
                                    href="https://linkedin.com/in/natneal-belete"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-[#0077b5] hover:text-white transition-all hover:scale-110"
                                >
                                    <Linkedin className="w-6 h-6" />
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="py-12 border-t border-slate-200/60">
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

export default AboutPage;
