import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Settings, LogOut, User, Crown } from 'lucide-react';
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

const Header = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [initials, setInitials] = useState('NB'); // Default to NB as requested
    const [pageTitle, setPageTitle] = useState('Home');
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);

    useEffect(() => {
        // Set page title based on path
        const path = location.pathname;
        if (path.includes('dashboard')) setPageTitle('Home');
        else if (path.includes('tasks')) setPageTitle('Tasks');
        else if (path.includes('courses')) setPageTitle('My Courses');
        else if (path.includes('advisor')) setPageTitle('Advisor');
        else if (path.includes('settings')) setPageTitle('Settings');
        else setPageTitle('Transfer Tracker');

        // Fetch user initials
        const fetchUser = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                const name = session.user.user_metadata.full_name || session.user.email;
                if (name) {
                    const parts = name.split(' ');
                    if (parts.length >= 2) {
                        setInitials(`${parts[0][0]}${parts[1][0]}`.toUpperCase());
                    } else {
                        setInitials(name.substring(0, 2).toUpperCase());
                    }
                }
            }
        };
        fetchUser();
    }, [location]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/auth');
    };

    return (
        <header className="h-16 flex items-center justify-end px-8 !sticky top-0 z-40">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Avatar className="h-10 w-10 cursor-pointer hover:opacity-90 transition-opacity border-2 border-white shadow-sm">
                        <AvatarFallback className="bg-[#0B1E3D] text-white font-medium text-sm">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 liquid-glass p-2 bg-transparent">
                    <DropdownMenuLabel className="text-slate-900 px-3 py-2">My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-slate-200/50" />

                    <DropdownMenuItem onClick={() => navigate('/settings')} className="cursor-pointer text-slate-700 focus:bg-blue-50 focus:text-blue-600 rounded-xl px-3 py-2 transition-colors duration-200">
                        <Settings className="mr-2 h-4 w-4" />
                        <span>Settings</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-slate-200/50" />
                    <DropdownMenuLabel className="text-slate-900 px-3 py-2">Support & Legal</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-slate-200/50" />
                    <DropdownMenuItem onClick={() => navigate('/help')} className="cursor-pointer text-slate-700 focus:bg-blue-50 focus:text-blue-600 rounded-xl px-3 py-2 transition-colors duration-200">
                        <span>Help & FAQ</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/about')} className="cursor-pointer text-slate-700 focus:bg-blue-50 focus:text-blue-600 rounded-xl px-3 py-2 transition-colors duration-200">
                        <span>About</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/terms')} className="cursor-pointer text-slate-700 focus:bg-blue-50 focus:text-blue-600 rounded-xl px-3 py-2 transition-colors duration-200">
                        <span>Terms of Service</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => navigate('/privacy')} className="cursor-pointer text-slate-700 focus:bg-blue-50 focus:text-blue-600 rounded-xl px-3 py-2 transition-colors duration-200">
                        <span>Privacy Policy</span>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator className="bg-slate-200/50" />
                    <DropdownMenuItem onClick={() => setShowLogoutDialog(true)} className="text-red-600 cursor-pointer focus:text-red-600 focus:bg-red-50 rounded-xl px-3 py-2 transition-colors duration-200">
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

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
        </header>
    );
};

export default Header;
