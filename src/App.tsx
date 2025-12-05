import { useState } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Advisor from "./pages/Advisor";
import Tasks from "./pages/Tasks";
import SettingsPage from "./pages/SettingsPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import AboutPage from "./pages/AboutPage";

import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import HelpCenter from "./pages/HelpCenter";
import Sidebar from "./components/Sidebar";

import { ThemeProvider } from "@/components/theme-provider";
import Header from "./components/Header";

const queryClient = new QueryClient();

import { GlobalReminder } from "./components/GlobalReminder";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const publicRoutes = ['/', '/auth', '/forgot-password', '/reset-password', '/onboarding', '/about', '/terms', '/privacy', '/help'];
  const isPublic = publicRoutes.includes(location.pathname);

  if (isPublic) {
    return <>{children}</>;
  }

  return (
    <div className="flex bg-gradient-to-br from-slate-50 to-blue-50/50 min-h-screen font-sans relative">
      <GlobalReminder />
      <Sidebar isCollapsed={isSidebarCollapsed} toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'ml-28' : 'ml-72'}`}>
        <Header />
        {children}
      </div>
    </div>
  );
};

import ScrollToTop from "./components/ScrollToTop";

import { DemoProvider } from "@/context/DemoContext";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <DemoProvider>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Layout>
              <Routes>
                <Route path="/" element={<Landing />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/help" element={<HelpCenter />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />
                <Route path="/onboarding" element={<Onboarding />} />

                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/advisor" element={<Advisor />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/settings" element={<SettingsPage />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </DemoProvider>
  </QueryClientProvider>
);

export default App;
