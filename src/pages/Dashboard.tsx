import { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Loader2, ArrowRight, PartyPopper, Trophy, GraduationCap, X } from 'lucide-react';
import {
  RadialBarChart,
  RadialBar,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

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
  program_requirements?: {
    gen_ed: number;
    major: number;
    elective: number;
  };
}


import DegreeAudit from '@/components/DegreeAudit';
import { useDemo } from '@/context/DemoContext';

const Dashboard = () => {
  const [courses, setCourses] = useState<UserCourse[]>([]);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState('Student');
  const [programRequirements, setProgramRequirements] = useState<{
    gen_ed: number;
    major: number;
    elective: number;
  } | undefined>(undefined);
  const [showTip, setShowTip] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  const { isDemo, demoCourses, demoOnboarding, startFreshDemo } = useDemo();

  const checkAuth = useCallback(async () => {
    if (isDemo) return; // Allow access in demo mode
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/auth');
    }
  }, [isDemo, navigate]);

  const loadData = useCallback(async () => {
    try {
      if (isDemo) {
        setStudentName('Guest');
        setOnboardingData(demoOnboarding);
        if (demoOnboarding?.program_requirements) {
          setProgramRequirements(demoOnboarding.program_requirements);
        }
        setCourses(demoCourses);
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;

      if (session.user.user_metadata.full_name) {
        setStudentName(session.user.user_metadata.full_name.split(' ')[0]);
      }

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
      if (onboarding.program_requirements) {
        setProgramRequirements(onboarding.program_requirements);
      }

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
  }, [isDemo, demoOnboarding, demoCourses, navigate, toast]);

  useEffect(() => {
    checkAuth();
    loadData();
  }, [checkAuth, loadData]);

  const calculateGPA = () => {
    const completedCourses = courses.filter(c => c.status === 'Completed' && c.grade);
    if (completedCourses.length === 0) return '0.00';

    const gradePoints: Record<string, number> = {
      'A': 4.0, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0.0
    };

    const totalPoints = completedCourses.reduce((sum, course) => {
      return sum + (gradePoints[course.grade as string] || 0) * (course.credits || 3);
    }, 0);

    const totalGradedCredits = completedCourses.reduce((sum, course) => {
      return sum + (course.credits || 3);
    }, 0);

    return (totalPoints / totalGradedCredits).toFixed(2);
  };

  const completedCredits = courses.filter(c => c.status === 'Completed').reduce((sum, c) => sum + (c.credits || 0), 0);
  const requiredCredits = onboardingData?.required_credits || 60;
  const gpa = parseFloat(calculateGPA());

  const advice = useMemo(() => {
    const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

    if (completedCredits >= (onboardingData?.required_credits || 60)) {
      return getRandom([
        "Congratulations! You have completed all your transfer requirements. You are ready to apply to your target university!",
        "You've crossed the finish line! All requirements are met. Time to submit those applications!",
        "Incredible work! You're fully transfer-ready. Good luck with your applications!",
        "All systems go! Your roadmap is complete. You're ready for the next chapter."
      ]);
    }

    if (completedCredits < 15) {
      return getRandom([
        "You're just getting started. Focus on completing your foundational courses first.",
        "The journey of a thousand miles begins with a single step. Keep knocking out those gen-eds!",
        "Great start! Focus on building a strong GPA in these early semesters.",
        "Welcome to the start of your journey. Consistency is key right now."
      ]);
    }

    if (gpa >= 3.5) {
      return getRandom([
        "Excellent work! Your GPA is strong. Consider looking into honors programs or scholarships.",
        "You're performing at a top tier! Have you considered applying for merit-based transfer scholarships?",
        "Outstanding academic performance! You'll be a competitive candidate for top universities.",
        "Keep it up! Your high GPA opens doors to many competitive programs."
      ]);
    }

    if (gpa >= 3.0) {
      return getRandom([
        "Good progress. Keep maintaining your grades to ensure a smooth transfer.",
        "You're on the right track. Consistency will get you to your goal.",
        "Solid work so far. Keep pushing to maintain or improve your standing.",
        "You're doing well! A steady GPA is the key to a successful transfer."
      ]);
    }

    return getRandom([
      "Consider meeting with an advisor to discuss strategies for improving your GPA.",
      "Don't get discouraged. Focus on retaking key courses or utilizing tutoring resources.",
      "It's not too late to turn things around. Identify your weak spots and tackle them.",
      "A few strong semesters can make a big difference. Focus on upward trends."
    ]);
  }, [completedCredits, gpa, onboardingData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }



  // Data for GPA Gauge
  const gpaData = [
    {
      name: 'GPA',
      uv: gpa,
      pv: 4.0,
      fill: '#2563EB',
    },
  ];

  // Data for Transfer Progress Donut
  const progressData = [
    { name: 'Completed', value: completedCredits },
    { name: 'Remaining', value: Math.max(0, requiredCredits - completedCredits) },
  ];
  const progressColors = ['#2563EB', '#E2E8F0'];

  // Data for Course Breakdown Bar Chart
  const breakdownData = [
    {
      name: 'To Do',
      count: courses.filter(c => c.status === 'Not Started').length,
    },
    {
      name: 'In Progress',
      count: courses.filter(c => c.status === 'Enrolled').length,
    },
    {
      name: 'Done',
      count: courses.filter(c => c.status === 'Completed').length,
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">


      {/* Header */}
      <div>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
          <h1 className="text-3xl font-bold text-slate-900">
            {onboardingData?.target_university ? `${onboardingData.target_university} Roadmap` : 'Transfer Roadmap'}
          </h1>
          {onboardingData?.target_university && (
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/40 backdrop-blur-md border border-white/50 shadow-sm text-slate-800 text-sm font-medium hover:bg-white/60 transition-all cursor-default">
              <GraduationCap className="w-4 h-4 text-blue-600" />
              <span>Target: <span className="font-bold text-blue-700">{onboardingData.target_university}</span></span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-3 text-slate-500">
          <span className="font-medium text-slate-900">{studentName}</span>
          <span>•</span>
          <span>{onboardingData?.major || 'General Studies'}</span>
          <span>•</span>
          <span>{onboardingData?.community_college}</span>
        </div>
      </div>

      {/* Demo Mode Banner */}
      {isDemo && (
        <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl p-1 shadow-lg animate-in fade-in slide-in-from-top-4">
          <div className="bg-white/95 backdrop-blur-sm rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-full text-indigo-600">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Demo Mode Active</h3>
                <p className="text-sm text-slate-600">You are viewing a sample profile.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick Tip Banner */}
      {showTip && (
        <div className="liquid-glass p-6 relative overflow-hidden animate-in fade-in slide-in-from-top-2 duration-500">
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <Sparkles className="w-32 h-32 text-yellow-500" />
          </div>
          <div className="relative z-10 flex items-start gap-5">
            <div className="rounded-2xl bg-yellow-100/80 p-3 shrink-0 shadow-sm backdrop-blur-sm">
              <Sparkles className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="flex-1 pt-1">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Quick Tip!</h3>
              <p className="text-slate-600 leading-relaxed">
                Head over to <button onClick={() => navigate('/courses')} className="font-bold text-blue-600 hover:underline hover:text-blue-700 transition-colors">My Courses</button> to upload your college's transfer guide and automatically fill your roadmap.
              </p>
            </div>
            <button
              onClick={() => setShowTip(false)}
              className="text-slate-400 hover:text-slate-600 transition-colors p-2 hover:bg-slate-100/50 rounded-full"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Success Banner */}
      {completedCredits >= requiredCredits && (
        <div className="rounded-3xl p-8 bg-gradient-to-r from-emerald-500 to-teal-600 text-white relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 p-4 opacity-20 pointer-events-none">
            <PartyPopper className="w-40 h-40" />
          </div>
          <div className="relative z-10 flex items-center gap-6">
            <div className="p-4 bg-white/20 rounded-full backdrop-blur-sm shadow-inner">
              <Trophy className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold mb-2">Transfer Ready!</h2>
              <p className="text-emerald-50 text-lg font-medium opacity-90">
                You've hit your credit goal. Great job staying on track!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* GPA Gauge */}
        <div className="liquid-glass p-6 flex flex-col items-center justify-center min-h-[300px]">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Cumulative GPA</h3>
          <div className="relative w-full h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="60%"
                outerRadius="100%"
                barSize={20}
                data={gpaData}
                startAngle={180}
                endAngle={0}
              >
                <RadialBar
                  background
                  dataKey="uv"
                  cornerRadius={10}
                />
                <Legend
                  iconSize={10}
                  layout="vertical"
                  verticalAlign="middle"
                  wrapperStyle={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}
                  content={() => (
                    <div className="text-center">
                      <div className="text-4xl font-bold text-slate-900">{gpa.toFixed(2)}</div>
                      <div className="text-sm text-slate-500">/ 4.0</div>
                    </div>
                  )}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-sm text-slate-500 mt-2 font-medium">
            {gpa >= 3.0 ? 'On Track' : 'Needs Attention'}
          </p>
        </div>

        {/* Transfer Progress Donut */}
        <div className="liquid-glass p-6 flex flex-col items-center justify-center min-h-[300px]">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Transfer Progress</h3>
          <div className="w-full h-[200px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={progressData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {progressData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={progressColors[index % progressColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value, entry: any) => <span className="text-slate-600 font-medium ml-2">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Centered Percentage */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-[60%] text-center">
              <div className="text-3xl font-bold text-slate-900">
                {Math.round((completedCredits / requiredCredits) * 100)}%
              </div>
            </div>
          </div>
          <div className="text-center mt-2">
            <span className="text-2xl font-bold text-slate-900">{completedCredits}</span>
            <span className="text-slate-500"> / {requiredCredits} Credits</span>
          </div>
        </div>

        {/* Course Breakdown Bar Chart */}
        <div className="liquid-glass p-6 flex flex-col items-center justify-center min-h-[300px]">
          <h3 className="text-lg font-semibold text-slate-700 mb-4">Course Breakdown</h3>
          <div className="w-full h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdownData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Degree Audit Section */}
      <DegreeAudit courses={courses} gpa={gpa} requirements={programRequirements} />

      {/* Advisor Insight & Actions */}
      <div className="liquid-glass p-8 bg-white/60 border-blue-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Sparkles className="w-48 h-48 text-blue-600" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Advisor Insight</h2>
            </div>
            <p className="text-xl text-slate-700 leading-relaxed font-medium">
              {advice}
            </p>
          </div>
          <div className="flex gap-4 shrink-0">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2 px-6 shadow-lg shadow-blue-200" onClick={() => navigate('/tasks')}>
              View Tasks <ArrowRight className="w-4 h-4" />
            </Button>
            <Button variant="outline" className="bg-white/50 border-slate-200 hover:bg-white text-slate-700 hover:text-blue-600 shadow-sm" onClick={() => navigate('/courses')}>
              Manage Courses
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
