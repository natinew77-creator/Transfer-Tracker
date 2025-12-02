import { useState } from 'react';
import { ChevronDown, ChevronRight, Check, X, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface RequirementItem {
    name: string;
    credits: number;
    status: 'completed' | 'in-progress' | 'to-do';
    courseCode?: string;
}

interface RequirementCategory {
    id: string;
    title: string;
    requiredCredits: number;
    earnedCredits: number;
    items: RequirementItem[];
}

interface UserCourse {
    id: string;
    course_name: string;
    course_code: string;
    status: 'Not Started' | 'Enrolled' | 'Completed';
    grade?: 'A' | 'B' | 'C' | 'D' | 'F';
    semester?: string;
    credits?: number;
    category?: 'Gen Ed' | 'Major' | 'Elective';
}

interface DegreeAuditProps {
    courses: UserCourse[];
    gpa: number;
    requirements?: {
        gen_ed: number;
        major: number;
        elective: number;
    };
}

const DegreeAudit = ({ courses, gpa, requirements }: DegreeAuditProps) => {
    // Simple heuristic to categorize courses
    const categorizeCourses = () => {
        const genEds: RequirementItem[] = [];
        const majorReqs: RequirementItem[] = [];
        const electives: RequirementItem[] = [];

        let genEdCredits = 0;
        let majorCredits = 0;
        let electiveCredits = 0;

        let genEdTotal = 0;
        let majorTotal = 0;
        let electiveTotal = 0;

        courses.forEach(course => {
            const credits = course.credits || 3;
            const status = course.status === 'Completed' ? 'completed' : course.status === 'Enrolled' ? 'in-progress' : 'to-do';
            const item: RequirementItem = {
                name: course.course_name,
                credits: credits,
                status: status,
                courseCode: course.course_code
            };

            // Priority 1: Use AI-assigned category
            if (course.category === 'Gen Ed') {
                genEds.push(item);
                genEdTotal += credits;
                if (status === 'completed') genEdCredits += credits;
            } else if (course.category === 'Major') {
                majorReqs.push(item);
                majorTotal += credits;
                if (status === 'completed') majorCredits += credits;
            } else if (course.category === 'Elective') {
                electives.push(item);
                electiveTotal += credits;
                if (status === 'completed') electiveCredits += credits;
            }
            // Priority 2: Fallback to Heuristics
            else if (/^(ENGL|MATH|HIST|PSYC|SOCY|COMM|BIOL|CHEM|PHYS|ARTT|GEN ED|ARTD|HUMD|BSSD|NSLD|NSND)/i.test(course.course_code)) {
                genEds.push(item);
                genEdTotal += credits;
                if (status === 'completed') genEdCredits += credits;
            }
            // Heuristic: CMSC, DATA, CYBR -> Major (assuming CS major for demo)
            else if (/^(CMSC|DATA|CYBR)/i.test(course.course_code)) {
                majorReqs.push(item);
                majorTotal += credits;
                if (status === 'completed') majorCredits += credits;
            }
            // Everything else -> Elective
            else {
                electives.push(item);
                electiveTotal += credits;
                if (status === 'completed') electiveCredits += credits;
            }
        });

        return {
            genEds, majorReqs, electives,
            genEdCredits, majorCredits, electiveCredits,
            genEdTotal, majorTotal, electiveTotal
        };
    };

    const {
        genEds, majorReqs, electives,
        genEdCredits, majorCredits, electiveCredits,
        genEdTotal, majorTotal, electiveTotal
    } = categorizeCourses();

    const categories: RequirementCategory[] = [
        {
            id: 'gen-ed',
            title: 'I. General Education (Gen-Eds)',
            requiredCredits: genEdTotal > 0 ? genEdTotal : (requirements?.gen_ed || 40),
            earnedCredits: genEdCredits,
            items: genEds.length > 0 ? genEds : [{ name: 'No Gen Ed courses added', credits: 0, status: 'to-do' }]
        },
        {
            id: 'major',
            title: 'II. Major Requirements',
            requiredCredits: majorTotal > 0 ? majorTotal : (requirements?.major || 60),
            earnedCredits: majorCredits,
            items: majorReqs.length > 0 ? majorReqs : [{ name: 'No Major courses added', credits: 0, status: 'to-do' }]
        },
        {
            id: 'electives',
            title: 'III. Electives',
            requiredCredits: electiveTotal > 0 ? electiveTotal : (requirements?.elective || 20),
            earnedCredits: electiveCredits,
            items: electives.length > 0 ? electives : [{ name: 'No Elective courses added', credits: 0, status: 'to-do' }]
        }
    ];

    const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

    const toggleCategory = (id: string) => {
        setExpandedCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <Check className="w-4 h-4 text-green-600" />;
            case 'in-progress': return <div className="w-3 h-3 rounded-full bg-yellow-400" />;
            case 'to-do': return <X className="w-4 h-4 text-red-400" />;
            default: return <AlertCircle className="w-4 h-4 text-slate-400" />;
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'completed': return 'Completed';
            case 'in-progress': return 'In Progress';
            case 'to-do': return 'To Do';
            default: return 'Unknown';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'text-green-700 bg-green-50 border-green-200';
            case 'in-progress': return 'text-yellow-700 bg-yellow-50 border-yellow-200';
            case 'to-do': return 'text-red-700 bg-red-50 border-red-200';
            default: return 'text-slate-700 bg-slate-50 border-slate-200';
        }
    };

    const minGpa = 3.00;
    const isGpaMet = gpa >= minGpa;

    return (
        <div className="space-y-6 w-full animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                Transfer Requirement Audit
            </h2>

            <div className="space-y-4">
                {categories.map((category) => {
                    const progress = Math.min(100, (category.earnedCredits / category.requiredCredits) * 100);
                    const isExpanded = expandedCategories.includes(category.id);

                    return (
                        <Card key={category.id} className="liquid-glass border-none shadow-sm overflow-hidden mb-4 bg-white/40">
                            <div
                                className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                                onClick={() => toggleCategory(category.id)}
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                                        <h3 className="font-semibold text-slate-900">{category.title}</h3>
                                    </div>
                                    <div className="flex items-center gap-4 pl-8">
                                        <Progress value={progress} className="h-2 w-32" />
                                        <span className="text-sm text-slate-900 font-bold">
                                            {category.earnedCredits} / {category.requiredCredits} Credits
                                        </span>
                                        <span className="text-xs text-slate-600 font-medium">({Math.round(progress)}% Done)</span>
                                    </div>
                                </div>
                                <div className="hidden md:block">
                                    {progress >= 100 ? (
                                        <div className="flex items-center gap-2 text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full text-sm">
                                            <Check className="w-4 h-4" />
                                            Completed
                                        </div>
                                    ) : (
                                        <div className="text-sm text-slate-600 font-medium">
                                            {category.requiredCredits - category.earnedCredits} credits remaining
                                        </div>
                                    )}
                                </div>
                            </div>

                            {isExpanded && (
                                <div className="border-t border-slate-100 bg-slate-50/50 p-4 pl-12 space-y-3">
                                    {category.items.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                                            <div>
                                                <div className="font-medium text-slate-900">{item.name}</div>
                                                <div className="text-xs text-slate-500 mt-0.5">
                                                    Requirement: {item.credits} Credits {item.courseCode && `• ${item.courseCode}`}
                                                </div>
                                            </div>
                                            <div className={cn("flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border", getStatusColor(item.status))}>
                                                {getStatusIcon(item.status)}
                                                {getStatusText(item.status)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </Card>
                    );
                })}

                {/* GPA Section */}
                <Card className="liquid-glass border-none shadow-sm bg-white/40">
                    <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5" /> {/* Spacer for alignment */}
                            <h3 className="font-semibold text-slate-900">IV. Minimum Transfer GPA</h3>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-sm font-medium text-slate-900">
                                Current: <span className={isGpaMet ? "text-green-600" : "text-yellow-600"}>{gpa.toFixed(2)}</span> / Required: {minGpa.toFixed(2)}
                            </div>
                            {isGpaMet ? (
                                <div className="flex items-center gap-2 text-green-600 font-medium bg-green-50 px-3 py-1 rounded-full text-sm">
                                    <Check className="w-4 h-4" />
                                    Completed
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 text-yellow-600 font-medium bg-yellow-50 px-3 py-1 rounded-full text-sm">
                                    <AlertCircle className="w-4 h-4" />
                                    Needs Attention
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default DegreeAudit;
