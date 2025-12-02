import { useNavigate } from 'react-router-dom';
import { ArrowLeft, HelpCircle, User, Settings, Calculator, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const HelpCenter = () => {
    const navigate = useNavigate();

    const sections = [
        {
            icon: HelpCircle,
            title: "General",
            questions: [
                {
                    q: "What is Transfer Tracker?",
                    a: "Transfer Tracker is a comprehensive platform designed to empower community college students to navigate their transfer journey with confidence. It helps you track your courses, GPA, and progress towards your target university."
                },
                {
                    q: "Is Transfer Tracker free to use?",
                    a: "Yes, Transfer Tracker is completely free for students. Our mission is to democratize access to higher education and ensure every student has the tools they need to succeed."
                }
            ],
            color: "text-blue-600",
            bg: "bg-blue-100"
        },
        {
            icon: User,
            title: "Account & Data",
            questions: [
                {
                    q: "How is my data used?",
                    a: "We use your academic data (courses, grades, major) solely to provide personalized transfer recommendations and track your progress. We do not sell your data to third parties."
                },
                {
                    q: "How do I delete my account?",
                    a: "You can delete your account and all associated data at any time by going to Settings > Danger Zone and clicking 'Delete Account'. This action is irreversible."
                }
            ],
            color: "text-purple-600",
            bg: "bg-purple-100"
        },
        {
            icon: Calculator,
            title: "Features",
            questions: [
                {
                    q: "How does the GPA Calculator work?",
                    a: "Our GPA calculator uses the grades and credit hours you input for each course to calculate your cumulative GPA. It updates in real-time as you add or edit courses."
                },
                {
                    q: "Are the transfer requirements accurate?",
                    a: "We strive to keep our database up-to-date with the latest transfer requirements. However, university policies can change, so we always recommend verifying with your academic advisor."
                }
            ],
            color: "text-teal-600",
            bg: "bg-teal-100"
        }
    ];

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

            <main className="container mx-auto px-6 pb-20 space-y-12">
                {/* Header */}
                <header className="text-center max-w-3xl mx-auto space-y-6 pt-10">
                    <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                        Help Center
                    </h1>
                    <p className="text-xl text-slate-600 leading-relaxed">
                        Frequently asked questions and support resources.
                    </p>
                </header>

                {/* FAQ Sections */}
                <div className="max-w-4xl mx-auto space-y-8">
                    {sections.map((section, index) => (
                        <div
                            key={index}
                            className="liquid-glass p-8 md:p-10 hover:-translate-y-1 transition-transform duration-300"
                        >
                            <div className="flex items-start gap-6">
                                <div className={`p-3 rounded-2xl ${section.bg} ${section.color} shrink-0`}>
                                    <section.icon className="w-6 h-6" />
                                </div>
                                <div className="space-y-6 w-full">
                                    <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
                                    <div className="space-y-6">
                                        {section.questions.map((item, i) => (
                                            <div key={i} className="space-y-2">
                                                <h3 className="font-semibold text-lg text-slate-800">{item.q}</h3>
                                                <p className="text-slate-600 leading-relaxed">{item.a}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Contact Support */}
                <div className="max-w-2xl mx-auto text-center space-y-8 pt-10">
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold text-slate-900">Still have questions?</h2>
                        <p className="text-slate-600">We're here to help. Reach out to our support team.</p>
                    </div>

                    <Button
                        size="lg"
                        className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-8 py-6 text-lg shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all hover:-translate-y-1"
                        onClick={() => window.location.href = 'mailto:transfertracker10@gmail.com'}
                    >
                        <MessageCircle className="mr-2 w-5 h-5" />
                        Contact Support
                    </Button>
                </div>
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

export default HelpCenter;
