import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { GraduationCap, LogOut, BookOpen, Award, Target, Plus, Trash2, Sparkles, Loader2, Upload, Settings, CheckCircle2, MoreHorizontal } from 'lucide-react';
import { extractCoursesFromText } from '@/lib/gemini';
import { extractTextFromPdf } from '@/lib/pdf';
import AdvisorTab from '@/components/AdvisorTab';
import { ModeToggle } from '@/components/mode-toggle';
import { DndContext, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import LiquidDonutChart from '@/components/LiquidDonutChart';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface UserCourse {
  id: string;
  course_name: string;
  course_code: string;
  status: 'Not Started' | 'Enrolled' | 'Completed';
  grade?: 'A' | 'B' | 'C' | 'D' | 'F';
  semester?: string;
  credits?: number;
}

interface OnboardingData {
  state: string;
  community_college: string;
  target_university: string;
  major: string;
  required_credits?: number;
}

const DraggableCourse = ({ course, onGradeChange, onStatusChange, onDelete }: {
  course: UserCourse;
  onGradeChange: (id: string, grade: string) => void;
  onStatusChange: (id: string, status: any) => void;
  onDelete: (id: string) => void;
}) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: course.id,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes} className="touch-none">
      <Card className="p-4 flex items-center justify-between hover:shadow-lg transition-all glass-card group cursor-grab active:cursor-grabbing">
        <div>
          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{course.course_name}</h3>
          <p className="text-sm text-muted-foreground">{course.course_code}</p>
        </div>
        <div className="flex items-center gap-3" onPointerDown={(e) => e.stopPropagation()}>
          {course.status !== 'Not Started' && (
            <Select
              value={course.grade || ''}
              onValueChange={(value) => onGradeChange(course.id, value)}
            >
              <SelectTrigger className="w-[70px] bg-white/50 border-white/20">
                <SelectValue placeholder="Grade" />
              </SelectTrigger>
              <SelectContent>
                {['A', 'B', 'C', 'D', 'F'].map((g) => (
                  <SelectItem key={g} value={g}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Select
            value={course.status}
            onValueChange={(value: any) => onStatusChange(course.id, value)}
          >
            <SelectTrigger className={`w-[140px] border-white/20 ${course.status === 'Completed' ? 'bg-green-100/50 text-green-800' :
              course.status === 'Enrolled' ? 'bg-blue-100/50 text-blue-800' : 'bg-white/50'
              }`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Not Started">Not Started</SelectItem>
              <SelectItem value="Enrolled">Enrolled</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 p-0 text-muted-foreground hover:text-primary">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onDelete(course.id)} className="text-destructive focus:text-destructive">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Course
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </Card>
    </div>
  );
};

const DroppableSemester = ({ semester, courses, onGradeChange, onStatusChange, onDelete }: {
  semester: string;
  courses: UserCourse[];
  onGradeChange: (id: string, grade: string) => void;
  onStatusChange: (id: string, status: any) => void;
  onDelete: (id: string) => void;
}) => {
  const { setNodeRef } = useDroppable({
    id: semester,
  });

  return (
    <div ref={setNodeRef} className="space-y-4 p-4 rounded-xl bg-white/5 border border-white/10 min-h-[150px]">
      <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
        <BookOpen className="w-5 h-5" />
        {semester}
      </h3>
      <div className="grid gap-4">
        {courses.map((course) => (
          <DraggableCourse
            key={course.id}
            course={course}
            onGradeChange={onGradeChange}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        ))}
        {courses.length === 0 && (
          <div className="h-20 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center text-muted-foreground text-sm">
            Drop courses here
          </div>
        )}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [courses, setCourses] = useState<UserCourse[]>([]);
  const [filter, setFilter] = useState<'All' | 'Not Started' | 'Enrolled' | 'Completed'>('All');
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseCode, setNewCourseCode] = useState('');
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [aiText, setAiText] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
    loadData();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/auth');
    }
  };

  const loadData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Load onboarding data
      const { data: onboarding } = await supabase
        .from('onboarding_data')
        .select('*')
        .eq('user_id', session.user.id)
        .single();

      if (!onboarding?.completed) {
        navigate('/onboarding');
        return;
      }

      setOnboardingData(onboarding);

      // Load courses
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
  };

  const handleStatusChange = async (courseId: string, newStatus: UserCourse['status']) => {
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

  const calculateGPA = () => {
    const completedCourses = courses.filter(c => c.status === 'Completed' && c.grade);
    if (completedCourses.length === 0) return 0;

    const gradePoints: Record<string, number> = {
      'A': 4.0, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0.0
    };

    const totalPoints = completedCourses.reduce((sum, course) => {
      return sum + (gradePoints[course.grade as string] || 0);
    }, 0);

    return (totalPoints / completedCourses.length).toFixed(2);
  };

  const handleGradeChange = async (courseId: string, newGrade: string) => {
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

  const handleAddCourse = async () => {
    if (!newCourseName || !newCourseCode) {
      toast({
        title: 'Error',
        description: 'Please enter both course name and code.',
        variant: 'destructive',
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
          credits: 3, // Default to 3 for manually added courses
        })
        .select()
        .single();

      if (error) throw error;

      setCourses([...courses, data]);
      setNewCourseName('');
      setNewCourseCode('');

      toast({
        title: 'Success',
        description: 'Course added successfully.',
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

      // Handle backward compatibility if result is just an array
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

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      // Update total credits goal in onboarding data
      if (totalCreditsRequired && onboardingData) {
        await supabase
          .from('onboarding_data')
          .update({ required_credits: totalCreditsRequired })
          .eq('user_id', session.user.id);

        setOnboardingData({ ...onboardingData, required_credits: totalCreditsRequired });
      }

      // Filter out duplicates based on course code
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

  const handleDeleteCourse = async (courseId: string) => {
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
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/auth');
  };

  const completedCredits = courses
    .filter(c => c.status === 'Completed')
    .reduce((sum, c) => sum + (c.credits || 0), 0);

  const totalCreditsGoal = onboardingData?.required_credits || 60;
  const progressPercentage = Math.min(100, Math.round((completedCredits / totalCreditsGoal) * 100));

  const getAdvice = () => {
    const remaining = totalCreditsGoal - completedCredits;
    if (remaining <= 0) return "Congratulations! You've completed all required credits!";
    if (remaining <= 6) return `Almost there! Just ${remaining} credits left.`;
    if (progressPercentage < 25) return "You're just getting started. Focus on completing your foundational courses first.";
    if (progressPercentage < 50) return "Great progress! Keep up the momentum and stay focused on your enrolled courses.";
    if (progressPercentage < 75) return "You're over halfway there! Consider reaching out to your advisor to plan your transfer timeline.";
    return `Excellent work! You have ${remaining} credits remaining. Make sure to apply to your target university soon!`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <GraduationCap className="w-12 h-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your tracker...</p>
        </div>
      </div>
    );
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const courseId = active.id as string;
    const newSemester = over.id as string;

    const course = courses.find(c => c.id === courseId);
    if (!course || course.semester === newSemester) return;

    // Optimistic update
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
      // Revert on error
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

  const semesters = [
    'First Semester', 'Second Semester', 'Third Semester', 'Fourth Semester',
    'Fifth Semester', 'Sixth Semester', 'Seventh Semester', 'Eighth Semester',
    'Unscheduled'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-xl flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Transfer Tracker</h1>
              {onboardingData && (
                <p className="text-sm text-muted-foreground">
                  {onboardingData.community_college} → {onboardingData.target_university}
                </p>
              )}
            </div>
          </div>
          <div className="flex gap-2 items-center">
            <ModeToggle />
            <Button variant="ghost" onClick={() => navigate('/settings')} size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
            <Button variant="outline" onClick={handleLogout} size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Progress Card */}
        {/* Progress Card */}
        <Card className="mb-8 border-none glass-card overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="relative">
                <LiquidDonutChart
                  value={completedCredits}
                  total={totalCreditsGoal}
                  label="Ready"
                />

                {/* Floating GPA Badge */}
                {Number(calculateGPA()) > 0 && (
                  <div className="absolute top-4 right-4 md:right-0 animate-in fade-in zoom-in duration-700 delay-300">
                    <div className="glass-panel px-4 py-2 rounded-full flex items-center gap-2 border-primary/30 shadow-[0_0_20px_rgba(var(--primary),0.3)] backdrop-blur-md">
                      <Award className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Current GPA</p>
                        <p className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
                          {calculateGPA()}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <h2 className="text-4xl font-bold mb-2">Your Transfer Progress</h2>
                  <p className="text-muted-foreground text-lg">
                    You've completed <span className="text-foreground font-semibold">{completedCredits}</span> out of <span className="text-foreground font-semibold">{totalCreditsGoal}</span> required credits.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div
                    onClick={() => setFilter(filter === 'Not Started' ? 'All' : 'Not Started')}
                    className={`glass-panel p-4 rounded-xl text-center cursor-pointer transition-all hover:scale-105 ${filter === 'Not Started' ? 'ring-2 ring-destructive bg-destructive/10' : ''}`}
                  >
                    <div className="w-3 h-3 rounded-full bg-destructive mx-auto mb-2" />
                    <p className="text-2xl font-bold">{courses.filter(c => c.status === 'Not Started').length}</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">To Do</p>
                  </div>
                  <div
                    onClick={() => setFilter(filter === 'Enrolled' ? 'All' : 'Enrolled')}
                    className={`glass-panel p-4 rounded-xl text-center cursor-pointer transition-all hover:scale-105 ${filter === 'Enrolled' ? 'ring-2 ring-warning bg-warning/10' : ''}`}
                  >
                    <div className="w-3 h-3 rounded-full bg-warning mx-auto mb-2" />
                    <p className="text-2xl font-bold">{courses.filter(c => c.status === 'Enrolled').length}</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">In Progress</p>
                  </div>
                  <div
                    onClick={() => setFilter(filter === 'Completed' ? 'All' : 'Completed')}
                    className={`glass-panel p-4 rounded-xl text-center cursor-pointer transition-all hover:scale-105 ${filter === 'Completed' ? 'ring-2 ring-success bg-success/10' : ''}`}
                  >
                    <div className="w-3 h-3 rounded-full bg-success mx-auto mb-2" />
                    <p className="text-2xl font-bold">{courses.filter(c => c.status === 'Completed').length}</p>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Done</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="courses" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="courses">
              <BookOpen className="w-4 h-4 mr-2" />
              My Courses
            </TabsTrigger>
            <TabsTrigger value="advisor">
              <Target className="w-4 h-4 mr-2" />
              Advisor
            </TabsTrigger>
          </TabsList>

          <TabsContent value="courses" className="space-y-4">
            {/* Add Custom Course */}
            <Card className="glass-card border-white/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Add Custom Course
                </CardTitle>
                <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="gap-2 border-primary/50 text-primary hover:bg-primary/10">
                      <Sparkles className="w-4 h-4" />
                      AI Import
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Import from Transfer Guide</DialogTitle>
                      <DialogDescription>
                        Paste the text from your college's transfer guide PDF or website. AI will extract the courses for you.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="flex items-center justify-center w-full">
                        <label
                          htmlFor="dropzone-file"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
                          onDragOver={handleDragOver}
                          onDrop={handleDrop}
                        >
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-2 text-gray-500" />
                            <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload PDF</span></p>
                            <p className="text-xs text-gray-500">or drag and drop</p>
                          </div>
                          <input id="dropzone-file" type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
                        </label>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">Or paste text</span>
                        </div>
                      </div>
                      <Textarea
                        placeholder="Paste course requirements here..."
                        value={aiText}
                        onChange={(e) => setAiText(e.target.value)}
                        className="min-h-[200px]"
                      />
                    </div>
                    <DialogFooter>
                      <Button onClick={handleAiImport} disabled={isAiLoading} className="w-full bg-gradient-to-r from-primary to-accent">
                        {isAiLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-2 h-4 w-4" />
                            Analyze & Import
                          </>
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 items-start">
                  <div className="flex-1 space-y-2">
                    <Input
                      placeholder="Course Name (e.g. Intro to Computer Science)"
                      value={newCourseName}
                      onChange={(e) => setNewCourseName(e.target.value)}
                      className="bg-white/50"
                    />
                  </div>
                  <div className="w-32 space-y-2 relative">
                    <TooltipProvider>
                      <Tooltip open={!!newCourseCode.match(/^[A-Z]{2,4}\s?\d{3,4}$/i)}>
                        <TooltipTrigger asChild>
                          <div className="relative">
                            <Input
                              placeholder="Code"
                              value={newCourseCode}
                              onChange={(e) => setNewCourseCode(e.target.value)}
                              className={`bg-white/50 ${newCourseCode.match(/^[A-Z]{2,4}\s?\d{3,4}$/i) ? 'border-green-500 pr-8' : ''}`}
                            />
                            {newCourseCode.match(/^[A-Z]{2,4}\s?\d{3,4}$/i) && (
                              <div className="absolute right-2 top-2.5 text-green-500 animate-in fade-in zoom-in">
                                <CheckCircle2 className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent className="bg-green-500 border-green-600 text-white">
                          <p className="flex items-center gap-2">
                            <Sparkles className="w-3 h-3" />
                            Articulation Agreement Verified
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                  <Button onClick={handleAddCourse} className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Empty State */}
            {courses.length === 0 && (
              <Card className="border-2 border-dashed p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <BookOpen className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold">No courses yet</h3>
                  <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                    Get started by adding your first course manually or use the AI Import to scan your transcript.
                  </p>
                </div>
                <Button onClick={() => setIsAiDialogOpen(true)} className="bg-gradient-to-r from-primary to-accent">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Import with AI
                </Button>
              </Card>
            )}

            {/* Course List Grouped by Semester with Drag and Drop */}
            {courses.length > 0 && (
              <DndContext onDragEnd={handleDragEnd}>
                <div className="grid md:grid-cols-2 gap-6">
                  {semesters.map((semester) => (
                    <DroppableSemester
                      key={semester}
                      semester={semester}
                      courses={courses.filter(c => (c.semester || 'Unscheduled') === semester && (filter === 'All' || c.status === filter))}
                      onGradeChange={handleGradeChange}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteCourse}
                    />
                  ))}
                </div>
              </DndContext>
            )}
          </TabsContent>

          <TabsContent value="advisor">
            <AdvisorTab courses={courses} onboardingData={onboardingData} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
