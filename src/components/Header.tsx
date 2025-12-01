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
import { Settings, LogOut, User } from 'lucide-react';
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
            <Avatar
                onClick={() => navigate('/settings')}
                className="h-10 w-10 cursor-pointer hover:opacity-90 transition-opacity border-2 border-white shadow-sm"
            >
                <AvatarFallback className="bg-[#0B1E3D] text-white font-medium text-sm">
                    {initials}
                </AvatarFallback>
            </Avatar>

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
