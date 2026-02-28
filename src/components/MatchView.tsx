import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MatchEngine } from '../engine/MatchEngine';
import { Vector2 } from '../engine/Vector2';
import { PlayerCard } from '../types';

interface MatchViewProps {
  homeSquad: PlayerCard[];
  awaySquad: PlayerCard[];
  onExit: () => void;
}

export const MatchView: React.FC<MatchViewProps> = ({ homeSquad, awaySquad, onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<MatchEngine | null>(null);
  const [introStage, setIntroStage] = useState(0); // 0: Drone, 1: Tunnel, 2: Lineup, 3: Match
  const [hudData, setHudData] = useState({ power: 0, name: '', time: 0, score: { home: 0, away: 0 } });

  // Cinematic Intro Sequence
  useEffect(() => {
    const t1 = setTimeout(() => setIntroStage(1), 3000);
    const t2 = setTimeout(() => setIntroStage(2), 6000);
    const t3 = setTimeout(() => {
      setIntroStage(3);
      initEngine();
    }, 10000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  const initEngine = () => {
    engineRef.current = new MatchEngine(homeSquad, awaySquad);
    
    // Input Handling
    const keys = { w: false, a: false, s: false, d: false, shift: false, space: false, j: false };
    
    const updateInput = () => {
      if (!engineRef.current) return;
      let x = 0; let y = 0;
      if (keys.w) y -= 1;
      if (keys.s) y += 1;
      if (keys.a) x -= 1;
      if (keys.d) x += 1;
      
      engineRef.current.inputDir = new Vector2(x, y).normalize();
      engineRef.current.isSprinting = keys.shift;
      engineRef.current.isChargingPass = keys.space;
      engineRef.current.isChargingShoot = keys.j;
    };

    window.addEventListener('keydown', (e) => {
      if (keys.hasOwnProperty(e.key.toLowerCase())) {
        keys[e.key.toLowerCase() as keyof typeof keys] = true;
        updateInput();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (keys.hasOwnProperty(e.key.toLowerCase())) {
        keys[e.key.toLowerCase() as keyof typeof keys] = false;
        updateInput();
      }
    });

    // Game Loop
    let lastTime = performance.now();
    const loop = (time: number) => {
      const dt = (time - lastTime) / 1000;
      lastTime = time;
      
      if (engineRef.current && canvasRef.current) {
        engineRef.current.update(dt);
        render(engineRef.current, canvasRef.current);
        
        // Update HUD
        const controlled = engineRef.current.homeTeam[engineRef.current.controlledPlayerIndex];
        setHudData({
          power: controlled.powerCharge,
          name: controlled.card.name,
          time: engineRef.current.time,
          score: engineRef.current.score
        });
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  const render = (engine: MatchEngine, canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear and draw pitch
    ctx.fillStyle = '#2e7d32'; // Grass green
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Pitch lines
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20); // Outer
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 10);
    ctx.lineTo(canvas.width / 2, canvas.height - 10); // Halfway line
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 50, 0, Math.PI * 2); // Center circle
    ctx.stroke();

    // Scale factor (meters to pixels)
    const scaleX = canvas.width / engine.pitchWidth;
    const scaleY = canvas.height / engine.pitchHeight;

    // Draw Players
    const drawPlayer = (p: any, color: string, isControlled: boolean) => {
      const px = p.pos.x * scaleX;
      const py = p.pos.y * scaleY;
      
      // Shadow (Weight/Grounded)
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(px, py + 5, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Controlled Indicator
      if (isControlled) {
        ctx.strokeStyle = '#ffeb3b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px - 10, py - 15);
        ctx.lineTo(px + 10, py - 15);
        ctx.lineTo(px, py - 5);
        ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 235, 59, 0.5)';
        ctx.fill();
      }
    };

    engine.homeTeam.forEach((p, i) => drawPlayer(p, '#ffffff', i === engine.controlledPlayerIndex));
    engine.awayTeam.forEach(p => drawPlayer(p, '#d32f2f', false));

    // Draw Ball
    const bx = engine.ball.pos.x * scaleX;
    const by = engine.ball.pos.y * scaleY - (engine.ball.z * scaleY); // Z height affects Y visually
    
    // Ball Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(engine.ball.pos.x * scaleX, engine.ball.pos.y * scaleY, 4 + engine.ball.z, 2 + engine.ball.z/2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ball Body
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(bx, by, 4 + (engine.ball.z * 0.5), 0, Math.PI * 2); // Scale slightly with height
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  return (
    <div className="fixed inset-0 bg-black font-sans overflow-hidden">
      <AnimatePresence>
        {introStage === 0 && (
          <motion.div
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 3, ease: "easeOut" }}
            className="absolute inset-0 flex items-center justify-center bg-[url('https://images.unsplash.com/photo-1522778119026-d647f0596c20?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center"
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
            <h1 className="relative text-6xl font-black text-white uppercase tracking-widest drop-shadow-2xl">
              The Big Game
            </h1>
          </motion.div>
        )}

        {introStage === 1 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute inset-0 flex items-end justify-center pb-20 bg-[url('https://images.unsplash.com/photo-1518605368461-1ee7e53794fa?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-bottom"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            <h2 className="relative text-4xl font-bold text-white uppercase tracking-tighter">
              Tunnel Walkout
            </h2>
          </motion.div>
        )}

        {introStage === 2 && (
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="absolute inset-y-0 left-0 w-1/3 bg-black/90 backdrop-blur-md border-r border-white/10 p-8 flex flex-col justify-center"
          >
            <h3 className="text-3xl font-black text-white uppercase mb-8 border-b border-white/20 pb-4">Starting XI</h3>
            {homeSquad.slice(0, 11).map((p, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4 mb-4"
              >
                <span className="text-white/50 font-mono w-6">{i + 1}</span>
                <span className="text-white font-bold uppercase">{p.name}</span>
                <span className="text-white/30 text-sm ml-auto">{p.position}</span>
              </motion.div>
            ))}
          </motion.div>
        )}

        {introStage === 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-[#1a1a1a]"
          >
            {/* Match HUD */}
            <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-md border border-white/10 rounded-xl px-6 py-3 flex items-center gap-8 z-10 shadow-2xl">
              <div className="text-2xl font-black text-white">HOME <span className="text-yellow-400 ml-2">{hudData.score.home}</span></div>
              <div className="text-xl font-mono text-white/50 bg-white/5 px-3 py-1 rounded">{Math.floor(hudData.time)}'</div>
              <div className="text-2xl font-black text-white"><span className="text-yellow-400 mr-2">{hudData.score.away}</span> AWAY</div>
            </div>

            <button 
              onClick={onExit}
              className="absolute top-6 right-6 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded font-bold uppercase text-sm transition-colors z-10"
            >
              Quit Match
            </button>

            {/* Dynamic Player HUD (Only shows when charging) */}
            {hudData.power > 0 && (
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center z-10">
                <span className="text-white font-bold uppercase tracking-widest mb-2 drop-shadow-md">{hudData.name}</span>
                <div className="w-64 h-3 bg-black/50 rounded-full overflow-hidden border border-white/20">
                  <div 
                    className="h-full bg-gradient-to-r from-yellow-400 to-red-500 transition-all duration-75"
                    style={{ width: `${hudData.power}%` }}
                  />
                </div>
              </div>
            )}

            {/* Controls Helper */}
            <div className="absolute bottom-6 left-6 text-white/30 text-xs font-mono">
              WASD: Move | SHIFT: Sprint | SPACE: Pass | J: Shoot
            </div>

            <canvas 
              ref={canvasRef} 
              width={1200} 
              height={800} 
              className="w-full h-full object-contain max-w-7xl mx-auto shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
