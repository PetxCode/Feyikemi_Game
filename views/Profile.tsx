
import React from 'react';
import { UserProfile } from '../types';
import { BADGES } from '../constants';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Trophy, Clock, Target, Calendar } from 'lucide-react';

interface ProfileProps {
  profile: UserProfile;
}

const Profile: React.FC<ProfileProps> = ({ profile }) => {
  // Mock data for the chart - in a real app this would come from history
  const data = [
    { name: 'Mon', xp: Math.max(0, profile.xp - 500) },
    { name: 'Tue', xp: Math.max(0, profile.xp - 300) },
    { name: 'Wed', xp: Math.max(0, profile.xp - 150) },
    { name: 'Thu', xp: Math.max(0, profile.xp - 50) },
    { name: 'Fri', xp: profile.xp },
    { name: 'Sat', xp: 0 },
    { name: 'Sun', xp: 0 },
  ];

  // Helper to generate simulated sparkline data for the cards
  const generateSparkline = (baseValue: number, variance: number, isIncreasing: boolean = false) => {
    return Array.from({ length: 7 }).map((_, i) => {
      let val;
      if (isIncreasing) {
         // Simulate cumulative growth or steady state
         val = Math.max(0, baseValue - ((6 - i) * variance));
      } else {
         // Simulate fluctuation
         val = Math.max(0, baseValue + (Math.random() * variance * 2 - variance));
      }
      return { v: val };
    });
  };

  const StatCard = ({ icon: Icon, label, value, colorHex, trendData }: any) => (
    <div className="bg-slate-800/40 backdrop-blur-md p-5 rounded-2xl border border-white/10 shadow-lg hover:bg-slate-800/50 transition-colors group relative overflow-hidden">
      <div className="relative z-10">
        <div className="flex items-center text-slate-400 text-sm mb-2 group-hover:text-slate-300">
          <Icon className="w-4 h-4 mr-2" /> {label}
        </div>
        <div className="text-2xl font-bold text-white" style={{ color: colorHex }}>{value}</div>
      </div>
      
      {/* Sparkline Background (Stock Card Style) */}
      <div className="absolute bottom-0 right-0 w-28 h-16 opacity-30 pointer-events-none translate-y-2 translate-x-2">
         <ResponsiveContainer width="100%" height="100%">
           <LineChart data={trendData}>
             <Line 
                type="monotone" 
                dataKey="v" 
                stroke={colorHex} 
                strokeWidth={3} 
                dot={false} 
                isAnimationActive={true}
             />
           </LineChart>
         </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header Stats with Stock-style Sparklines */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard 
            icon={Target} 
            label="Accuracy" 
            value={`${profile.accuracyRate > 0 ? profile.accuracyRate.toFixed(0) : 100}%`} 
            colorHex="#ffffff"
            trendData={generateSparkline(profile.accuracyRate || 100, 5)}
        />
        <StatCard 
            icon={Clock} 
            label="Solved" 
            value={profile.totalQuestionsSolved} 
            colorHex="#ffffff"
            trendData={generateSparkline(profile.totalQuestionsSolved, 2, true)}
        />
        <StatCard 
            icon={Trophy} 
            label="Rank" 
            value={`Lvl ${profile.level}`} 
            colorHex="#818cf8" // Indigo-400
            trendData={generateSparkline(profile.level, 0.1, true)}
        />
        <StatCard 
            icon={Calendar} 
            label="Streak" 
            value={`${profile.streak} Days`} 
            colorHex="#fb923c" // Orange-400
            trendData={generateSparkline(profile.streak, 1, true)}
        />
      </div>

      {/* Main Chart */}
      <div className="glass-panel p-6 rounded-3xl shadow-xl">
        <h3 className="text-xl font-bold mb-6 text-slate-200 pl-2">Activity Report</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#818cf8" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12}} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{fill: '#94a3b8', fontSize: 12}} 
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Area type="monotone" dataKey="xp" stroke="#818cf8" fillOpacity={1} fill="url(#colorXp)" strokeWidth={3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Badges Section */}
      <div className="glass-panel p-6 rounded-3xl shadow-xl">
        <h3 className="text-xl font-bold mb-6 text-slate-200 pl-2">Achievements</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map(badge => {
            const unlocked = profile.badges.includes(badge.id);
            return (
              <div 
                key={badge.id}
                className={`flex items-center p-4 rounded-xl border transition-all ${
                  unlocked 
                    ? 'bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border-indigo-500/30' 
                    : 'bg-slate-800/30 border-white/5 opacity-50 grayscale'
                }`}
              >
                <div className={`p-3 rounded-full mr-4 ${unlocked ? 'bg-indigo-500 text-white shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-slate-700 text-slate-400'}`}>
                  {/* Mapping string icon names to visual cues if needed, using Trophy generic for now if Lucide icons aren't dynamic */}
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={`font-bold ${unlocked ? 'text-white' : 'text-slate-400'}`}>{badge.name}</h4>
                  <p className="text-xs text-slate-500">{badge.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  );
};

export default Profile;
