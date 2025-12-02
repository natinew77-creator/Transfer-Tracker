import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield, Scale, FileText, AlertTriangle, Lock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const TermsOfService = () => {
    const navigate = useNavigate();

    const sections = [
        {
            icon: Scale,
            title: "1. Limitation of Liability",
            content: "Transfer Tracker provides guidance and information for educational purposes only. While we strive to provide accurate and up-to-date data, we do not guarantee admission to any institution or the absolute accuracy of external college data, transfer requirements, or course equivalencies. Users should verify all information directly with the respective institutions. Transfer Tracker is not liable for any academic or financial decisions made based on the information provided on this platform.",
            color: "text-blue-600",
            bg: "bg-blue-100"
        },
        {
            icon: Shield,
            title: "2. Intellectual Property (IP)",
            content: "All content, features, and functionality of the Transfer Tracker platform, including but not limited to code, design, logos, and text, are the exclusive property of Transfer Tracker and are protected by intellectual property laws. However, any data input by the user, such as grades, course history, and personal academic records, remains the sole property of the user.",
            color: "text-purple-600",
            bg: "bg-purple-100"
        },
        {
            icon: FileText,
            title: "3. User Conduct",
            content: (
                <div className="space-y-4">
                    <p>By using Transfer Tracker, you agree to use the service for lawful purposes only. You agree not to:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>Engage in any activity that interferes with or disrupts the service.</li>
                        <li>Attempt to gain unauthorized access to the platform, user accounts, or computer systems.</li>
                        <li>Use the platform for any illegal or unauthorized purpose.</li>
                        <li>Harass, abuse, or harm another person or group.</li>
                    </ul>
                </div>
            ),
            color: "text-teal-600",
            bg: "bg-teal-100"
        },
        {
            icon: AlertTriangle,
            title: "4. Termination",
            content: "We reserve the right to terminate or suspend your account and access to the Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms. Upon termination, your right to use the Service will immediately cease.",
            color: "text-red-600",
            bg: "bg-red-100"
        },
        {
            icon: RefreshCw,
            title: "5. Service Changes",
            content: "We reserve the right to withdraw or amend our Service, and any service or material we provide via the Service, in our sole discretion without notice. We will not be liable if for any reason all or any part of the Service is unavailable at any time or for any period. We may also update features and pricing at any time.",
            color: "text-orange-600",
            bg: "bg-orange-100"
        },
        {
            icon: Lock,
            title: "6. Disclaimer",
            content: "THE SERVICE IS PROVIDED ON AN \"AS IS\" AND \"AS AVAILABLE\" BASIS. TRANSFER TRACKER MAKES NO REPRESENTATIONS OR WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, AS TO THE OPERATION OF THEIR SERVICES, OR THE INFORMATION, CONTENT OR MATERIALS INCLUDED THEREIN. YOU EXPRESSLY AGREE THAT YOUR USE OF THESE SERVICES, THEIR CONTENT, AND ANY SERVICES OR ITEMS OBTAINED FROM US IS AT YOUR SOLE RISK.",
            color: "text-slate-600",
            bg: "bg-slate-100"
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
                        Terms of Service
                    </h1>
                    <p className="text-xl text-slate-600 leading-relaxed">
                        Please read these terms carefully before using Transfer Tracker.
                    </p>
                </header>

                {/* Terms Sections */}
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
                                <div className="space-y-4">
                                    <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
                                    <div className="text-slate-600 leading-relaxed text-lg">
                                        {section.content}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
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

export default TermsOfService;
