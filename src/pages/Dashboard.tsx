import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';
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

import { isPro } from '@/lib/subscription';
import DegreeAudit from '@/components/DegreeAudit';

const Dashboard = () => {
  const [courses, setCourses] = useState<UserCourse[]>([]);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [studentName, setStudentName] = useState('Student');
  const [isProUser, setIsProUser] = useState(false);
  const [programRequirements, setProgramRequirements] = useState<{
    gen_ed: number;
    major: number;
    elective: number;
  } | undefined>(undefined);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    checkAuth();
    loadData();
    checkSubscription(); // Call check
  }, []);

  const checkSubscription = async () => {
    const pro = await isPro();
    setIsProUser(pro);
  };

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
  };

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

  const getAdvice = () => {
    const gpa = parseFloat(calculateGPA());
    const completedCredits = courses.filter(c => c.status === 'Completed').reduce((sum, c) => sum + (c.credits || 3), 0);

    if (completedCredits < 15) return "You're just getting started. Focus on completing your foundational courses first.";
    if (gpa >= 3.5) return "Excellent work! Your GPA is strong. Consider looking into honors programs or scholarships.";
    if (gpa >= 3.0) return "Good progress. Keep maintaining your grades to ensure a smooth transfer.";
    return "Consider meeting with an advisor to discuss strategies for improving your GPA.";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const completedCredits = courses.filter(c => c.status === 'Completed').reduce((sum, c) => sum + (c.credits || 0), 0);
  const requiredCredits = onboardingData?.required_credits || 60;
  const gpa = parseFloat(calculateGPA());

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
        <h1 className="text-3xl font-bold text-slate-900">
          {onboardingData?.target_university ? `${onboardingData.target_university} Roadmap` : 'Transfer Roadmap'}
        </h1>
        <div className="flex items-center gap-3 mt-2 text-slate-500">
          <span className="font-medium text-slate-900">{studentName}</span>
          <span>•</span>
          <span>{onboardingData?.major || 'General Studies'}</span>
          <span>•</span>
          <span>{onboardingData?.community_college}</span>
        </div>
      </div>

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
              {getAdvice()}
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
