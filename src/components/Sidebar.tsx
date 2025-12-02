import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    BookOpen,
    Target,
    Settings,
    LogOut,
    Sparkles,
    Search,
    FileText,
    CheckSquare,
    ChevronLeft,
    ChevronRight,
    Menu
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface SidebarProps {
    isCollapsed: boolean;
    toggleSidebar: () => void;
}

const Sidebar = ({ isCollapsed, toggleSidebar }: SidebarProps) => {
    const location = useLocation();
    const navigate = useNavigate();
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/auth');
    };

    const navItems = [
        { icon: LayoutDashboard, label: 'Home', path: '/dashboard' },
        { icon: CheckSquare, label: 'Tasks', path: '/tasks' }, // Placeholder
        { icon: BookOpen, label: 'My Courses', path: '/courses' }, // Mapping existing feature
        { icon: Target, label: 'Advisor', path: '/advisor' }, // Mapping existing feature
        { icon: Settings, label: 'Settings', path: '/settings' },
    ];

    return (
        <aside className={`!fixed left-0 top-0 h-[calc(100vh-2rem)] my-4 ml-4 ${isCollapsed ? 'w-20' : 'w-64'} z-50 liquid-glass flex flex-col pt-6 transition-all duration-300 shadow-xl`}>
            {/* Logo Area */}
            <div className={`flex items-center gap-4 px-4 mb-10 ${isCollapsed ? 'justify-center' : ''}`}>
                <div className="relative group shrink-0">
                    <img
                        src="/logo.png"
                        alt="Transfer Tracker Logo"
                        className="relative h-10 w-10 object-contain invert"
                    />
                </div>
                {!isCollapsed && (
                    <div className="overflow-hidden whitespace-nowrap">
                        <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none">
                            Transfer
                        </h1>
                        <h1 className="text-xl font-bold text-blue-600 tracking-tight leading-none">
                            Tracker
                        </h1>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-2 py-4">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path ||
                        (item.path === '/dashboard' && location.pathname === '/');

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={cn(
                                "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                                isCollapsed ? "justify-center" : "",
                                isActive
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                                    : "text-slate-700 hover:text-blue-600 hover:bg-blue-50 hover:shadow-[0_0_15px_rgba(37,99,235,0.5)]"
                            )}
                            title={isCollapsed ? item.label : undefined}
                        >
                            <item.icon className="w-5 h-5 shrink-0" />
                            {!isCollapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}

            </nav>

            {/* Footer / Logout */}
            <div className="p-4 mt-auto mb-6 space-y-2">
                <button
                    onClick={() => setShowLogoutDialog(true)}
                    className={cn(
                        "flex items-center gap-3 px-3 py-3 w-full rounded-lg text-sm font-medium text-slate-700 hover:text-blue-600 hover:bg-blue-50 hover:shadow-[0_0_15px_rgba(37,99,235,0.5)] transition-colors",
                        isCollapsed ? "justify-center" : ""
                    )}
                    title={isCollapsed ? "Log out" : undefined}
                >
                    <LogOut className="w-5 h-5 shrink-0 rotate-180" />
                    {!isCollapsed && <span>Log out</span>}
                </button>

                <button
                    onClick={toggleSidebar}
                    className={cn(
                        "flex items-center gap-3 px-3 py-2 w-full rounded-lg text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100/50 transition-colors mt-2",
                        isCollapsed ? "justify-center" : ""
                    )}
                >
                    {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                    {!isCollapsed && <span>Collapse Sidebar</span>}
                </button>
            </div>

            <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
                <AlertDialogContent className="bg-white">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-slate-900">Are you sure you want to log out?</AlertDialogTitle>
                        <AlertDialogDescription className="text-slate-600">
                            You will need to sign in again to access your account.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="bg-red-600 hover:bg-red-700 text-white border-red-600">Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleLogout} className="bg-blue-600 hover:bg-blue-700 text-white">
                            Log out
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </aside>

    );
};

export default Sidebar;
