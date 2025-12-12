
import React from 'react';
import { Calculator, BookOpen, FlaskConical, Palette, Lock, Sparkles, CheckCircle2, Clock, Gamepad2, Trophy } from 'lucide-react';
import { soundService } from '../services/soundService';
import Button from '../components/Button';
import { UserProfile } from '../types';

interface SubjectSelectionProps {
  onSelectSubject: (subject: string, isDaily?: boolean) => void;
  profile: UserProfile;
}

const SubjectSelection: React.FC<SubjectSelectionProps> = ({ onSelectSubject, profile }) => {
  const today = new Date().toISOString().split('T')[0];
  const isDailyCompleted = profile?.lastDailyChallenge === today;

  const subjects = [
    { 
      id: 'MATH', 
      name: 'Mathematics', 
      description: 'Numbers, Logic & Fun', 
      icon: <Calculator className="w-8 h-8" />, 
      color: 'bg-indigo-500', 
      gradient: 'from-indigo-500/20 to-purple-600/20',
      available: true 
    },
    { 
      id: 'ENGLISH', 
      name: 'English', 
      description: 'Words, Stories & Grammar', 
      icon: <BookOpen className="w-8 h-8" />, 
      color: 'bg-emerald-500', 
      gradient: 'from-emerald-500/20 to-teal-600/20',
      available: true 
    },
    { 
      id: 'SCIENCE', 
      name: 'Basic Science', 
      description: 'Nature, Space & Experiments', 
      icon: <FlaskConical className="w-8 h-8" />, 
      color: 'bg-orange-500', 
      gradient: 'from-orange-500/20 to-red-600/20',
      available: true 
    },
    { 
      id: 'ARTS', 
      name: 'Creative Arts', 
      description: 'Colors, Shapes & Imagination', 
      icon: <Palette className="w-8 h-8" />, 
      color: 'bg-pink-500', 
      gradient: 'from-pink-500/20 to-rose-600/20',
      available: true 
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* Header */}
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 drop-shadow-sm tracking-tight">
          Astro Academy
        </h1>
        <p className="text-lg text-slate-300">Select your training module.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {/* Daily Challenge Hero Card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl group flex flex-col justify-between">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/40 via-fuchsia-600/40 to-indigo-600/40 backdrop-blur-xl"></div>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            
            <div className="relative z-10 p-8 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-yellow-300 uppercase tracking-widest shadow-[0_0_10px_rgba(253,224,71,0.3)]">
                <Sparkles className="w-3 h-3" /> Daily Bonus
                </div>
                <div className="bg-white/10 p-2 rounded-full">
                    <Trophy className="w-6 h-6 text-yellow-300" />
                </div>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">Daily Mix Challenge</h2>
            <p className="text-indigo-100 mb-6 flex-grow">
                Test your skills across all subjects! Earn <span className="font-bold text-yellow-300">2x XP</span> and rare stars.
            </p>
            
            <div className="mt-auto">
                {isDailyCompleted ? (
                <Button disabled fullWidth variant="secondary" className="bg-green-500/20 text-green-200 border-green-500/30">
                    <CheckCircle2 className="w-5 h-5 mr-2" /> Completed
                </Button>
                ) : (
                <Button 
                    fullWidth
                    onClick={() => onSelectSubject('DAILY', true)} 
                    variant="primary" 
                    size="lg"
                    className="!bg-white !text-indigo-900 hover:!bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.3)] border-transparent font-bold"
                >
                    Start Challenge
                </Button>
                )}
            </div>
            </div>
        </div>

        {/* Arcade Mode Card */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl group flex flex-col justify-between">
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/40 via-blue-600/40 to-indigo-600/40 backdrop-blur-xl"></div>
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 animate-pulse"></div>
            
            <div className="relative z-10 p-8 flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-cyan-300 uppercase tracking-widest shadow-[0_0_10px_rgba(103,232,249,0.3)]">
                <Gamepad2 className="w-3 h-3" /> Arcade Mode
                </div>
                <div className="bg-white/10 p-2 rounded-full">
                    <GameControllerIcon className="w-6 h-6 text-cyan-300" />
                </div>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-2">Cosmic Defender</h2>
            <p className="text-cyan-100 mb-6 flex-grow">
                Blast the correct answers to save the galaxy! Fast-paced math and trivia action.
            </p>
            
            <div className="mt-auto">
                <Button 
                    fullWidth
                    onClick={() => {
                        soundService.playLaser();
                        onSelectSubject('SKY_INVADERS');
                    }} 
                    variant="primary" 
                    size="lg"
                    className="!bg-cyan-500 hover:!bg-cyan-400 border-transparent font-bold shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                >
                    Play Sky Invaders
                </Button>
            </div>
            </div>
        </div>
      </div>

      {/* Subject Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
        {subjects.map((subject) => (
          <button
            key={subject.id}
            onClick={() => {
              if (subject.available) {
                soundService.playClick();
                onSelectSubject(subject.id);
              } else {
                soundService.playError();
              }
            }}
            className={`
              relative group overflow-hidden rounded-2xl p-0 text-left transition-all duration-300
              border 
              ${subject.available 
                ? 'border-white/10 hover:border-white/20 hover:scale-[1.01] hover:shadow-xl cursor-pointer' 
                : 'border-white/5 opacity-60 cursor-not-allowed grayscale'}
              bg-slate-800/40 backdrop-blur-md
            `}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${subject.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
            
            <div className="relative z-10 p-6 flex items-center gap-5">
              <div className={`p-4 rounded-2xl shadow-lg ${subject.available ? subject.color : 'bg-slate-700'} text-white ring-1 ring-white/10`}>
                {subject.icon}
              </div>
              
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white mb-0.5">{subject.name}</h2>
                <p className="text-slate-400 text-sm">{subject.description}</p>
              </div>
              
              {!subject.available && (
                <div className="bg-black/40 p-1.5 rounded-full text-slate-400 backdrop-blur-sm border border-white/10">
                  <Lock className="w-4 h-4" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

function GameControllerIcon(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" height="24" viewBox="0 0 24 24" 
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    >
      <path d="M6 12h2" />
      <path d="M7 11v2" />
      <path d="M16.5 10.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z" />
      <path d="M18.5 12.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z" />
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
    </svg>
  );
}

export default SubjectSelection;