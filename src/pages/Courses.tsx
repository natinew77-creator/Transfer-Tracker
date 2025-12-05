import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Plus, Trash2, Sparkles, Loader2, Upload, Pencil, GraduationCap, ChevronDown, ChevronUp } from 'lucide-react';
import { extractCoursesFromText } from '@/lib/gemini';
import { extractTextFromPdf } from '@/lib/pdf';
import { DndContext, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useDemo } from '@/context/DemoContext';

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

interface OnboardingData {
    state: string;
    community_college: string;
    target_university: string;
    major: string;
    required_credits?: number;
    program_requirements?: {
        gen_ed: number;
        major: number;
        elective: number;
    };
}

const DraggableCourse = ({ course, onGradeChange, onStatusChange, onDelete, onEdit }: {
    course: UserCourse;
    onGradeChange: (id: string, grade: string) => void;
    onStatusChange: (id: string, status: 'Not Started' | 'Enrolled' | 'Completed') => void;
    onDelete: (id: string) => void;
    onEdit: (course: UserCourse) => void;
}) => {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: course.id,
    });

    const style = {
        transform: CSS.Translate.toString(transform),
    };

    return (
        <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="touch-none">
            <div className={`p-4 flex items-center justify-between liquid-glass transition-all group cursor-grab active:cursor-grabbing border-l-4 ${course.status === 'Completed' ? 'border-l-green-500' :
                course.status === 'Enrolled' ? 'border-l-blue-500' :
                    'border-l-slate-300'
                } hover:-translate-y-1 hover:shadow-md`}>
                <div>
                    <h3 className="font-sans font-medium text-lg text-slate-900">{course.course_name}</h3>
                    <p className="text-sm text-slate-500 font-medium">{course.course_code}</p>
                </div>
                <div className="flex items-center gap-3" onPointerDown={(e) => e.stopPropagation()}>
                    {course.status !== 'Not Started' && (
                        <Select
                            value={course.grade || ''}
                            onValueChange={(value) => onGradeChange(course.id, value)}
                        >
                            <SelectTrigger className={`w-[70px] h-8 text-xs font-medium transition-colors ${course.grade === 'A' ? 'bg-green-50 text-green-700 border-green-200' :
                                course.grade === 'B' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                    course.grade === 'C' || course.grade === 'D' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                        course.grade === 'F' ? 'bg-red-50 text-red-700 border-red-200' :
                                            'bg-slate-50 border-slate-200 text-slate-600'
                                }`}>
                                <SelectValue placeholder="Grade" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                                {['A', 'B', 'C', 'D', 'F'].map((g) => (
                                    <SelectItem
                                        key={g}
                                        value={g}
                                        className="text-slate-900 font-medium focus:bg-blue-600 focus:text-white hover:bg-blue-600 hover:text-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white cursor-pointer"
                                    >
                                        {g}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                    <Select
                        value={course.status}
                        onValueChange={(value: 'Not Started' | 'Enrolled' | 'Completed') => onStatusChange(course.id, value)}
                    >
                        <SelectTrigger className={`w-[130px] h-8 text-xs font-medium border-slate-200 transition-colors ${course.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200' :
                            course.status === 'Enrolled' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-50 text-slate-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200'
                            }`}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                            <SelectItem value="Not Started" className="text-slate-900 font-medium focus:bg-blue-600 focus:text-white hover:bg-blue-600 hover:text-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white cursor-pointer">Not Started</SelectItem>
                            <SelectItem value="Enrolled" className="text-slate-900 font-medium focus:bg-blue-600 focus:text-white hover:bg-blue-600 hover:text-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white cursor-pointer">Enrolled</SelectItem>
                            <SelectItem value="Completed" className="text-slate-900 font-medium focus:bg-blue-600 focus:text-white hover:bg-blue-600 hover:text-white data-[state=checked]:bg-blue-600 data-[state=checked]:text-white cursor-pointer">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-sm transition-colors">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-white border-slate-100">
                            <DropdownMenuItem onClick={() => onEdit(course)} className="cursor-pointer hover:bg-blue-50 hover:text-blue-700 text-slate-700 focus:bg-blue-50 focus:text-blue-700">
                                <Pencil className="w-4 h-4 mr-2 text-slate-500" />
                                Edit Course
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(course.id)} className="text-red-600 cursor-pointer hover:bg-red-50 hover:text-red-700 focus:bg-red-50 focus:text-red-700">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Course
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
};

const DroppableSemester = ({ semester, courses, onGradeChange, onStatusChange, onDelete, onEdit }: {
    semester: string;
    courses: UserCourse[];
    onGradeChange: (id: string, grade: string) => void;
    onStatusChange: (id: string, status: 'Not Started' | 'Enrolled' | 'Completed') => void;
    onDelete: (id: string) => void;
    onEdit: (course: UserCourse) => void;
}) => {
    const { setNodeRef } = useDroppable({
        id: semester,
    });

    return (
        <div ref={setNodeRef} className="space-y-4 p-6 liquid-glass min-h-[150px]">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-3 border-b border-slate-100 pb-4">
                <span className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 text-sm font-bold">
                    {semester.split(' ')[0] === 'First' ? '1' :
                        semester.split(' ')[0] === 'Second' ? '2' :
                            semester.split(' ')[0] === 'Third' ? '3' :
                                semester.split(' ')[0] === 'Fourth' ? '4' : '#'}
                </span>
                {semester}
            </h3>
            <div className="grid gap-3">
                {courses.map((course) => (
                    <DraggableCourse
                        key={course.id}
                        course={course}
                        onGradeChange={onGradeChange}
                        onStatusChange={onStatusChange}
                        onDelete={onDelete}
                        onEdit={onEdit}
                    />
                ))}
                {courses.length === 0 && (
                    <div className="h-24 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-slate-400 text-sm font-medium bg-slate-50">
                        Drop courses here
                    </div>
                )}
            </div>
        </div>
    );
};

const Courses = () => {
    const [courses, setCourses] = useState<UserCourse[]>([]);
    const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
    const [loading, setLoading] = useState(true);
    const [newCourseName, setNewCourseName] = useState('');
    const [newCourseCode, setNewCourseCode] = useState('');
    const [newCourseSemester, setNewCourseSemester] = useState('');
    const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
    const [aiText, setAiText] = useState('');
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [editingCourse, setEditingCourse] = useState<UserCourse | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [courseToDelete, setCourseToDelete] = useState<string | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const navigate = useNavigate();
    const { toast } = useToast();

    const [universities, setUniversities] = useState<string[]>([]);
    const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);

    const { isDemo, demoCourses, setDemoCourses, demoOnboarding } = useDemo();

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
                if (demoOnboarding) {
                    setOnboardingData(demoOnboarding);
                    setUniversities([demoOnboarding.target_university]);
                }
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

            if (onboarding) {
                setOnboardingData(onboarding);
                setUniversities([onboarding.target_university]);
            }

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



    const handleStatusChange = async (courseId: string, newStatus: UserCourse['status']) => {
        if (isDemo) {
            setDemoCourses(demoCourses.map(c =>
                c.id === courseId ? { ...c, status: newStatus } : c
            ));
            setCourses(courses.map(c =>
                c.id === courseId ? { ...c, status: newStatus } : c
            ));
            toast({
                title: 'Updated',
                description: 'Course status updated successfully (Demo).',
            });
            return;
        }

        try {
            const { error } = await supabase
                .from('user_courses')
                .update({ status: newStatus })
                .eq('id', courseId);

            if (error) throw error;

            setCourses(courses.map(c =>
                c.id === courseId ? { ...c, status: newStatus } : c
            ));

            toast({
                title: 'Updated',
                description: 'Course status updated successfully.',
            });
        } catch (error: any) {
            toast({
                title: 'Error updating status',
                description: error.message,
                variant: 'destructive',
            });
        }
    };

    const handleGradeChange = async (courseId: string, newGrade: string) => {
        if (isDemo) {
            setDemoCourses(demoCourses.map(c =>
                c.id === courseId ? { ...c, grade: newGrade as any } : c
            ));
            setCourses(courses.map(c =>
                c.id === courseId ? { ...c, grade: newGrade as any } : c
            ));
            return;
        }

        try {
            const { error } = await supabase
                .from('user_courses')
                .update({ grade: newGrade })
                .eq('id', courseId);

            if (error) throw error;

            setCourses(courses.map(c =>
                c.id === courseId ? { ...c, grade: newGrade as any } : c
            ));
        } catch (error: any) {
            toast({
                title: 'Error updating grade',
                description: error.message,
                variant: 'destructive',
            });
        }
    };

    const normalizeSemester = (input: string) => {
        const lower = input.toLowerCase().trim();
        if (lower.includes('1') || lower.includes('first')) return 'First Semester';
        if (lower.includes('2') || lower.includes('second')) return 'Second Semester';
        if (lower.includes('3') || lower.includes('third')) return 'Third Semester';
        if (lower.includes('4') || lower.includes('fourth')) return 'Fourth Semester';
        return 'First Semester';
    };

    const handleAddCourse = async () => {
        if (!newCourseName || !newCourseCode) {
            toast({
                title: 'Error',
                description: 'Please enter both course name and code.',
                variant: 'destructive',
            });
            return;
        }

        const semester = newCourseSemester ? normalizeSemester(newCourseSemester) : 'First Semester';

        if (isDemo) {
            const newCourse: UserCourse = {
                id: `demo-new-${Date.now()}`,
                course_name: newCourseName,
                course_code: newCourseCode,
                status: 'Not Started',
                credits: 3,
                semester: semester,
                category: 'Elective'
            };
            setDemoCourses([...demoCourses, newCourse]);
            setCourses([...courses, newCourse]);
            setNewCourseName('');
            setNewCourseCode('');
            setNewCourseSemester('');
            toast({
                title: 'Success',
                description: `Course added to ${semester} (Demo).`,
            });
            return;
        }

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { data, error } = await supabase
                .from('user_courses')
                .insert({
                    user_id: session.user.id,
                    course_name: newCourseName,
                    course_code: newCourseCode,
                    status: 'Not Started',
                    credits: 3,
                    semester: semester
                })
                .select()
                .single();

            if (error) throw error;

            setCourses([...courses, data]);
            setNewCourseName('');
            setNewCourseCode('');
            setNewCourseSemester('');

            toast({
                title: 'Success',
                description: `Course added to ${semester}.`,
            });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            toast({
                title: 'Invalid file type',
                description: 'Please upload a PDF file.',
                variant: 'destructive',
            });
            return;
        }

        setIsAiLoading(true);
        try {
            const text = await extractTextFromPdf(file);
            setAiText(text);
            toast({
                title: 'PDF Parsed',
                description: 'Text extracted from PDF. You can edit it below before analyzing.',
            });
        } catch (error: any) {
            toast({
                title: 'Error parsing PDF',
                description: 'Could not extract text from the file.',
                variant: 'destructive',
            });
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const file = e.dataTransfer.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            toast({
                title: 'Invalid file type',
                description: 'Please upload a PDF file.',
                variant: 'destructive',
            });
            return;
        }

        setIsAiLoading(true);
        try {
            const text = await extractTextFromPdf(file);
            setAiText(text);
            toast({
                title: 'PDF Parsed',
                description: 'Text extracted from PDF. You can edit it below before analyzing.',
            });
        } catch (error: any) {
            toast({
                title: 'Error parsing PDF',
                description: 'Could not extract text from the file.',
                variant: 'destructive',
            });
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleAiImport = async () => {
        if (!aiText.trim()) {
            toast({
                title: 'Error',
                description: 'Please paste some text to analyze.',
                variant: 'destructive',
            });
            return;
        }

        const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
        if (!apiKey) {
            toast({
                title: 'Configuration Error',
                description: 'Gemini API Key is missing. Please add VITE_GEMINI_API_KEY to your .env file.',
                variant: 'destructive',
            });
            return;
        }

        setIsAiLoading(true);
        try {
            const extractionResult = await extractCoursesFromText(aiText, apiKey);
            const extractedCourses = Array.isArray(extractionResult) ? extractionResult : extractionResult.courses;
            const totalCreditsRequired = Array.isArray(extractionResult) ? 60 : extractionResult.total_credits_required;

            if (extractedCourses.length === 0) {
                toast({
                    title: 'No courses found',
                    description: 'Could not identify any courses in the text.',
                    variant: 'destructive',
                });
                setIsAiLoading(false);
                return;
            }

            if (isDemo) {
                const uniqueNewCourses = extractedCourses.filter(newCourse =>
                    !courses.some(existing => existing.course_code === newCourse.course_code)
                );

                if (uniqueNewCourses.length === 0) {
                    toast({
                        title: 'No new courses',
                        description: 'All courses found in the text are already in your list.',
                    });
                    setIsAiDialogOpen(false);
                    setAiText('');
                    setIsAiLoading(false);
                    return;
                }

                const newCourses = uniqueNewCourses.map((c, i) => ({
                    id: `demo-ai-${Date.now()}-${i}`,
                    course_name: c.course_name,
                    course_code: c.course_code,
                    semester: c.semester || 'Unscheduled',
                    status: 'Not Started' as const,
                    credits: c.credits || 3,
                    category: c.category as any
                }));

                setDemoCourses([...demoCourses, ...newCourses]);
                setCourses([...courses, ...newCourses]);

                toast({
                    title: 'Success!',
                    description: `Imported ${uniqueNewCourses.length} new courses (Demo).`,
                });

                setIsAiDialogOpen(false);
                setAiText('');
                setIsAiLoading(false);
                return;
            }

            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            if (totalCreditsRequired && onboardingData) {
                const updates: any = { required_credits: totalCreditsRequired };

                // If AI returned specific requirements breakdown, save it
                if (!Array.isArray(extractionResult) && extractionResult.requirements) {
                    updates.program_requirements = extractionResult.requirements;
                }

                await supabase
                    .from('onboarding_data')
                    .update(updates)
                    .eq('user_id', session.user.id);

                setOnboardingData({
                    ...onboardingData,
                    required_credits: totalCreditsRequired,
                    program_requirements: !Array.isArray(extractionResult) ? extractionResult.requirements : undefined
                });
            }

            const uniqueNewCourses = extractedCourses.filter(newCourse =>
                !courses.some(existing => existing.course_code === newCourse.course_code)
            );

            if (uniqueNewCourses.length === 0) {
                toast({
                    title: 'No new courses',
                    description: 'All courses found in the text are already in your list.',
                });
                setIsAiDialogOpen(false);
                setAiText('');
                setIsAiLoading(false);
                return;
            }

            const newCourses = uniqueNewCourses.map(c => ({
                user_id: session.user.id,
                course_name: c.course_name,
                course_code: c.course_code,
                semester: c.semester || 'Unscheduled',
                status: 'Not Started',
                credits: c.credits || 3,
                category: c.category // Save the category
            }));

            const { data, error } = await supabase
                .from('user_courses')
                .insert(newCourses)
                .select();

            if (error) throw error;

            if (data) {
                setCourses([...courses, ...data]);
            }

            const skippedCount = extractedCourses.length - uniqueNewCourses.length;
            toast({
                title: 'Success!',
                description: `Imported ${uniqueNewCourses.length} new courses.${skippedCount > 0 ? ` Skipped ${skippedCount} duplicates.` : ''}`,
            });

            setIsAiDialogOpen(false);
            setAiText('');

        } catch (error: any) {
            toast({
                title: 'Import Failed',
                description: error.message,
                variant: 'destructive',
            });
        } finally {
            setIsAiLoading(false);
        }
    };

    const deleteSingleCourse = async (courseId: string) => {
        if (isDemo) {
            setDemoCourses(demoCourses.filter(c => c.id !== courseId));
            setCourses(courses.filter(c => c.id !== courseId));
            toast({
                title: 'Deleted',
                description: 'Course removed successfully (Demo).',
            });
            setIsDeleteDialogOpen(false);
            setCourseToDelete(null);
            return;
        }

        try {
            await supabase.from('user_courses').delete().eq('id', courseId);
            setCourses(courses.filter(c => c.id !== courseId));
            toast({
                title: 'Deleted',
                description: 'Course removed successfully.',
            });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        }
        setIsDeleteDialogOpen(false);
        setCourseToDelete(null);
    };

    const deleteAllCourses = async () => {
        if (isDemo) {
            setDemoCourses([]);
            setCourses([]);
            toast({
                title: 'All courses deleted',
                description: 'Your course list has been cleared (Demo).',
            });
            setIsDeleteDialogOpen(false);
            setCourseToDelete(null);
            return;
        }

        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session) return;

            const { error } = await supabase
                .from('user_courses')
                .delete()
                .eq('user_id', session.user.id);

            if (error) throw error;

            setCourses([]);
            toast({
                title: 'All courses deleted',
                description: 'Your course list has been cleared.',
            });
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        }
        setIsDeleteDialogOpen(false);
        setCourseToDelete(null);
    };

    const handleDeleteClick = (courseId: string) => {
        setCourseToDelete(courseId);
        setIsDeleteDialogOpen(true);
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over) return;

        const courseId = active.id as string;
        const newSemester = over.id as string;

        const course = courses.find(c => c.id === courseId);
        if (!course || course.semester === newSemester) return;

        if (isDemo) {
            setDemoCourses(demoCourses.map(c =>
                c.id === courseId ? { ...c, semester: newSemester } : c
            ));
            setCourses(courses.map(c =>
                c.id === courseId ? { ...c, semester: newSemester } : c
            ));
            toast({
                title: 'Moved',
                description: `Course moved to ${newSemester} (Demo)`,
            });
            return;
        }

        setCourses(courses.map(c =>
            c.id === courseId ? { ...c, semester: newSemester } : c
        ));

        try {
            const { error } = await supabase
                .from('user_courses')
                .update({ semester: newSemester })
                .eq('id', courseId);

            if (error) throw error;

            toast({
                title: 'Moved',
                description: `Course moved to ${newSemester}`,
            });
        } catch (error: any) {
            setCourses(courses.map(c =>
                c.id === courseId ? { ...c, semester: course.semester } : c
            ));
            toast({
                title: 'Error moving course',
                description: error.message,
                variant: 'destructive',
            });
        }
    };

    // Dynamic semester generation
    const maxSemester = courses.reduce((max, course) => {
        const match = course.semester?.match(/(\d+)/);
        if (match) {
            const num = parseInt(match[1]);
            return num > max ? num : max;
        }
        // Handle word-based semesters
        if (course.semester === 'First Semester') return Math.max(max, 1);
        if (course.semester === 'Second Semester') return Math.max(max, 2);
        if (course.semester === 'Third Semester') return Math.max(max, 3);
        if (course.semester === 'Fourth Semester') return Math.max(max, 4);
        if (course.semester === 'Fifth Semester') return Math.max(max, 5);
        if (course.semester === 'Sixth Semester') return Math.max(max, 6);
        if (course.semester === 'Seventh Semester') return Math.max(max, 7);
        if (course.semester === 'Eighth Semester') return Math.max(max, 8);
        return max;
    }, 4); // Default to at least 4 semesters

    const semesters = Array.from({ length: maxSemester }, (_, i) => {
        const num = i + 1;
        const ordinal = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth'][i] || `${num}th`;
        return `${ordinal} Semester`;
    });

    const handleUpdateCourse = async () => {
        if (!editingCourse) return;

        if (isDemo) {
            setDemoCourses(demoCourses.map(c =>
                c.id === editingCourse.id ? editingCourse : c
            ));
            setCourses(courses.map(c =>
                c.id === editingCourse.id ? editingCourse : c
            ));
            toast({
                title: 'Success',
                description: 'Course updated successfully (Demo).',
            });
            setIsEditOpen(false);
            return;
        }

        try {
            const { error } = await supabase
                .from('user_courses')
                .update({
                    course_name: editingCourse.course_name,
                    course_code: editingCourse.course_code,
                    grade: editingCourse.grade,
                    credits: editingCourse.credits
                })
                .eq('id', editingCourse.id);

            if (error) throw error;

            setCourses(courses.map(c =>
                c.id === editingCourse.id ? editingCourse : c
            ));

            toast({
                title: 'Success',
                description: 'Course updated successfully.',
            });
            setIsEditOpen(false);
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message,
                variant: 'destructive',
            });
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">My Courses</h1>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-slate-500">
                        <p>Manage your academic plan and progress.</p>
                        {onboardingData?.target_university && (
                            <>
                                <span className="hidden md:inline text-slate-300">•</span>
                                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/40 backdrop-blur-md border border-white/50 shadow-sm text-slate-800 text-sm font-medium hover:bg-white/60 transition-all cursor-default">
                                    <GraduationCap className="w-4 h-4 text-blue-600" />
                                    <span>Target: <span className="font-bold text-blue-700">{onboardingData.target_university}</span></span>
                                </div>
                            </>
                        )}
                    </div>
                </div>


            </div>



            <Card className="mb-8 liquid-glass border-none bg-transparent transition-all duration-300">
                <CardHeader className="flex flex-row items-center justify-between cursor-pointer" onClick={() => setIsAddCourseOpen(!isAddCourseOpen)}>
                    <CardTitle className="flex items-center gap-2 text-slate-900">
                        <div className={`p-1 rounded-full transition-colors ${isAddCourseOpen ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                            {isAddCourseOpen ? <ChevronUp className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </div>
                        Add Custom Course
                    </CardTitle>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="gap-2 bg-white border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 transition-colors">
                                    <Sparkles className="w-4 h-4" />
                                    AI Import
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px] bg-white">
                                <DialogHeader>
                                    <DialogTitle className="text-slate-900">Import from Transfer Guide</DialogTitle>
                                    <DialogDescription className="text-slate-500">
                                        Upload your college's transfer guide PDF. AI will extract and organize the courses for you.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="flex items-center justify-center w-full">
                                        <label
                                            htmlFor="dropzone-file"
                                            className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors"
                                            onDragOver={handleDragOver}
                                            onDrop={handleDrop}
                                        >
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Upload className="w-8 h-8 mb-2 text-slate-400" />
                                                <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload PDF</span></p>
                                                <p className="text-xs text-slate-500">or drag and drop</p>
                                            </div>
                                            <input id="dropzone-file" type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
                                        </label>
                                    </div>
                                    <div className="relative">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t border-slate-200" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-white px-2 text-slate-500">Or paste text</span>
                                        </div>
                                    </div>
                                    <Textarea
                                        placeholder="Paste course text here..."
                                        value={aiText}
                                        onChange={(e) => setAiText(e.target.value)}
                                        className="min-h-[100px] bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
                                    />
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleAiImport} disabled={isAiLoading} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                                        {isAiLoading ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Analyzing...
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="w-4 h-4 mr-2" />
                                                Import Courses
                                            </>
                                        )}
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                {isAddCourseOpen && (
                    <CardContent className="animate-in slide-in-from-top-2 duration-200">
                        <div className="flex gap-4 items-end bg-white/50 p-6 rounded-xl border border-slate-200/50 shadow-sm backdrop-blur-sm">
                            <div className="flex-1 space-y-2">
                                <label className="text-sm font-medium text-slate-700">Course Name</label>
                                <Input
                                    placeholder="e.g. Introduction to Psychology"
                                    value={newCourseName}
                                    onChange={(e) => setNewCourseName(e.target.value)}
                                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <div className="w-48 space-y-2">
                                <label className="text-sm font-medium text-slate-700">Course Code</label>
                                <Input
                                    placeholder="e.g. PSY 101"
                                    value={newCourseCode}
                                    onChange={(e) => setNewCourseCode(e.target.value)}
                                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <div className="w-48 space-y-2">
                                <label className="text-sm font-medium text-slate-700">Semester</label>
                                <Input
                                    placeholder="e.g. First Semester"
                                    value={newCourseSemester}
                                    onChange={(e) => setNewCourseSemester(e.target.value)}
                                    className="bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-blue-500"
                                />
                            </div>
                            <Button onClick={handleAddCourse} className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                                <Plus className="w-4 h-4" />
                                Add
                            </Button>
                        </div>
                    </CardContent>
                )}
            </Card>

            <DndContext onDragEnd={handleDragEnd}>
                <div className="grid md:grid-cols-2 gap-6">
                    {semesters.map((semester) => (
                        <DroppableSemester
                            key={semester}
                            semester={semester}
                            courses={courses.filter(c => c.semester === semester)}
                            onGradeChange={handleGradeChange}
                            onStatusChange={handleStatusChange}
                            onDelete={handleDeleteClick}
                            onEdit={(course) => {
                                setEditingCourse(course);
                                setIsEditOpen(true);
                            }}
                        />
                    ))}
                </div>
            </DndContext>

            {/* Edit Course Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="sm:max-w-[425px] bg-white">
                    <DialogHeader>
                        <DialogTitle>Edit Course</DialogTitle>
                        <DialogDescription>
                            Make changes to your course details here.
                        </DialogDescription>
                    </DialogHeader>
                    {editingCourse && (
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-slate-700">Course Name</label>
                                <Input
                                    value={editingCourse.course_name}
                                    onChange={(e) => setEditingCourse({ ...editingCourse, course_name: e.target.value })}
                                    className="bg-white border-slate-200 text-slate-900"
                                />
                            </div>
                            <div className="grid gap-2">
                                <label className="text-sm font-medium text-slate-700">Course Code</label>
                                <Input
                                    value={editingCourse.course_code}
                                    onChange={(e) => setEditingCourse({ ...editingCourse, course_code: e.target.value })}
                                    className="bg-white border-slate-200 text-slate-900"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2">
                                    <label className="text-sm font-medium text-slate-700">Credits</label>
                                    <Input
                                        type="number"
                                        value={editingCourse.credits}
                                        onChange={(e) => setEditingCourse({ ...editingCourse, credits: parseInt(e.target.value) || 0 })}
                                        className="bg-slate-50 border-slate-200"
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleUpdateCourse} className="bg-blue-600 text-white">
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent className="bg-white">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Course</AlertDialogTitle>
                        <AlertDialogDescription>
                            Would you like to delete only this course, or delete ALL courses?
                            <br /><br />
                            <span className="font-semibold text-red-600">Warning: Deleting all courses cannot be undone.</span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                        <AlertDialogCancel onClick={() => { setIsDeleteDialogOpen(false); setCourseToDelete(null); }}>Cancel</AlertDialogCancel>
                        <Button
                            variant="destructive"
                            onClick={deleteAllCourses}
                            className="bg-red-700 hover:bg-red-800"
                        >
                            Delete All Courses
                        </Button>
                        <Button
                            variant="default"
                            onClick={() => courseToDelete && deleteSingleCourse(courseToDelete)}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            Delete This Course
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};
export default Courses;
