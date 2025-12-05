import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

import AdvisorChat from '@/components/AdvisorChat';
import { Loader2, GraduationCap } from 'lucide-react';
import { useDemo } from '@/context/DemoContext';

const Advisor = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [onboardingData, setOnboardingData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { toast } = useToast();

    const { isDemo, demoCourses, demoOnboarding } = useDemo();

    const checkAuth = useCallback(async () => {
        if (isDemo) return;
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            navigate('/auth');
        }
    }, [isDemo, navigate]);

    const loadData = useCallback(async () => {
        try {
            if (isDemo) {
                if (demoOnboarding) setOnboardingData(demoOnboarding);
                setCourses(demoCourses);
                setLoading(false);
                return;
            }

            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data: onboarding } = await supabase
                .from('onboarding_data')
                .select('*')
                .eq('user_id', session.user.id)
                .single();

            if (onboarding) setOnboardingData(onboarding);

            const { data: userCourses } = await supabase
                .from('user_courses')
                .select('*')
                .eq('user_id', session.user.id)
                .order('created_at', { ascending: true });

            setCourses(userCourses || []);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    }, [isDemo, demoOnboarding, demoCourses, toast]);

    useEffect(() => {
        checkAuth();
        loadData();
    }, [checkAuth, loadData]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-slate-500">Loading advisor...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
                    <h1 className="text-3xl font-bold text-slate-900">Academic Advisor</h1>
                    {onboardingData?.target_university && (
                        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/40 backdrop-blur-md border border-white/50 shadow-sm text-slate-800 text-sm font-medium hover:bg-white/60 transition-all cursor-default w-fit">
                            <GraduationCap className="w-4 h-4 text-blue-600" />
                            <span>Target: <span className="font-bold text-blue-700">{onboardingData.target_university}</span></span>
                        </div>
                    )}
                </div>
                <p className="text-slate-500 mt-1">Get personalized guidance for your transfer journey.</p>
            </div>

            <div className="max-w-4xl mx-auto">
                <AdvisorChat courses={courses} onboardingData={onboardingData} />
            </div>
        </div>
    );
};

export default Advisor;
