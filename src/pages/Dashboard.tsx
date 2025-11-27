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
import { GraduationCap, LogOut, BookOpen, Award, Target, Plus, Trash2, Sparkles, Loader2, Upload } from 'lucide-react';
import { extractCoursesFromText } from '@/lib/gemini';
import { extractTextFromPdf } from '@/lib/pdf';
import AdvisorTab from '@/components/AdvisorTab';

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

const Dashboard = () => {
  const [courses, setCourses] = useState<UserCourse[]>([]);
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
          <Button variant="outline" onClick={handleLogout} size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Progress Card */}
        <Card className="mb-8 border-2 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-3xl mb-2">
                  {progressPercentage}% Ready to Transfer
                </CardTitle>
                <CardDescription className="text-base">
                  {completedCredits} of {totalCreditsGoal} credits completed
                  {Number(calculateGPA()) > 0 && (
                    <span className="ml-4 font-semibold text-primary">
                      Current GPA: {calculateGPA()}
                    </span>
                  )}
                </CardDescription>
              </div>
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Award className="w-10 h-10 text-white" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={progressPercentage} className="h-4 mb-4" />
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive" />
                <span>Not Started: {courses.filter(c => c.status === 'Not Started').length}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-warning" />
                <span>Enrolled: {courses.filter(c => c.status === 'Enrolled').length}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-success" />
                <span>Completed: {courses.filter(c => c.status === 'Completed').length}</span>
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
            {/* Add Course Card */}
            <Card className="border-2 border-dashed">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg">Add Custom Course</CardTitle>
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
                <div className="flex gap-3">
                  <Input
                    placeholder="Course Name"
                    value={newCourseName}
                    onChange={(e) => setNewCourseName(e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Code"
                    value={newCourseCode}
                    onChange={(e) => setNewCourseCode(e.target.value)}
                    className="w-32"
                  />
                  <Button onClick={handleAddCourse} className="bg-primary">
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Course List Grouped by Semester */}
            {Object.entries(
              courses.reduce((groups, course) => {
                const semester = course.semester || 'Unscheduled';
                if (!groups[semester]) groups[semester] = [];
                groups[semester].push(course);
                return groups;
              }, {} as Record<string, UserCourse[]>)
            ).sort((a, b) => {
              if (a[0] === 'Unscheduled') return 1;
              if (b[0] === 'Unscheduled') return -1;

              const semesterOrder: Record<string, number> = {
                'First Semester': 1,
                'Second Semester': 2,
                'Third Semester': 3,
                'Fourth Semester': 4,
                'Fifth Semester': 5,
                'Sixth Semester': 6,
                'Seventh Semester': 7,
                'Eighth Semester': 8
              };

              const orderA = semesterOrder[a[0]] || 99;
              const orderB = semesterOrder[b[0]] || 99;

              if (orderA !== orderB) {
                return orderA - orderB;
              }

              return a[0].localeCompare(b[0]);
            }).map(([semester, semesterCourses]) => (
              <div key={semester} className="space-y-4">
                <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  {semester}
                </h3>
                <div className="grid gap-4">
                  {semesterCourses.map((course) => (
                    <Card key={course.id} className="p-4 flex items-center justify-between hover:shadow-md transition-shadow">
                      <div>
                        <h3 className="font-semibold text-lg">{course.course_name}</h3>
                        <p className="text-sm text-muted-foreground">{course.course_code}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        {course.status === 'Completed' && (
                          <Select
                            value={course.grade || ''}
                            onValueChange={(value) => handleGradeChange(course.id, value)}
                          >
                            <SelectTrigger className="w-[70px]">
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
                          onValueChange={(value: any) => handleStatusChange(course.id, value)}
                        >
                          <SelectTrigger className={`w-[140px] ${course.status === 'Completed' ? 'bg-green-100 text-green-800 border-green-200' :
                            course.status === 'Enrolled' ? 'bg-blue-100 text-blue-800 border-blue-200' : ''
                            }`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Not Started">Not Started</SelectItem>
                            <SelectItem value="Enrolled">Enrolled</SelectItem>
                            <SelectItem value="Completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                          onClick={() => handleDeleteCourse(course.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ))}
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
