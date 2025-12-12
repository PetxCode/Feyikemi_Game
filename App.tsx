
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import GameArena from './views/GameArena';
import Profile from './views/Profile';
import Shop from './views/Shop';
import SubjectSelection from './views/SubjectSelection';
import SkyInvaders from './views/SkyInvaders';
import { Difficulty, Topic, UserProfile, ViewState, Subject } from './types';
import { BADGES, INITIAL_PROFILE, XP_PER_LEVEL } from './constants';
import { soundService } from './services/soundService';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('SUBJECT_SELECTION');
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [selectedSubject, setSelectedSubject] = useState<Subject>('MATH');
  const [gameConfig, setGameConfig] = useState<{ topic: Topic; diff: Difficulty; mode?: 'DAILY' | 'NORMAL' } | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('astroMathProfile');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const loadedProfile = { ...INITIAL_PROFILE, ...parsed };
        setProfile(loadedProfile);
        
        soundService.enabled = loadedProfile.soundEnabled;
        soundService.musicEnabled = loadedProfile.musicEnabled;
      } catch (e) {
        console.error("Save file corrupted, resetting");
      }
    }
  }, []);

  // Save on change
  useEffect(() => {
    localStorage.setItem('astroMathProfile', JSON.stringify(profile));
  }, [profile]);

  // Check badges logic
  useEffect(() => {
    const newBadges: string[] = [];
    BADGES.forEach(badge => {
      if (!profile.badges.includes(badge.id) && badge.condition(profile)) {
        newBadges.push(badge.id);
      }
    });

    if (newBadges.length > 0) {
      soundService.playLevelUp();
      setProfile(prev => ({
        ...prev,
        badges: [...prev.badges, ...newBadges]
      }));
    }
  }, [profile]);

  useEffect(() => {
    const unlockAudio = () => {
      soundService.init();
      if (profile.musicEnabled) {
        soundService.startMusic();
      }
      document.removeEventListener('click', unlockAudio);
      document.removeEventListener('keydown', unlockAudio);
    };

    document.addEventListener('click', unlockAudio);
    document.addEventListener('keydown', unlockAudio);

    return () => {
      document.removeEventListener('click', unlockAudio);
      document.removeEventListener('keydown', unlockAudio);
    };
  }, [profile.musicEnabled]);

  const handleSelectSubject = (subjectId: string, isDaily?: boolean) => {
    if (subjectId === 'SKY_INVADERS') {
        setCurrentView('SKY_INVADERS');
    } else if (isDaily) {
        // Daily Challenge Mode
        setGameConfig({ topic: 'MIXED', diff: 'MEDIUM', mode: 'DAILY' });
        setCurrentView('GAME');
    } else if (['MATH', 'ENGLISH', 'SCIENCE', 'ARTS'].includes(subjectId)) {
      setSelectedSubject(subjectId as Subject);
      setCurrentView('DASHBOARD');
    }
  };

  const handleStartGame = (topic: Topic, diff: Difficulty) => {
    setGameConfig({ topic, diff, mode: 'NORMAL' });
    setCurrentView('GAME');
  };

  const handleGameComplete = (correct: number, total: number, xpEarned: number, starsEarned: number) => {
    soundService.playLevelUp(); 
    
    const isDaily = gameConfig?.mode === 'DAILY';
    const today = new Date().toISOString().split('T')[0];

    setProfile(prev => {
      let newXp = prev.xp + xpEarned;
      let newLevel = prev.level;
      if (newXp >= newLevel * XP_PER_LEVEL) {
        newLevel++;
        newXp = newXp - (prev.level * XP_PER_LEVEL);
        // In a real app we'd show a modal here
      }

      const totalSolved = prev.totalQuestionsSolved + total;
      const prevCorrect = (prev.totalQuestionsSolved * (prev.accuracyRate / 100));
      const newAccuracy = ((prevCorrect + correct) / totalSolved) * 100;

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        stars: prev.stars + starsEarned,
        totalQuestionsSolved: totalSolved,
        accuracyRate: newAccuracy,
        lastDailyChallenge: isDaily ? today : prev.lastDailyChallenge
      };
    });
    
    if (isDaily) {
        setCurrentView('SUBJECT_SELECTION');
    } else {
        setCurrentView('DASHBOARD');
    }
    setGameConfig(null);
  };

  const handlePurchaseAvatar = (avatarId: string, cost: number) => {
    if (profile.stars >= cost) {
      setProfile(prev => ({
        ...prev,
        stars: prev.stars - cost,
        unlockedAvatars: [...prev.unlockedAvatars, avatarId]
      }));
    }
  };

  const handleEquipAvatar = (avatarId: string) => {
    setProfile(prev => ({ ...prev, avatarId }));
  };

  const handleToggleSound = () => {
    setProfile(prev => {
      const newState = !prev.soundEnabled;
      soundService.enabled = newState;
      return { ...prev, soundEnabled: newState };
    });
  };

  const handleToggleMusic = () => {
    setProfile(prev => {
      const newState = !prev.musicEnabled;
      soundService.toggleMusic(newState);
      return { ...prev, musicEnabled: newState };
    });
  };

  const renderView = () => {
    switch (currentView) {
      case 'SUBJECT_SELECTION':
        return <SubjectSelection profile={profile} onSelectSubject={handleSelectSubject} />;
      case 'DASHBOARD':
        return <Dashboard subject={selectedSubject} onStartGame={handleStartGame} />;
      case 'GAME':
        if (!gameConfig) return <SubjectSelection profile={profile} onSelectSubject={handleSelectSubject} />;
        return (
          <GameArena 
            subject={selectedSubject}
            topic={gameConfig.topic} 
            difficulty={gameConfig.diff} 
            onComplete={handleGameComplete}
            onExit={() => setCurrentView('SUBJECT_SELECTION')}
            mode={gameConfig.mode}
          />
        );
      case 'SKY_INVADERS':
        return (
            <SkyInvaders 
                onExit={() => setCurrentView('SUBJECT_SELECTION')}
                onComplete={(score, xp, stars) => handleGameComplete(score, score, xp, stars)} // Treat score as correct count for simplicity
            />
        );
      case 'PROFILE':
        return <Profile profile={profile} />;
      case 'SHOP':
        return <Shop profile={profile} onPurchase={handlePurchaseAvatar} onEquip={handleEquipAvatar} />;
      default:
        return <SubjectSelection profile={profile} onSelectSubject={handleSelectSubject} />;
    }
  };

  return (
    <Layout 
      profile={profile} 
      onNavigate={setCurrentView} 
      currentView={currentView}
      onToggleSound={handleToggleSound}
      onToggleMusic={handleToggleMusic}
    >
      {renderView()}
    </Layout>
  );
};

export default App;