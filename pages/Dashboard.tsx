
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Award, Users, BookOpen, Clock, TrendingUp } from 'lucide-react';
import { db } from '../store';
import { UserRole } from '../types';

interface DashboardProps {
  role: UserRole;
}

const Dashboard: React.FC<DashboardProps> = ({ role }) => {
  const certs = db.getCertificates();
  const courses = db.getCourses();
  const participants = db.getParticipants();

  const stats = [
    { label: 'Total Certificates', value: certs.length, icon: Award, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Active Courses', value: courses.length, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Total Participants', value: participants.length, icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Avg Course Hours', value: courses.length ? Math.round(courses.reduce((acc, c) => acc + c.hours, 0) / courses.length) : 0, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-100' },
  ];

  const courseData = useMemo(() => {
    return courses.map(course => ({
      name: course.name,
      count: certs.filter(c => c.courseId === course.id).length
    })).sort((a, b) => b.count - a.count).slice(0, 5);
  }, [certs, courses]);

  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Overview of the certification system status.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${stat.bg}`}>
              <stat.icon className={stat.color} size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chart: Certificates per Course */}
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-900">Top 5 Courses by Certificates</h3>
            <div className="flex items-center text-sm text-emerald-600 font-semibold bg-emerald-50 px-3 py-1 rounded-full">
              <TrendingUp size={16} className="mr-1" />
              Real-time
            </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {courseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Recent Activity / Details */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Certificates</h3>
          <div className="space-y-6">
            {certs.slice(-5).reverse().map((cert, idx) => {
              const participant = participants.find(p => p.id === cert.participantId);
              const course = courses.find(c => c.id === cert.courseId);
              return (
                <div key={idx} className="flex items-start space-x-3">
                  <div className="mt-1 w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0">
                    {participant?.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{participant?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{course?.name}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{cert.issueDate}</p>
                  </div>
                </div>
              );
            })}
            {certs.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-8">No certificates issued yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
