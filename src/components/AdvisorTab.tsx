import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Target, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { getAiAdvice, AiAdvice } from '@/lib/gemini';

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

            {advice && (
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Status Card */}
                    <Card className={`border-2 ${getStatusColor(advice.status)}`}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                {advice.status === 'On Track' ? <CheckCircle className="w-5 h-5" /> :
                                    advice.status === 'At Risk' ? <TrendingUp className="w-5 h-5" /> :
                                        <AlertTriangle className="w-5 h-5" />}
                                Status: {advice.status}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="font-medium">
                                {advice.status === 'On Track' ? 'You are making great progress towards your goals!' :
                                    advice.status === 'At Risk' ? 'You need to adjust your plan to stay on schedule.' :
                                        'Immediate action is required to meet your transfer timeline.'}
                            </p>
                        </CardContent>
                    </Card>

                    {/* Timeline Analysis */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-blue-500" />
                                Timeline Check
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{advice.timeline_check}</p>
                        </CardContent>
                    </Card>

                    {/* GPA Analysis */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Target className="w-5 h-5 text-purple-500" />
                                GPA Strategy
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{advice.gpa_analysis}</p>
                        </CardContent>
                    </Card>

                    {/* Next Steps */}
                    <Card className="md:col-span-2 border-l-4 border-primary">
                        <CardHeader>
                            <CardTitle className="text-lg">Recommended Next Steps</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3">
                                {advice.next_steps.map((stepItem, index) => (
                                    <li key={index} className="flex items-start gap-3 p-3 bg-secondary/20 rounded-lg">
                                        <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 text-sm font-bold">
                                            {index + 1}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium mb-1">{stepItem.step}</p>
                                            {stepItem.url && (
                                                <a
                                                    href={stepItem.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-xs text-primary hover:underline flex items-center gap-1"
                                                >
                                                    Open Resource <Sparkles className="w-3 h-3" />
                                                </a>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default AdvisorTab;
