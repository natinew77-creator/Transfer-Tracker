import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Database, Activity, Share2, Lock, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PrivacyPolicy = () => {
    const navigate = useNavigate();

    const sections = [
        {
            icon: Database,
            title: "1. Data Collected",
            content: (
                <div className="space-y-4">
                    <p>We collect information that you provide directly to us. This includes:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li><span className="font-semibold">Personally Identifiable Information (PII):</span> Name, email address, and other contact details when you register for an account.</li>
                        <li><span className="font-semibold">Academic Data:</span> Course history, grades, GPA, target schools, and major preferences that you input into the tracker.</li>
                    </ul>
                </div>
            ),
            color: "text-blue-600",
            bg: "bg-blue-100"
        },
        {
            icon: Activity,
            title: "2. How Data Is Used",
            content: (
                <div className="space-y-4">
                    <p>We use the information we collect for various purposes, including to:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>Provide, maintain, and improve our Service.</li>
                        <li>Personalize your experience and provide tailored transfer recommendations via our AI Advisor.</li>
                        <li>Monitor and analyze trends, usage, and activities in connection with our Service.</li>
                        <li>Communicate with you about updates, security alerts, and support messages.</li>
                    </ul>
                </div>
            ),
            color: "text-teal-600",
            bg: "bg-teal-100"
        },
        {
            icon: Share2,
            title: "3. Data Sharing",
            content: "We value your privacy. Your Academic Data is NOT sold, rented, or shared with third parties for marketing purposes. We may share data with service providers who perform services on our behalf (e.g., hosting, analytics) and are bound by confidentiality agreements. We may also disclose information if required by law.",
            color: "text-purple-600",
            bg: "bg-purple-100"
        },
        {
            icon: Lock,
            title: "4. Data Security",
            content: "We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction. We use industry-standard encryption and security protocols to safeguard your data.",
            color: "text-red-600",
            bg: "bg-red-100"
        },
        {
            icon: UserCheck,
            title: "5. User Rights",
            content: "You have the right to access, update, or delete your personal information at any time. You can manage your account settings directly within the application. If you wish to delete your account and all associated data, you may do so through the settings page or by contacting our support team.",
            color: "text-orange-600",
            bg: "bg-orange-100"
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
                        Privacy Policy
                    </h1>
                    <p className="text-xl text-slate-600 leading-relaxed">
                        Your privacy is important to us. Here is how we handle your data.
                    </p>
                </header>

                {/* Policy Sections */}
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

export default PrivacyPolicy;
