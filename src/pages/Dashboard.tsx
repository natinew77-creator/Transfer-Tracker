import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { GraduationCap, LogOut, BookOpen, Award, Target, Plus, Trash2 } from 'lucide-react';

interface UserCourse {
  id: string;
  course_name: string;
  course_code: string;
  status: 'Not Started' | 'Enrolled' | 'Completed';
  grade: string | null;
}

interface OnboardingData {
  state: string;
  community_college: string;
  target_university: string;
  major: string;
}

const Dashboard = () => {
  const [courses, setCourses] = useState<UserCourse[]>([]);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseCode, setNewCourseCode] = useState('');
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

  const handleStatusChange = async (courseId: string, status: string) => {
    try {
      await supabase
        .from('user_courses')
        .update({ status, grade: status !== 'Completed' ? null : undefined })
        .eq('id', courseId);

      setCourses(courses.map(c =>
        c.id === courseId ? { ...c, status: status as any, grade: status !== 'Completed' ? null : c.grade } : c
      ));

      toast({
        title: 'Updated',
        description: 'Course status updated successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleGradeChange = async (courseId: string, grade: string) => {
    try {
      await supabase
        .from('user_courses')
        .update({ grade })
        .eq('id', courseId);

      setCourses(courses.map(c => c.id === courseId ? { ...c, grade } : c));
    } catch (error: any) {
      toast({
        title: 'Error',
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

  const completedCount = courses.filter(c => c.status === 'Completed').length;
  const totalCount = courses.length;
  const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getAdvice = () => {
    const remaining = totalCount - completedCount;
    if (remaining === 0) return "Congratulations! You've completed all your courses!";
    if (remaining <= 2) return `Almost there! Just ${remaining} course${remaining === 1 ? '' : 's'} left.`;
    if (progressPercentage < 25) return "You're just getting started. Focus on completing your foundational courses first.";
    if (progressPercentage < 50) return "Great progress! Keep up the momentum and stay focused on your enrolled courses.";
    if (progressPercentage < 75) return "You're over halfway there! Consider reaching out to your advisor to plan your transfer timeline.";
    return `Excellent work! You have ${remaining} courses remaining. Make sure to apply to your target university soon!`;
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
                  {completedCount} of {totalCount} courses completed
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
                <span>Completed: {completedCount}</span>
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
              <CardHeader>
                <CardTitle className="text-lg">Add Custom Course</CardTitle>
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

            {/* Course Cards */}
            <div className="grid gap-4 md:grid-cols-2">
              {courses.map(course => (
                <Card key={course.id} className="border-2 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{course.course_name}</CardTitle>
                        <CardDescription>{course.course_code}</CardDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCourse(course.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Status</label>
                      <Select
                        value={course.status}
                        onValueChange={(value) => handleStatusChange(course.id, value)}
                      >
                        <SelectTrigger className="border-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Not Started">Not Started</SelectItem>
                          <SelectItem value="Enrolled">Enrolled</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {course.status === 'Completed' && (
                      <div>
                        <label className="text-sm font-medium mb-2 block">Grade</label>
                        <Select
                          value={course.grade || ''}
                          onValueChange={(value) => handleGradeChange(course.id, value)}
                        >
                          <SelectTrigger className="border-2">
                            <SelectValue placeholder="Select grade" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="A">A</SelectItem>
                            <SelectItem value="B">B</SelectItem>
                            <SelectItem value="C">C</SelectItem>
                            <SelectItem value="D">D</SelectItem>
                            <SelectItem value="F">F</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="advisor">
            <Card className="border-2">
              <CardHeader>
                <CardTitle>Your Personalized Advice</CardTitle>
                <CardDescription>Based on your current progress</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-primary/10 rounded-lg border-l-4 border-primary">
                  <p className="text-foreground font-medium">{getAdvice()}</p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Your Profile</h3>
                  {onboardingData && (
                    <div className="grid gap-2 text-sm">
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-muted-foreground">State:</span>
                        <span className="font-medium">{onboardingData.state}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-muted-foreground">Current College:</span>
                        <span className="font-medium">{onboardingData.community_college}</span>
                      </div>
                      <div className="flex justify-between py-2 border-b">
                        <span className="text-muted-foreground">Target University:</span>
                        <span className="font-medium">{onboardingData.target_university}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-muted-foreground">Major:</span>
                        <span className="font-medium">{onboardingData.major}</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
