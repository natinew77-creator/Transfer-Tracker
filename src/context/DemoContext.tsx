import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { MOCK_COURSES, MOCK_TASKS, MOCK_ONBOARDING_DATA, generateMockProfile } from '@/data/mockData';

interface DemoContextType {
    isDemo: boolean;
    setIsDemo: (value: boolean) => void;
    demoCourses: any[];
    setDemoCourses: (courses: any[]) => void;
    demoTasks: any[];
    setDemoTasks: (tasks: any[]) => void;
    demoOnboarding: any;
    setDemoOnboarding: (data: any) => void;
    resetDemo: () => void;
    startFreshDemo: () => void;
}

const DemoContext = createContext<DemoContextType | undefined>(undefined);

export const DemoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isDemo, setIsDemo] = useState<boolean>(() => {
        return localStorage.getItem('isDemo') === 'true';
    });

    const [demoCourses, setDemoCourses] = useState<any[]>(MOCK_COURSES);
    const [demoTasks, setDemoTasks] = useState<any[]>(MOCK_TASKS);
    const [demoOnboarding, setDemoOnboarding] = useState<any>(MOCK_ONBOARDING_DATA);

    useEffect(() => {
        localStorage.setItem('isDemo', String(isDemo));

        // Ensure we always have data in demo mode
        if (isDemo && (demoCourses.length === 0 || !demoOnboarding.major)) {
            const { onboarding, courses, tasks } = generateMockProfile();
            setDemoCourses(courses);
            setDemoTasks(tasks);
            setDemoOnboarding(onboarding);
        }
    }, [isDemo, demoCourses.length, demoOnboarding.major]);

    // Listen for Auth Changes to disable Demo Mode
    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' || session) {
                setIsDemo(false);
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const resetDemo = () => {
        const { onboarding, courses, tasks } = generateMockProfile();
        setDemoCourses(courses);
        setDemoTasks(tasks);
        setDemoOnboarding(onboarding);
    };

    const startFreshDemo = () => {
        setDemoCourses([]);
        setDemoTasks([]);
        setDemoOnboarding({
            state: '',
            community_college: '',
            target_university: '',
            major: '',
            completed: false
        });
    };

    return (
        <DemoContext.Provider value={{
            isDemo,
            setIsDemo,
            demoCourses,
            setDemoCourses,
            demoTasks,
            setDemoTasks,
            demoOnboarding,
            setDemoOnboarding,
            resetDemo,
            startFreshDemo
        }}>
            {children}
        </DemoContext.Provider>
    );
};

export const useDemo = () => {
    const context = useContext(DemoContext);
    if (context === undefined) {
        throw new Error('useDemo must be used within a DemoProvider');
    }
    return context;
};
