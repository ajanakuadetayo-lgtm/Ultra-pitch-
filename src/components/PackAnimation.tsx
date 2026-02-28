import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PlayerCard } from '../types';
import { HexagonChart } from './HexagonChart';

interface PackAnimationProps {
  player: PlayerCard;
  onComplete: () => void;
}

export const PackAnimation: React.FC<PackAnimationProps> = ({ player, onComplete }) => {
  const [stage, setStage] = useState(0); // 0: closed, 1: opening, 2: reveal

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 1000);
    const t2 = setTimeout(() => setStage(2), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const isLegend = player.tier === 'Legend';
  const isTrending = player.tier === 'Trending';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden font-sans">
      <AnimatePresence>
        {stage === 0 && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0, filter: 'blur(10px)' }}
            className="relative w-64 h-96 rounded-2xl bg-gradient-to-br from-gray-800 to-black border-2 border-white/10 flex items-center justify-center shadow-[0_0_50px_rgba(255,255,255,0.1)]"
          >
            <div className="text-4xl font-black text-white/20 uppercase tracking-tighter">Pack</div>
          </motion.div>
        )}

        {stage === 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className={`w-full h-full absolute ${
              isLegend ? 'bg-yellow-500/20' : isTrending ? 'bg-green-500/20' : 'bg-blue-500/20'
            } animate-pulse`} />
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.5, 1] }}
              transition={{ duration: 2, ease: "easeInOut" }}
              className={`w-32 h-32 rounded-full blur-3xl ${
                isLegend ? 'bg-yellow-400' : isTrending ? 'bg-green-400' : 'bg-blue-400'
              }`}
            />
          </motion.div>
        )}

        {stage === 2 && (
          <motion.div
            initial={{ scale: 0.5, y: 100, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', damping: 15, stiffness: 100 }}
            className="relative z-10 flex flex-col items-center"
          >
            {/* Fireworks/Glow */}
            <div className={`absolute inset-0 -z-10 blur-[100px] opacity-50 ${
              isLegend ? 'bg-yellow-500' : isTrending ? 'bg-green-500' : 'bg-blue-500'
            }`} />

            <div className={`w-80 h-[500px] rounded-3xl p-8 flex flex-col justify-between border-2 shadow-2xl ${
              isLegend ? 'bg-gradient-to-br from-yellow-900 to-black border-yellow-500 shadow-yellow-500/50' :
              isTrending ? 'bg-gradient-to-br from-green-900 to-black border-green-500 shadow-green-500/50' :
              'bg-gradient-to-br from-blue-900 to-black border-blue-500 shadow-blue-500/50'
            }`}>
              <div className="flex justify-between items-start">
                <div className="flex flex-col items-center">
                  <span className="text-6xl font-black text-white">{player.overall}</span>
                  <span className="text-xl font-mono text-white/80">{player.position}</span>
                </div>
                <div className="text-right">
                  <span className={`text-sm font-bold uppercase tracking-widest ${
                    isLegend ? 'text-yellow-400' : isTrending ? 'text-green-400' : 'text-blue-400'
                  }`}>{player.tier}</span>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center my-8">
                <HexagonChart attributes={player.attributes} size={180} />
              </div>

              <div className="text-center">
                <h2 className="text-4xl font-black uppercase tracking-tighter text-white mb-2">{player.name}</h2>
                <div className="h-1 w-full bg-gradient-to-r from-transparent via-white/50 to-transparent" />
              </div>
            </div>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              onClick={onComplete}
              className="mt-8 px-8 py-4 bg-white text-black font-bold uppercase tracking-widest rounded-full hover:bg-gray-200 transition-colors"
            >
              Continue
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
