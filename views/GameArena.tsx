import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Difficulty, OperationType, EnglishTopic, ScienceTopic, ArtsTopic, Question, Subject, Topic } from '../types';
import { generateMathProblem } from '../utils/mathGenerator';
import { generateEnglishProblem } from '../utils/englishGenerator';
import { generateScienceProblem } from '../utils/scienceGenerator';
import { generateArtsProblem } from '../utils/artsGenerator';
import { generateAIQuestion } from '../services/geminiService';
import { soundService } from '../services/soundService';
import Button from '../components/Button';
import { Loader2, CheckCircle2, XCircle, BrainCircuit, Clock, HelpCircle } from 'lucide-react';

interface GameArenaProps {
  subject: Subject;
  topic: Topic;
  difficulty: Difficulty;
  onComplete: (correct: number, total: number, xpEarned: number, starsEarned: number) => void;
  onExit: () => void;
  mode?: 'DAILY' | 'NORMAL';
}

const TOTAL_QUESTIONS = 5;

// Helper to determine visual representation for an option
const getVisualForOption = (text: string, subject: Subject, topic: Topic): React.ReactNode => {
    const lower = text.toLowerCase();

    // 1. Color specific logic
    if (subject === 'ARTS' && topic === 'COLORS') {
        const colorMap: any = { 
            'blue': 'bg-blue-500', 'red': 'bg-red-500', 'green': 'bg-green-500', 
            'yellow': 'bg-yellow-400', 'orange': 'bg-orange-500', 'purple': 'bg-purple-500', 
            'black': 'bg-black', 'white': 'bg-white', 'pink': 'bg-pink-400', 'brown': 'bg-amber-800',
            'grey': 'bg-slate-400', 'gray': 'bg-slate-400', 'gold': 'bg-yellow-200'
        };
        // Check if the answer contains a color name
        for(const c in colorMap) {
            if(lower.includes(c)) return <div className={`w-16 h-16 rounded-full ${colorMap[c]} shadow-sm border-4 border-white/10`}></div>;
        }
    }

    // 2. Emoji Mapping
    const map: Record<string, string> = {
        'cow': '🐮', 'dog': '🐶', 'cat': '🐱', 'sheep': '🐑', 'elephant': '🐘', 'lion': '🦁', 'fish': '🐟', 'bird': '🐦', 'penguin': '🐧', 'cheetah': '🐆', 'horse': '🐎', 'spider': '🕷️', 'whale': '🐋', 'monkey': '🐒', 'frog': '🐸', 'bee': '🐝', 'butterfly': '🦋',
        'giraffe': '🦒', 'zebra': '🦓', 'parrot': '🦜', 'owl': '🦉', 'duck': '🦆', 'hippo': '🦛', 'pig': '🐷', 'bat': '🦇', 'kangaroo': '🦘', 'octopus': '🐙', 'falcon': '🦅', 'caterpillar': '🐛', 'rabbit': '🐰', 'turtle': '🐢', 'shark': '🦈', 'dolphin': '🐬', 'bear': '🐻', 'wolf': '🐺', 'fox': '🦊',
        
        'tree': '🌳', 'flower': '🌻', 'plant': '🌱', 'leaf': '🍃', 'bamboo': '🎍', 'cactus': '🌵', 'rose': '🌹', 'grass': '🌿', 'fruit': '🍎', 'vegetable': '🥕', 'seed': '🌰',
        
        'sun': '☀️', 'moon': '🌙', 'star': '⭐', 'earth': '🌍', 'mars': '🪐', 'jupiter': '🟠', 'saturn': '🪐', 'space': '🌌', 'rocket': '🚀', 'comet': '☄️', 'meteor': '☄️', 'telescope': '🔭', 'astronaut': '🧑‍🚀', 'galaxy': '🌌', 'venus': '🟡', 'mercury': '⚪',
        
        'rock': '🪨', 'chair': '🪑', 'water': '💧', 'fire': '🔥', 'ice': '🧊', 'cloud': '☁️', 'rain': '🌧️', 'snow': '❄️', 'wind': '💨', 'lightning': '⚡',
        
        'book': '📖', 'pen': '🖊️', 'pencil': '✏️', 'scissors': '✂️', 'glue': '🧴', 'ruler': '📏', 'paper': '📄', 'desk': '🏫',
        
        'piano': '🎹', 'guitar': '🎸', 'drum': '🥁', 'violin': '🎻', 'trumpet': '🎺', 'flute': '🎼', 'harp': '🎵', 'saxophone': '🎷',
        
        'square': '🟥', 'circle': '🔴', 'triangle': '🔺', 'heart': '❤️', 'star shape': '⭐', 'diamond': '♦️', 'cube': '🧊', 'cone': '🍦',
        
        'happy': '😊', 'sad': '😢', 'angry': '😠', 'surprised': '😲', 'laugh': '😂', 'cry': '😭', 'sleep': '😴',
        
        'apple': '🍎', 'banana': '🍌', 'carrot': '🥕', 'pizza': '🍕', 'cookie': '🍪', 'cake': '🍰', 'ice cream': '🍦', 'bread': '🍞', 'milk': '🥛',
        
        'eye': '👁️', 'nose': '👃', 'ear': '👂', 'mouth': '👄', 'hand': '✋', 'foot': '🦶', 'brain': '🧠', 'stomach': '🤢', 'bone': '🦴', 'tooth': '🦷', 'lungs': '🫁',
        
        'car': '🚗', 'bus': '🚌', 'bike': '🚲', 'plane': '✈️', 'train': '🚂', 'boat': '⛵', 'ship': '🚢',
        
        'house': '🏠', 'school': '🏫', 'park': '⛲', 'city': '🏙️', 'farm': '🚜',
        
        'paint': '🎨', 'brush': '🖌️', 'palette': '🎨', 'canvas': '🖼️', 'clay': '🏺',
    };
    
    // Check for specific keywords
    for (const key in map) {
        if (lower.includes(key)) return <span className="text-5xl filter drop-shadow-md transform transition-transform group-hover:scale-110 duration-200">{map[key]}</span>;
    }

    // 3. Fallback for short numbers (Math)
    if (text.length <= 4 && !isNaN(Number(text))) {
        return <span className="text-4xl font-bold font-mono text-indigo-200">{text}</span>;
    }

    return null;
};

const GameArena: React.FC<GameArenaProps> = ({ subject, topic, difficulty, onComplete, onExit, mode = 'NORMAL' }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [usingAI, setUsingAI] = useState(false);
  const [timer, setTimer] = useState(0);

  const fetchLock = useRef(false);

  const getRandomGenerator = useCallback(() => {
    const subjects: Subject[] = ['MATH', 'ENGLISH', 'SCIENCE', 'ARTS'];
    const randomSub = subjects[Math.floor(Math.random() * subjects.length)];
    let q: Question;
    switch(randomSub) {
      case 'MATH': q = generateMathProblem('MIXED', difficulty); break;
      case 'ENGLISH': q = generateEnglishProblem('MIXED', difficulty); break;
      case 'SCIENCE': q = generateScienceProblem('MIXED', difficulty); break;
      case 'ARTS': q = generateArtsProblem('MIXED', difficulty); break;
      default: q = generateMathProblem('MIXED', difficulty);
    }
    return q;
  }, [difficulty]);

  const loadQuestion = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    setSelectedAnswer(null);
    setUsingAI(false);
    setTimer(0);
    
    if (mode === 'DAILY') {
        const q = getRandomGenerator();
        setCurrentQuestion(q);
        setLoading(false);
        soundService.playLaser();
        return;
    }

    const shouldUseAI = (currentQuestionIndex + 1) % 3 === 0;

    if (shouldUseAI && !fetchLock.current) {
      setUsingAI(true);
      fetchLock.current = true;
      const aiQ = await generateAIQuestion(subject, topic, difficulty);
      fetchLock.current = false;
      if (aiQ) {
        setCurrentQuestion(aiQ);
        setLoading(false);
        soundService.playLaser();
        return;
      }
    }

    let localQ: Question;
    switch (subject) {
      case 'MATH': localQ = generateMathProblem(topic as OperationType, difficulty); break;
      case 'ENGLISH': localQ = generateEnglishProblem(topic as EnglishTopic, difficulty); break;
      case 'SCIENCE': localQ = generateScienceProblem(topic as ScienceTopic, difficulty); break;
      case 'ARTS': localQ = generateArtsProblem(topic as ArtsTopic, difficulty); break;
      default: localQ = generateMathProblem(topic as OperationType, difficulty);
    }

    setCurrentQuestion(localQ);
    setLoading(false);
    soundService.playLaser();
  }, [currentQuestionIndex, difficulty, topic, subject, mode, getRandomGenerator]);

  useEffect(() => {
    loadQuestion();
  }, [loadQuestion]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (!loading && !selectedAnswer && currentQuestion) {
      interval = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [loading, selectedAnswer, currentQuestion]);

  const handleAnswer = (answer: string) => {
    if (selectedAnswer || !currentQuestion) return;

    setSelectedAnswer(answer);
    const isCorrect = answer === currentQuestion.correctAnswer;

    if (isCorrect) {
      setFeedback('correct');
      setScore(prev => prev + 1);
      soundService.playSuccess();
    } else {
      setFeedback('incorrect');
      soundService.playError();
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < TOTAL_QUESTIONS - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      const xp = score * 20 + (score === TOTAL_QUESTIONS ? 50 : 0) + (mode === 'DAILY' ? 100 : 0);
      const stars = score * 5 + (mode === 'DAILY' ? 20 : 0);
      onComplete(score, TOTAL_QUESTIONS, xp, stars);
    }
  };

  const getThemeColor = () => {
    if (mode === 'DAILY') return 'purple';
    switch(subject) {
      case 'MATH': return 'indigo';
      case 'ENGLISH': return 'emerald';
      case 'SCIENCE': return 'orange';
      case 'ARTS': return 'pink';
      default: return 'indigo';
    }
  }

  const theme = getThemeColor();

  if (!currentQuestion && loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
        <Loader2 className={`w-12 h-12 text-${theme}-400 animate-spin`} />
        <p className="text-xl font-bold text-slate-300">
          {usingAI ? "Consulting the Galaxy..." : "Loading Mission..."}
        </p>
      </div>
    );
  }

  if (!currentQuestion) return <div>Error loading question.</div>;

  return (
    <div className="max-w-4xl mx-auto w-full px-4">
      {/* HUD Header */}
      <div className="mb-6 flex flex-col gap-2">
         <div className="flex justify-between items-end">
            <div className="flex flex-col">
               <span className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-1">
                 {mode === 'DAILY' ? 'Daily Challenge' : `${subject} Mission`}
               </span>
               <span className="text-2xl font-bold text-white font-mono">
                 Question {currentQuestionIndex + 1} <span className="text-slate-500 text-lg">/ {TOTAL_QUESTIONS}</span>
               </span>
            </div>
            
            <div className="flex items-center gap-2 bg-black/30 px-3 py-1 rounded-lg border border-white/10">
               <Clock className={`w-4 h-4 ${timer > 15 ? 'text-red-400' : 'text-slate-400'}`} />
               <span className="font-mono text-lg text-slate-200">{timer}s</span>
            </div>
         </div>
         
         {/* System Progress Bar */}
         <div className="h-2 w-full bg-slate-800/50 rounded-full overflow-hidden border border-white/5">
            <div 
              className={`h-full bg-${theme}-500 transition-all duration-500 ease-out shadow-[0_0_10px_currentColor]`}
              style={{ width: `${((currentQuestionIndex) / TOTAL_QUESTIONS) * 100}%` }}
            />
         </div>
      </div>

      {/* Main Game Area */}
      <div className="relative">
        {/* AI Badge */}
        {currentQuestion.isWordProblem && (
          <div className="absolute -top-3 right-4 z-20 bg-indigo-500/20 text-indigo-200 text-xs font-bold px-3 py-1 rounded-full border border-indigo-500/30 flex items-center gap-1 backdrop-blur-md">
             <BrainCircuit className="w-3 h-3" /> AI Generated
          </div>
        )}
        
        {/* Question Text */}
        <div className="mb-8 text-center px-2">
          <h2 className="text-2xl md:text-3xl font-bold text-white leading-snug drop-shadow-md">
            {currentQuestion.text}
          </h2>
        </div>

        {/* Options Grid - Card Style */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {currentQuestion.options.map((option, idx) => {
              const visual = getVisualForOption(option, subject, topic);
              const isSelected = selectedAnswer === option;
              const isCorrect = option === currentQuestion.correctAnswer;
              
              let cardStyle = "border-white/10 bg-slate-800/40 hover:bg-slate-700/60";
              let ringStyle = "";

              if (selectedAnswer) {
                if (isCorrect) {
                   cardStyle = "border-green-500 bg-green-500/20";
                   ringStyle = "ring-2 ring-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)]";
                } else if (isSelected) {
                   cardStyle = "border-red-500 bg-red-500/20";
                   ringStyle = "ring-2 ring-red-500";
                } else {
                   cardStyle = "opacity-50 grayscale";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(option)}
                  disabled={!!selectedAnswer}
                  className={`
                    group relative flex flex-col items-center justify-center p-6 rounded-2xl
                    border-2 backdrop-blur-md transition-all duration-300
                    aspect-square md:aspect-[4/5]
                    ${cardStyle} ${ringStyle}
                    active:scale-95
                  `}
                >
                  {/* Visual Content */}
                  <div className="flex-1 flex items-center justify-center mb-2 w-full">
                     {visual ? visual : <div className="p-4 bg-white/5 rounded-full"><HelpCircle className="w-8 h-8 text-slate-400" /></div>}
                  </div>
                  
                  {/* Label */}
                  <div className={`
                    text-lg font-bold text-center leading-tight
                    ${selectedAnswer && isCorrect ? 'text-green-300' : 'text-slate-100'}
                  `}>
                    {option}
                  </div>

                  {/* Selection Indicator */}
                  {selectedAnswer && (isCorrect || (isSelected && !isCorrect)) && (
                    <div className={`absolute top-3 right-3 p-1 rounded-full ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}>
                        {isCorrect ? <CheckCircle2 className="w-4 h-4 text-white" /> : <XCircle className="w-4 h-4 text-white" />}
                    </div>
                  )}
                </button>
              );
            })}
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div className="fixed bottom-0 left-0 right-0 p-4 md:p-6 flex justify-center z-50 animate-in slide-in-from-bottom-full duration-500">
          <div className={`
             max-w-2xl w-full p-1 rounded-3xl backdrop-blur-xl shadow-2xl border
             ${feedback === 'correct' ? 'bg-green-950/80 border-green-500/30' : 'bg-red-950/80 border-red-500/30'}
          `}>
             <div className="bg-slate-900/40 rounded-[20px] p-6 flex flex-col md:flex-row items-center gap-6">
                <div className={`p-4 rounded-full flex-shrink-0 ${feedback === 'correct' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                    {feedback === 'correct' ? <CheckCircle2 className="w-10 h-10" /> : <XCircle className="w-10 h-10" />}
                </div>
                
                <div className="flex-1 text-center md:text-left">
                    <h3 className={`text-2xl font-bold mb-2 ${feedback === 'correct' ? 'text-green-300' : 'text-red-300'}`}>
                        {feedback === 'correct' ? "Fantastic!" : "Oops!"}
                    </h3>
                    <p className="text-slate-200 text-lg">{currentQuestion.explanation}</p>
                </div>

                <div className="flex-shrink-0">
                   <Button onClick={handleNext} variant={feedback === 'correct' ? 'success' : 'secondary'} size="lg" className="px-8 py-4 text-lg w-full md:w-auto">
                     {currentQuestionIndex < TOTAL_QUESTIONS - 1 ? "Next Mission" : "Finish"}
                   </Button>
                </div>
             </div>
          </div>
        </div>
      )}
      
      {!feedback && (
        <div className="mt-12 text-center pb-8">
            <button onClick={onExit} className="px-6 py-2 rounded-full text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all text-sm font-medium">
                Abort Mission
            </button>
        </div>
      )}
    </div>
  );
};

export default GameArena;