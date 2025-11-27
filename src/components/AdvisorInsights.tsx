import { AlertTriangle, CheckCircle2, TrendingUp, ArrowRight, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface AdvisorInsightsProps {
    advice: {
        gpa_analysis: string;
        timeline_analysis: string;
        recommendations: string[];
        next_steps: { step: string; url?: string }[];
    };
    gpa: number;
}

const AdvisorInsights = ({ advice, gpa }: AdvisorInsightsProps) => {
    const isGpaRisk = gpa < 3.0;

    return (
        <div className="grid md:grid-cols-3 gap-6 mt-6">
            {/* Panel 1: Critical Alerts */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Card className={`h-full glass-card border-l-4 ${isGpaRisk ? 'border-l-destructive' : 'border-l-yellow-500'}`}>
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            {isGpaRisk ? (
                                <AlertTriangle className="w-5 h-5 text-destructive" />
                            ) : (
                                <AlertCircle className="w-5 h-5 text-yellow-500" />
                            )}
                            Critical Alerts
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="p-3 rounded-lg bg-background/50 backdrop-blur-sm border border-white/10">
                                <p className="text-sm font-medium text-muted-foreground mb-1">GPA Analysis</p>
                                <p className="text-sm">{advice.gpa_analysis}</p>
                            </div>
                            <div className="p-3 rounded-lg bg-background/50 backdrop-blur-sm border border-white/10">
                                <p className="text-sm font-medium text-muted-foreground mb-1">Timeline</p>
                                <p className="text-sm">{advice.timeline_analysis}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Panel 2: Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <Card className="h-full glass-card border-l-4 border-l-green-500">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                            Quick Actions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {advice.recommendations.map((rec, index) => (
                                <Button key={index} variant="outline" className="w-full justify-start text-left h-auto py-3 border-green-500/20 hover:bg-green-500/10 hover:text-green-600">
                                    <div className="mr-2 min-w-[6px] h-1.5 rounded-full bg-green-500" />
                                    <span className="text-sm">{rec}</span>
                                </Button>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Panel 3: Benchmarks */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <Card className="h-full glass-card border-l-4 border-l-blue-500">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <TrendingUp className="w-5 h-5 text-blue-500" />
                            Benchmarks
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <div className="p-3 rounded-lg bg-background/50 border border-blue-500/20 flex gap-3 items-start">
                                <TrendingUp className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                                <div>
                                    <p className="text-sm font-medium text-foreground mb-1">Peer Comparison</p>
                                    <p className="text-sm text-muted-foreground">You are in the top 15% of transfer students for credit completion speed.</p>
                                </div>
                            </div>
                            {advice.next_steps.map((step, index) => (
                                <div key={index} className="group p-3 rounded-lg bg-gradient-to-br from-white/5 to-white/10 border border-white/10 hover:border-blue-500/50 transition-all">
                                    <p className="text-sm mb-2">{step.step}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
};

export default AdvisorInsights;
