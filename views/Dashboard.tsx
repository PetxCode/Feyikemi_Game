import React from 'react';
import { Difficulty, Subject, Topic } from '../types';
import { 
  Rocket, Calculator, X, Percent, Divide, 
  Book, PenTool, Languages, Quote, Shuffle,
  Atom, Bird, Leaf, Moon, HeartPulse,
  Palette, Music, Shapes, Brush, Scissors 
} from 'lucide-react';

interface DashboardProps {
  subject: Subject;
  onStartGame: (topic: Topic, diff: Difficulty) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ subject, onStartGame }) => {
  const [difficulty, setDifficulty] = React.useState<Difficulty>('EASY');

  // Configuration for different subjects
  const mathOperations = [
    { id: 'ADDITION', label: 'Addition', icon: <Calculator />, color: 'bg-blue-500' },
    { id: 'SUBTRACTION', label: 'Subtraction', icon: <Percent className="rotate-90" />, color: 'bg-pink-500' },
    { id: 'MULTIPLICATION', label: 'Multiply', icon: <X />, color: 'bg-orange-500' },
    { id: 'DIVISION', label: 'Division', icon: <Divide />, color: 'bg-teal-500' },
    { id: 'MIXED', label: 'Mix It Up!', icon: <Rocket />, color: 'bg-purple-600' },
  ];

  const englishTopics = [
    { id: 'SPELLING', label: 'Spelling', icon: <PenTool />, color: 'bg-emerald-500' },
    { id: 'GRAMMAR', label: 'Grammar', icon: <Book />, color: 'bg-cyan-500' },
    { id: 'ANTONYMS', label: 'Opposites', icon: <Shuffle />, color: 'bg-rose-500' },
    { id: 'VOCABULARY', label: 'Vocabulary', icon: <Languages />, color: 'bg-violet-500' },
    { id: 'MIXED', label: 'Word Mix', icon: <Quote />, color: 'bg-amber-500' },
  ];

  const scienceTopics = [
    { id: 'ANIMALS', label: 'Animals', icon: <Bird />, color: 'bg-green-500' },
    { id: 'PLANTS', label: 'Plants', icon: <Leaf />, color: 'bg-lime-500' },
    { id: 'SPACE', label: 'Space', icon: <Moon />, color: 'bg-indigo-500' },
    { id: 'HUMAN_BODY', label: 'Body', icon: <HeartPulse />, color: 'bg-red-500' },
    { id: 'MIXED', label: 'Science Mix', icon: <Atom />, color: 'bg-orange-500' },
  ];

  const artsTopics = [
    { id: 'COLORS', label: 'Colors', icon: <Palette />, color: 'bg-pink-500' },
    { id: 'SHAPES', label: 'Shapes', icon: <Shapes />, color: 'bg-blue-400' },
    { id: 'MUSIC', label: 'Music', icon: <Music />, color: 'bg-purple-500' },
    { id: 'TOOLS', label: 'Art Tools', icon: <Brush />, color: 'bg-yellow-500' },
    { id: 'MIXED', label: 'Art Mix', icon: <Scissors />, color: 'bg-rose-500' },
  ];

  let topics: { id: string; label: string; icon: React.ReactNode; color: string }[] = [];
  let themeColor = 'indigo';
  let title = 'Missions';

  switch (subject) {
    case 'MATH': topics = mathOperations; themeColor = 'indigo'; title = 'Math Missions'; break;
    case 'ENGLISH': topics = englishTopics; themeColor = 'emerald'; title = 'English Expo'; break;
    case 'SCIENCE': topics = scienceTopics; themeColor = 'orange'; title = 'Science Lab'; break;
    case 'ARTS': topics = artsTopics; themeColor = 'pink'; title = 'Creative Studio'; break;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2 mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
          {title}
        </h1>
        <p className="text-slate-400 text-lg">Select your challenge level and topic</p>
      </div>

      {/* Difficulty Selector - Segmented Control Style */}
      <div className="bg-black/20 backdrop-blur-md p-1.5 rounded-full flex justify-center space-x-1 max-w-md mx-auto border border-white/10">
        {(['EASY', 'MEDIUM', 'HARD'] as Difficulty[]).map((diff) => (
          <button
            key={diff}
            onClick={() => setDifficulty(diff)}
            className={`flex-1 py-2 px-6 rounded-full text-sm font-bold transition-all duration-200 ${
              difficulty === diff 
                ? `bg-white/10 text-white shadow-sm ring-1 ring-white/20` 
                : 'hover:bg-white/5 text-slate-400 hover:text-white'
            }`}
          >
            {diff}
          </button>
        ))}
      </div>

      {/* Glass Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {topics.map((item) => (
          <div 
            key={item.id}
            onClick={() => onStartGame(item.id as Topic, difficulty)}
            className={`
                group relative overflow-hidden bg-slate-800/40 hover:bg-slate-800/60 
                rounded-2xl p-6 transition-all cursor-pointer 
                border border-white/5 hover:border-white/20 
                backdrop-blur-md
            `}
          >
            {/* Content */}
            <div className="flex items-center space-x-5 relative z-10">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg ${item.color} ring-1 ring-white/10`}>
                {React.cloneElement(item.icon as React.ReactElement<any>, { className: "w-7 h-7" })}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-slate-100 group-hover:text-white transition-colors">{item.label}</h3>
                <p className="text-slate-400 text-sm font-medium">{difficulty.toLowerCase()} Level</p>
              </div>
              
              <div className="opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
                 <div className="bg-white/10 p-2 rounded-full text-white">
                    <Rocket className="w-5 h-5" />
                 </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Daily Goal Progress Pill */}
      <div className="mt-8 bg-black/20 backdrop-blur-xl border border-white/10 rounded-2xl p-6 flex items-center gap-4">
        <div className="flex-1">
             <div className="flex justify-between mb-2">
                <span className="text-sm font-bold text-slate-300">Daily Goal</span>
                <span className="text-xs text-slate-400">1/3 Completed</span>
             </div>
             <div className="w-full bg-slate-700/50 h-1.5 rounded-full overflow-hidden">
                <div className={`h-full bg-${themeColor}-500 w-[33%] shadow-[0_0_10px_currentColor]`}></div>
             </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;