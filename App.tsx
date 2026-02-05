
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Award, BookOpen, Settings, Users, LogOut, ShieldCheck, Menu, X, PlusCircle, Search, Palette, Globe } from 'lucide-react';
import { AuthState, User, UserRole } from './types';
import { db } from './store';

// Pages
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import CertificateList from './pages/CertificateList';
import CreateCertificate from './pages/CreateCertificate';
import CourseManagement from './pages/CourseManagement';
import OrgSettingsPage from './pages/OrgSettingsPage';
import VerifyCertificate from './pages/VerifyCertificate';
import TemplateEditor from './pages/TemplateEditor';
import Login from './pages/Login';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>(() => {
    const saved = sessionStorage.getItem('certipro_auth');
    return saved ? JSON.parse(saved) : { user: null, isAuthenticated: false };
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    sessionStorage.setItem('certipro_auth', JSON.stringify(auth));
  }, [auth]);

  const handleLogout = () => {
    setAuth({ user: null, isAuthenticated: false });
    sessionStorage.removeItem('certipro_auth');
    // Force navigation to home page for HashRouter
    window.location.hash = '#/';
  };

  const SidebarItem = ({ to, icon: Icon, label, roles }: { to: string, icon: any, label: string, roles?: UserRole[] }) => {
    const location = useLocation();
    const isActive = location.pathname === to;
    
    if (roles && auth.user && !roles.includes(auth.user.role)) return null;

    return (
      <Link
        to={to}
        onClick={() => setSidebarOpen(false)}
        className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
          isActive 
            ? 'bg-blue-600 text-white shadow-lg' 
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        }`}
      >
        <Icon size={20} />
        <span className="font-medium">{label}</span>
      </Link>
    );
  };

  return (
    <HashRouter>
      <Routes>
        {/* Public Routes - Always Accessible */}
        <Route path="/" element={<Home />} />
        <Route path="/verify/:id" element={<VerifyCertificate />} />
        
        {/* Login Route - Redirect to dashboard if already authenticated */}
        <Route 
          path="/login" 
          element={
            auth.isAuthenticated ? 
            <Navigate to="/dashboard" /> : 
            <Login onLogin={(user) => setAuth({ user, isAuthenticated: true })} />
          } 
        />

        {/* Protected Dashboard Layout */}
        <Route
          path="/*"
          element={
            auth.isAuthenticated ? (
              <div className="flex min-h-screen bg-slate-900 overflow-hidden">
                {/* Mobile Backdrop */}
                {sidebarOpen && (
                  <div 
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                  />
                )}

                {/* Sidebar */}
                <aside className={`
                  fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 transition-transform duration-300 transform
                  ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                  lg:translate-x-0 lg:static lg:inset-0
                `}>
                  <div className="h-full flex flex-col">
                    <div className="p-6">
                      <div className="flex items-center space-x-3 text-white mb-8">
                        <div className="p-2 bg-blue-600 rounded-lg">
                          <Award size={24} />
                        </div>
                        <span className="text-xl font-bold tracking-tight">CertiPro</span>
                      </div>

                      <nav className="space-y-2">
                        <SidebarItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
                        <SidebarItem to="/certificates" icon={Award} label="Certificates" />
                        <SidebarItem to="/courses" icon={BookOpen} label="Courses" roles={['SUPER_ADMIN']} />
                        <SidebarItem to="/settings/template" icon={Palette} label="Visual Editor" roles={['SUPER_ADMIN']} />
                        <SidebarItem to="/settings" icon={Settings} label="General Settings" roles={['SUPER_ADMIN']} />
                        
                        <div className="pt-4 mt-4 border-t border-slate-800">
                          <Link
                            to="/"
                            className="flex items-center space-x-3 px-4 py-3 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-all"
                          >
                            <Globe size={20} />
                            <span className="font-medium">Bosh sahifaga o'tish</span>
                          </Link>
                        </div>
                      </nav>
                    </div>

                    <div className="mt-auto p-6 border-t border-slate-800">
                      <div className="flex items-center space-x-3 mb-6 px-2">
                        <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                          {auth.user?.name.charAt(0)}
                        </div>
                        <div className="overflow-hidden">
                          <p className="text-sm font-semibold text-white truncate">{auth.user?.name}</p>
                          <p className="text-xs text-slate-400 capitalize">{auth.user?.role.toLowerCase().replace('_', ' ')}</p>
                        </div>
                      </div>
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
                      >
                        <LogOut size={20} />
                        <span className="font-medium">Sign Out</span>
                      </button>
                    </div>
                  </div>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto bg-slate-50 relative">
                  <header className="lg:hidden sticky top-0 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between z-30">
                    <button onClick={() => setSidebarOpen(true)} className="p-2 text-slate-600">
                      <Menu size={24} />
                    </button>
                    <span className="font-bold text-slate-800">CertiPro</span>
                    <div className="w-8" />
                  </header>

                  <div className="p-4 lg:p-8 max-w-7xl mx-auto">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard role={auth.user?.role!} />} />
                      <Route path="/certificates" element={<CertificateList role={auth.user?.role!} />} />
                      <Route path="/certificates/create" element={<CreateCertificate />} />
                      <Route path="/certificates/edit/:id" element={<CreateCertificate />} />
                      <Route path="/certificates/renew/:id" element={<CreateCertificate />} />
                      <Route path="/courses" element={<CourseManagement role={auth.user?.role!} />} />
                      <Route path="/settings" element={<OrgSettingsPage role={auth.user?.role!} />} />
                      <Route path="/settings/template" element={<TemplateEditor />} />
                      <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                  </div>
                </main>
              </div>
            ) : (
              <Navigate to="/" />
            )
          }
        />
      </Routes>
    </HashRouter>
  );
};

export default App;
