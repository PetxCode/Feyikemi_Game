import React from 'react';
import { UserProfile, ViewState } from '../types';
import { Star, Zap, User, Volume2, VolumeX, Music, Music2, Grid, ShoppingBag, LayoutDashboard } from 'lucide-react';
import { AVATARS } from '../constants';
import { soundService } from '../services/soundService';

interface LayoutProps {
  children: React.ReactNode;
  profile: UserProfile;
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, profile, onNavigate, currentView, onToggleSound, onToggleMusic }) => {
  const userAvatar = AVATARS.find(a => a.id === profile.avatarId) || AVATARS[0];

  const NavButton = ({ view, icon: Icon, label }: { view: ViewState, icon: any, label: string }) => {
    const isActive = currentView === view;
    return (
      <button 
        onClick={() => {
          soundService.playClick();
          onNavigate(view);
        }}
        className={`
          group relative flex items-center justify-center p-3 rounded-lg transition-all duration-300
          ${isActive ? 'bg-white/10 text-indigo-300' : 'text-slate-400 hover:text-white hover:bg-white/5'}
        `}
        title={label}
      >
        <Icon className={`w-6 h-6 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
        {isActive && <div className="absolute -bottom-1 w-1 h-1 bg-indigo-400 rounded-full shadow-[0_0_5px_currentColor]"></div>}
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-slate-950 font-sans selection:bg-indigo-500/30">
      
      {/* Animated Background Layers (Mica Effect Simulation) */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Layer 1: Deep Space Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-[#0f1020] to-slate-900"></div>
        
        {/* Layer 2: Slow Moving Distant Stars */}
        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] bg-animate-space-slow"></div>
        
        {/* Layer 2.5: Twinkling Static Stars for Depth */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] bg-repeat opacity-30 animate-twinkle bg-[length:300px_300px]"></div>

        {/* Layer 3: Faster Moving Closer Stars for Parallax */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] bg-[length:400px_400px] bg-animate-space"></div>
        
        {/* Layer 4: Vignette for focus */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]"></div>
      </div>

      {/* Windows 11 Style Title Bar / Header */}
      <header className="sticky top-0 z-50 bg-slate-900/40 backdrop-blur-xl border-b border-white/5 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          
          {/* Left: User Profile (Window Control feel) */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group p-1 pr-3 rounded-full hover:bg-white/5 transition-colors border border-transparent hover:border-white/5" 
            onClick={() => onNavigate('PROFILE')}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg shadow-inner ${userAvatar.color}`}>
              {userAvatar.emoji}
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-bold text-slate-200">{profile.name}</div>
              <div className="text-[10px] uppercase tracking-wider text-indigo-400 font-semibold">Level {profile.level}</div>
            </div>
          </div>

          {/* Center: Glass Stats Pills */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center bg-black/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/5 shadow-inner">
              <Star className="w-3.5 h-3.5 text-yellow-400 mr-2 fill-yellow-400 drop-shadow-[0_0_3px_rgba(250,204,21,0.5)]" />
              <span className="font-mono font-bold text-yellow-100 text-sm">{profile.stars}</span>
            </div>
            <div className="flex items-center bg-black/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/5 shadow-inner">
              <Zap className="w-3.5 h-3.5 text-blue-400 mr-2 fill-blue-400 drop-shadow-[0_0_3px_rgba(96,165,250,0.5)]" />
              <span className="font-mono font-bold text-blue-100 text-sm">{profile.xp}</span>
            </div>
          </div>

          {/* Right: Quick Settings */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onToggleMusic();
              }}
              className="p-2 hover:bg-white/10 rounded-md transition-colors text-slate-400 hover:text-white"
              title={profile.musicEnabled ? "Pause Music" : "Play Music"}
            >
              {profile.musicEnabled ? <Music className="w-5 h-5 text-indigo-400" /> : <Music2 className="w-5 h-5" />}
            </button>

            <button
              onClick={() => {
                soundService.playClick();
                onToggleSound();
              }}
              className="p-2 hover:bg-white/10 rounded-md transition-colors text-slate-400 hover:text-white"
              title={profile.soundEnabled ? "Mute SFX" : "Unmute SFX"}
            >
              {profile.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 md:p-8 pb-32 relative z-10 scroll-smooth">
        {children}
      </main>

      {/* Windows 11 Style Floating Taskbar */}
      <nav className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-900/60 backdrop-blur-2xl border border-white/10 rounded-full shadow-2xl ring-1 ring-black/20">
           <NavButton view="SUBJECT_SELECTION" icon={Grid} label="Subjects" />
           <NavButton view="DASHBOARD" icon={LayoutDashboard} label="Missions" />
           <div className="w-px h-6 bg-white/10 mx-1"></div>
           <NavButton view="SHOP" icon={ShoppingBag} label="Shop" />
           <NavButton view="PROFILE" icon={User} label="Profile" />
        </div>
      </nav>
    </div>
  );
};

export default Layout;