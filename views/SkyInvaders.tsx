import React, { useEffect, useRef, useState, useCallback } from "react";
import { generateMathProblem } from "../utils/mathGenerator";
import { generateScienceProblem } from "../utils/scienceGenerator";
import { soundService } from "../services/soundService";
import { Question } from "../types";
import Button from "../components/Button";
import {
  Heart,
  XCircle,
  Trophy,
  Rocket,
  RefreshCw,
  LogOut,
} from "lucide-react";

interface SkyInvadersProps {
  onExit: () => void;
  onComplete: (score: number, xp: number, stars: number) => void;
}

// Game Constants
const GAME_WIDTH = 800;
const GAME_HEIGHT = 600;
const PLAYER_SPEED = 7;
const BULLET_SPEED = 10;
const ENEMY_SPEED_BASE = 0.6;

const CHARACTERS = ["👾", "🛸", "🤖", "🐙", "👽", "🌚", "☄️", "👻", "🦖"];

interface Entity {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Player extends Entity {
  dx: number;
}

interface Bullet extends Entity {
  active: boolean;
}

interface Enemy extends Entity {
  text: string;
  isCorrect: boolean;
  active: boolean;
  color: string;
  speed: number;
  charEmoji: string;
  wobbleOffset: number;
}

interface Particle {
  x: number;
  y: number;
  dx: number;
  dy: number;
  life: number;
  color: string;
}

const SkyInvaders: React.FC<SkyInvadersProps> = ({ onExit, onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Game State Refs (High frequency updates)
  const gameState = useRef({
    player: {
      x: GAME_WIDTH / 2 - 25,
      y: GAME_HEIGHT - 60,
      width: 50,
      height: 50,
      dx: 0,
    } as Player,
    bullets: [] as Bullet[],
    enemies: [] as Enemy[],
    particles: [] as Particle[],
    lastShotTime: 0,
    keys: { left: false, right: false, space: false },
    isRunning: false,
    frameCount: 0,
  });

  // UI State (Low frequency updates)
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [level, setLevel] = useState(1);
  const [isStarted, setIsStarted] = useState(false);

  // --- Game Logic ---

  const spawnQuestion = useCallback(() => {
    // Generate new question (mix of Math and simple Science for Arcade feel)
    const isMath = Math.random() > 0.3;
    let q: Question;

    if (isMath) {
      q = generateMathProblem("MIXED", level > 3 ? "MEDIUM" : "EASY");
    } else {
      q = generateScienceProblem("MIXED", "EASY");
    }

    setCurrentQuestion(q);

    const colors = ["#f87171", "#60a5fa", "#34d399", "#facc15"]; // Red, Blue, Green, Yellow

    // Spawn 4 enemies
    const enemies: Enemy[] = [];
    const options = q.options.slice(0, 4); // Ensure max 4
    const spacing = GAME_WIDTH / options.length;

    // Base speed increases slightly with level
    const currentBaseSpeed = ENEMY_SPEED_BASE + Math.min(level, 10) * 0.1;

    options.forEach((opt, idx) => {
      // Add randomness to speed so they don't fall in a perfect line
      const variableSpeed = currentBaseSpeed + Math.random() * 0.5;
      const randomChar =
        CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];

      enemies.push({
        x: idx * spacing + spacing / 2 - 30, // Center in column
        y: -80 - Math.random() * 150, // Increased vertical stagger
        width: 70, // Slightly wider for character + bubble
        height: 90, // Taller to accommodate char + text
        text: opt,
        isCorrect: opt === q.correctAnswer,
        active: true,
        color: colors[idx % colors.length],
        speed: variableSpeed,
        charEmoji: randomChar,
        wobbleOffset: Math.random() * 100, // Random start phase for animation
      });
    });

    gameState.current.enemies = enemies;
  }, [level]);

  const createParticles = (
    x: number,
    y: number,
    color: string,
    count: number = 10
  ) => {
    for (let i = 0; i < count; i++) {
      gameState.current.particles.push({
        x,
        y,
        dx: (Math.random() - 0.5) * 8,
        dy: (Math.random() - 0.5) * 8,
        life: 1.0,
        color,
      });
    }
  };

  const update = useCallback(() => {
    if (!gameState.current.isRunning) return;
    const state = gameState.current;

    state.frameCount++;

    // Player Movement
    if (state.keys.left) state.player.x -= PLAYER_SPEED;
    if (state.keys.right) state.player.x += PLAYER_SPEED;

    // Clamp player
    state.player.x = Math.max(
      0,
      Math.min(GAME_WIDTH - state.player.width, state.player.x)
    );

    // Shooting
    if (state.keys.space && Date.now() - state.lastShotTime > 300) {
      state.bullets.push({
        x: state.player.x + state.player.width / 2 - 2,
        y: state.player.y,
        width: 4,
        height: 15,
        active: true,
      });
      soundService.playLaser();
      state.lastShotTime = Date.now();
    }

    // Update Bullets
    state.bullets.forEach((b) => (b.y -= BULLET_SPEED));
    state.bullets = state.bullets.filter((b) => b.y > -20 && b.active);

    // Update Enemies
    let allEnemiesGone = true;
    let hitBottom = false;

    state.enemies.forEach((e) => {
      if (e.active) {
        allEnemiesGone = false;
        e.y += e.speed; // Use individual speed

        // Collision with Player Bullet
        state.bullets.forEach((b) => {
          if (
            b.active &&
            b.x < e.x + e.width &&
            b.x + b.width > e.x &&
            b.y < e.y + e.height &&
            b.y + b.height > e.y
          ) {
            // HIT!
            b.active = false;
            e.active = false;
            createParticles(e.x + e.width / 2, e.y + e.height / 2, e.color, 20);

            if (e.isCorrect) {
              // Correct Answer
              soundService.playSuccess();
              setScore((s) => s + 10);
              // Clear all other enemies for this round immediately
              state.enemies.forEach((rem) => {
                if (rem.active) {
                  createParticles(
                    rem.x + rem.width / 2,
                    rem.y + rem.height / 2,
                    rem.color,
                    5
                  );
                  rem.active = false;
                }
              });
              setTimeout(() => {
                setLevel((l) => l + 1);
                spawnQuestion();
              }, 500);
            } else {
              // Wrong Answer
              soundService.playError();
              setLives((l) => l - 1);
            }
          }
        });

        // Collision with Bottom
        if (e.y > GAME_HEIGHT) {
          e.active = false;
          if (e.isCorrect) {
            // Missed the correct answer
            hitBottom = true;
          }
        }
      }
    });

    if (hitBottom) {
      setLives((l) => l - 1);
      soundService.playError();
      // Respawn question/enemies if missed correct one
      spawnQuestion();
    } else if (allEnemiesGone && state.enemies.length > 0) {
      // If correct one was shot, we handled it.
    }

    // Update Particles
    state.particles.forEach((p) => {
      p.x += p.dx;
      p.y += p.dy;
      p.life -= 0.05;
    });
    state.particles = state.particles.filter((p) => p.life > 0);

    // Game Over Check
    if (lives <= 0 && !gameOver) {
      state.isRunning = false;
      setGameOver(true);
    }
  }, [lives, gameOver, spawnQuestion]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Draw Particles
    gameState.current.particles.forEach((p) => {
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1.0;

    // Draw Bullets
    ctx.fillStyle = "#67e8f9"; // Cyan
    gameState.current.bullets.forEach((b) => {
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#67e8f9";
      ctx.fillRect(b.x, b.y, b.width, b.height);
      ctx.shadowBlur = 0;
    });

    // Draw Player
    const p = gameState.current.player;
    ctx.font = "40px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🚀", p.x + p.width / 2, p.y + p.height / 2);

    // Draw Enemies (Characters)
    const frame = gameState.current.frameCount;

    gameState.current.enemies.forEach((e) => {
      if (!e.active) return;

      // Animation calculation
      // Bobbing up/down and slightly left/right
      const wobbleX = Math.sin((frame + e.wobbleOffset) * 0.05) * 5;
      const wobbleY = Math.cos((frame + e.wobbleOffset) * 0.05) * 5;

      const drawX = e.x + wobbleX;
      const drawY = e.y + wobbleY;
      const centerX = drawX + e.width / 2;
      const centerY = drawY + e.height / 2;

      // Draw Character Emoji
      ctx.font = "50px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // Add a slight rotation for more liveliness
      ctx.save();
      ctx.translate(centerX, centerY - 20); // Move emoji slightly higher
      ctx.rotate(wobbleX * 0.02); // Slight tilt
      ctx.fillText(e.charEmoji, 0, 0);
      ctx.restore();

      // Draw Answer Bubble
      const padding = 10;
      // Increased font size for better mobile readability when canvas is scaled down
      ctx.font = 'bold 20px "Fredoka", Arial';
      const textMetrics = ctx.measureText(e.text);
      const textWidth = textMetrics.width;
      const bubbleWidth = Math.max(textWidth + padding * 2, 50);
      const bubbleHeight = 34;
      const bubbleY = centerY + 15;

      // Bubble Background
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.roundRect(
        centerX - bubbleWidth / 2,
        bubbleY,
        bubbleWidth,
        bubbleHeight,
        12
      );
      ctx.fill();

      // Bubble Border
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#fff";
      ctx.stroke();

      // Text
      ctx.fillStyle = "#1e293b"; // Dark text for contrast
      ctx.fillText(e.text, centerX, bubbleY + bubbleHeight / 2 + 2);
    });
  }, []);

  // Game Loop
  useEffect(() => {
    let animationFrameId: number;

    const loop = () => {
      if (gameState.current.isRunning) {
        update();
        draw();
      }
      animationFrameId = requestAnimationFrame(loop);
    };

    loop();
    return () => cancelAnimationFrame(animationFrameId);
  }, [update, draw]);

  // Input Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") gameState.current.keys.left = true;
      if (e.code === "ArrowRight") gameState.current.keys.right = true;
      if (e.code === "Space") gameState.current.keys.space = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "ArrowLeft") gameState.current.keys.left = false;
      if (e.code === "ArrowRight") gameState.current.keys.right = false;
      if (e.code === "Space") gameState.current.keys.space = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  const startGame = () => {
    setIsStarted(true);
    setGameOver(false);
    setScore(0);
    setLives(3);
    setLevel(1);
    gameState.current.enemies = [];
    gameState.current.bullets = [];
    gameState.current.particles = [];
    gameState.current.isRunning = true;
    gameState.current.frameCount = 0;
    spawnQuestion();
  };

  // Mobile Controls
  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const relativeX = touch.clientX - rect.left;

    // Scale coordinates if canvas is resized by CSS
    const scaleX = GAME_WIDTH / rect.width;
    const gameX = relativeX * scaleX;

    gameState.current.player.x = gameX - gameState.current.player.width / 2;
  };

  const handleShoot = () => {
    if (gameState.current.isRunning) {
      gameState.current.keys.space = true;
      setTimeout(() => (gameState.current.keys.space = false), 100);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-screen bg-black/90 text-white overflow-hidden relative">
      {/* HUD - Redesigned for Mobile (Stacked) */}
      {isStarted && !gameOver && (
        <div className="absolute top-0 left-0 right-0 p-2 md:p-4 z-10 flex flex-col gap-2 max-w-4xl mx-auto w-full pointer-events-none">
          {/* Row 1: Stats & Lives */}
          <div className="flex justify-between items-center w-full">
            <div className="flex gap-2">
              <div className="bg-slate-800/80 p-1.5 md:p-2 rounded-lg border border-white/20 backdrop-blur-sm flex items-center gap-2">
                <span className="text-[10px] md:text-xs text-slate-400 uppercase tracking-wider">
                  Score
                </span>
                <span className="text-sm md:text-xl font-mono font-bold text-cyan-400">
                  {score.toString().padStart(5, "0")}
                </span>
              </div>
              <div className="bg-slate-800/80 p-1.5 md:p-2 rounded-lg border border-white/20 backdrop-blur-sm flex items-center gap-2">
                <span className="text-[10px] md:text-xs text-slate-400 uppercase tracking-wider">
                  Lvl
                </span>
                <span className="text-sm md:text-xl font-mono font-bold text-yellow-400">
                  {level}
                </span>
              </div>
            </div>

            <div className="flex gap-1 bg-slate-800/80 p-1.5 rounded-lg border border-white/20 backdrop-blur-sm">
              {[...Array(3)].map((_, i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 md:w-6 md:h-6 ${
                    i < lives ? "fill-red-500 text-red-500" : "text-slate-700"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Row 2: Question (Centered & Responsive Text) */}
          <div className="self-center w-full max-w-md pointer-events-none mt-1">
            <div className="bg-slate-900/90 px-3 py-2 md:px-6 md:py-3 rounded-xl border-2 border-cyan-500/50 shadow-lg backdrop-blur-md text-center">
              <p className="text-sm md:text-lg font-bold leading-tight line-clamp-2">
                {currentQuestion?.text || "Prepare for launch..."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Game Canvas Container */}
      <div
        className="relative w-full h-auto max-w-4xl aspect-[4/3] bg-slate-900 md:rounded-2xl overflow-hidden shadow-2xl border-y md:border border-white/10 ring-0 md:ring-4 ring-black"
        onTouchMove={handleTouchMove}
        onClick={handleShoot}
      >
        {/* Dynamic Star Background */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-40 animate-pulse pointer-events-none"></div>

        <canvas
          ref={canvasRef}
          width={GAME_WIDTH}
          height={GAME_HEIGHT}
          className="w-full h-full object-contain block touch-none"
        />

        {!isStarted && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20 px-4">
            <div className="text-center p-6 md:p-8 bg-slate-800 rounded-3xl border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.2)] w-full max-w-sm mx-auto">
              <h1 className="text-3xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-2 md:mb-4">
                COSMIC DEFENDER
              </h1>
              <p className="text-slate-300 mb-6 md:mb-8 text-base md:text-lg">
                Blast the correct answers to defend the galaxy!
              </p>
              <div className="flex justify-center gap-3 md:gap-4">
                <Button onClick={onExit} variant="secondary" size="md">
                  Exit
                </Button>
                <Button
                  onClick={startGame}
                  variant="primary"
                  size="md"
                  className="!bg-cyan-500 hover:!bg-cyan-400"
                >
                  <Rocket className="w-5 h-5 mr-2" /> Start
                </Button>
              </div>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-md z-30 px-4">
            <div className="text-center p-6 md:p-8 bg-slate-800 rounded-3xl border border-red-500/30 shadow-2xl w-full max-w-sm mx-auto">
              <XCircle className="w-16 h-16 md:w-20 md:h-20 text-red-500 mx-auto mb-4" />
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                Mission Failed
              </h2>
              <p className="text-slate-400 mb-6">The invaders got through!</p>

              <div className="bg-black/30 p-4 rounded-xl mb-6 flex justify-between items-center px-6">
                <div className="text-left">
                  <span className="text-xs text-slate-500 uppercase">
                    Score
                  </span>
                  <div className="text-2xl md:text-3xl font-mono font-bold text-cyan-400">
                    {score}
                  </div>
                </div>
                <Trophy className="w-8 h-8 md:w-10 md:h-10 text-yellow-400" />
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  onClick={startGame}
                  variant="primary"
                  className="w-full justify-center"
                >
                  <RefreshCw className="w-4 h-4 mr-2" /> Retry
                </Button>
                <Button
                  onClick={() =>
                    onComplete(
                      score,
                      Math.floor(score * 1.5),
                      Math.floor(score / 50)
                    )
                  }
                  variant="secondary"
                  className="w-full justify-center"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Return
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Controls Hint */}
        {isStarted && !gameOver && (
          <div className="absolute bottom-2 left-0 right-0 text-center text-white/30 text-xs md:text-sm pointer-events-none">
            Slide to Move • Tap to Fire
          </div>
        )}
      </div>
    </div>
  );
};

export default SkyInvaders;
