import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Database,
  ClipboardList,
  Building2,
  Cpu,
  ShieldCheck,
  LogOut,
  FolderLock,
  History,
  FileBarChart,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
  };

  const recruiterNav = [
    { label: 'Overview', path: '/recruiter', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Candidates', path: '/recruiter/candidates', icon: <Users className="w-5 h-5" /> },
    { label: 'Interviews', path: '/recruiter/interviews', icon: <ClipboardList className="w-5 h-5" /> },
    { label: 'Analytics', path: '/recruiter/reports', icon: <FileBarChart className="w-5 h-5" /> },
  ];

  const adminNav = [
    { label: 'Overview', path: '/admin', icon: <LayoutDashboard className="w-5 h-5" /> },
    { label: 'Recruiters & Users', path: '/admin/users', icon: <Users className="w-5 h-5" /> },
    { label: 'Job Postings', path: '/admin/jobs', icon: <Briefcase className="w-5 h-5" /> },
    { label: 'Question Bank', path: '/admin/questions', icon: <Database className="w-5 h-5" /> },
    { label: 'Templates', path: '/admin/templates', icon: <ClipboardList className="w-5 h-5" /> },
    { label: 'Departments', path: '/admin/departments', icon: <Building2 className="w-5 h-5" /> },
    { label: 'AI Configuration', path: '/admin/ai-config', icon: <Cpu className="w-5 h-5" /> },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: <History className="w-5 h-5" /> },
  ];

  const currentNav = user?.role === 'admin' ? adminNav : recruiterNav;

  return (
    <aside className="w-64 bg-[#111827] border-r border-[#2A3347] flex flex-col h-screen shrink-0 relative z-20">
      {/* Platform Logo */}
      <div className="h-16 flex items-center px-6 border-b border-[#2A3347]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
            <span className="text-white font-black text-sm">R</span>
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wider leading-none">RECRUIT AI</h1>
            <span className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase">Command Center</span>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 flex flex-col gap-1.5 overflow-y-auto">
        {currentNav.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/admin' || item.path === '/recruiter'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3.5 px-4.5 py-3 rounded-lg text-sm font-medium tracking-wide transition-all relative overflow-hidden group',
                isActive
                  ? 'bg-gradient-to-r from-[#6366F1]/10 to-transparent text-[#6366F1]'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/20'
              )
            }
          >
            {({ isActive }) => (
              <>
                {/* Active left indicator glow bar */}
                {isActive && (
                  <span className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#6366F1] shadow-[0_0_8px_#6366F1] rounded-r" />
                )}
                <span className={clsx('transition-transform duration-200 group-hover:scale-105', isActive ? 'text-[#6366F1]' : 'text-slate-400 group-hover:text-slate-300')}>
                  {item.icon}
                </span>
                {item.label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout Footer */}
      <div className="p-4 border-t border-[#2A3347] bg-[#0A0D14]/30">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3.5 px-4.5 py-3 rounded-lg text-sm font-medium text-slate-400 hover:text-rose-400 hover:bg-rose-950/10 transition-all outline-none"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
