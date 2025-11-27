import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Target, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { getAiAdvice, AiAdvice } from '@/lib/gemini';
import { AnimatePresence, motion } from 'framer-motion';
import AdvisorInsights from './AdvisorInsights';

interface AdvisorTabProps {
    courses: any[];
    onboardingData: any;
}

const AdvisorTab = ({ courses, onboardingData }: AdvisorTabProps) => {
    const [advice, setAdvice] = useState<AiAdvice | null>(null);
    const [loading, setLoading] = useState(false);
    const { toast } = useToast();

    const handleGenerateAdvice = async () => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            toast({
                title: 'Configuration Error',
                description: 'Gemini API Key is missing.',
                variant: 'destructive',
            });
            return;
        }

        setLoading(true);
        try {
            const result = await getAiAdvice(courses, onboardingData, apiKey);
            setAdvice(result);
            toast({
                title: 'Analysis Complete',
                description: 'Your personalized plan is ready.',
            });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'On Track': return 'text-green-600 bg-green-100 border-green-200';
            case 'At Risk': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
            case 'Needs Attention': return 'text-red-600 bg-red-100 border-red-200';
            default: return 'text-gray-600 bg-gray-100 border-gray-200';
        }
    };

    return (
        <div className="space-y-6">
            <Card className="border-2 border-primary/20 shadow-sm">
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-2xl flex items-center gap-2">
                                <Sparkles className="w-6 h-6 text-primary" />
                                AI Personal Advisor
                            </CardTitle>
                            <CardDescription>
                                Get real-time analysis on your 2-year transfer plan and GPA goals.
                            </CardDescription>
                        </div>
                        <Button
                            onClick={handleGenerateAdvice}
                            disabled={loading}
                            className="bg-gradient-to-r from-primary to-accent hover:opacity-90"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Target className="mr-2 h-4 w-4" />
                                    Generate Plan
                                </>
                            )}
                        </Button>
                    </div>
                </CardHeader>
            </Card>

            <AnimatePresence>
                {advice && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: "circOut" }}
                        className="overflow-hidden"
                    >
                        <AdvisorInsights
                            advice={{
                                gpa_analysis: advice.gpa_analysis,
                                timeline_analysis: advice.timeline_check,
                                recommendations: [
                                    advice.status === 'On Track' ? 'Swap "Intro to Art" for "Art History" to meet IGETC' : 'Add "Summer Statistics" to catch up',
                                    'Schedule meeting with UMD rep',
                                    'Submit TAG application'
                                ],
                                next_steps: advice.next_steps
                            }}
                            gpa={3.5} // TODO: Pass actual GPA
                        />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdvisorTab;
