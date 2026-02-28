import React, { useState } from 'react';
import { motion } from 'motion/react';
import { PlayerCard, UserState } from '../types';
import { HexagonChart } from './HexagonChart';
import { Coins, TrendingUp, Star, Shield } from 'lucide-react';

interface TransferMarketProps {
  players: PlayerCard[];
  userState: UserState;
  onBuy: (player: PlayerCard) => void;
}

export const TransferMarket: React.FC<TransferMarketProps> = ({ players, userState, onBuy }) => {
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerCard | null>(null);

  return (
    <div className="flex h-full w-full bg-[#0a0a0a] text-white p-6 font-sans">
      <div className="w-2/3 pr-6 border-r border-white/10 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold tracking-tighter uppercase">Transfer Market</h1>
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10">
            <Coins size={16} className="text-yellow-400" />
            <span className="font-mono font-bold">{userState.coins.toLocaleString()}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {players.map(player => (
            <motion.div
              key={player.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedPlayer(player)}
              className={`p-4 rounded-xl cursor-pointer border transition-colors ${
                selectedPlayer?.id === player.id 
                  ? 'bg-white/10 border-white/30' 
                  : 'bg-[#151515] border-white/5 hover:bg-white/5'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold">{player.overall}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-white/10 font-mono">{player.position}</span>
                  </div>
                  <h3 className="text-lg font-bold mt-1 uppercase tracking-tight">{player.name}</h3>
                </div>
                <div className="flex flex-col items-end">
                  {player.tier === 'Trending' && <TrendingUp size={16} className="text-green-400 mb-1" />}
                  {player.tier === 'Legend' && <Star size={16} className="text-yellow-400 mb-1" />}
                  {player.tier === 'Base' && <Shield size={16} className="text-blue-400 mb-1" />}
                  <span className={`text-xs font-bold ${
                    player.form === 'A' ? 'text-green-400' : 
                    player.form === 'E' ? 'text-red-400' : 'text-gray-400'
                  }`}>
                    Form: {player.form}
                  </span>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center">
                <span className="text-sm text-white/50">Price</span>
                <div className="flex items-center gap-1">
                  <Coins size={12} className="text-yellow-400" />
                  <span className="font-mono font-bold">{player.price.toLocaleString()}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div className="w-1/3 pl-6 flex flex-col">
        {selectedPlayer ? (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 flex flex-col"
          >
            <div className="flex-1">
              <div className={`p-6 rounded-2xl mb-6 relative overflow-hidden ${
                selectedPlayer.tier === 'Legend' ? 'bg-gradient-to-br from-yellow-900/40 to-yellow-600/10 border border-yellow-500/30' :
                selectedPlayer.tier === 'Trending' ? 'bg-gradient-to-br from-green-900/40 to-green-600/10 border border-green-500/30' :
                'bg-gradient-to-br from-blue-900/40 to-blue-600/10 border border-blue-500/30'
              }`}>
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <span className="text-8xl font-black">{selectedPlayer.overall}</span>
                </div>
                
                <h2 className="text-3xl font-black uppercase tracking-tighter mb-1">{selectedPlayer.name}</h2>
                <div className="flex gap-2 mb-6">
                  <span className="px-2 py-1 bg-black/40 rounded text-xs font-mono">{selectedPlayer.position}</span>
                  <span className="px-2 py-1 bg-black/40 rounded text-xs font-mono">{selectedPlayer.tier}</span>
                </div>

                <div className="flex justify-center my-8">
                  <HexagonChart attributes={selectedPlayer.attributes} size={200} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                  <div className="flex justify-between bg-black/20 p-2 rounded">
                    <span className="text-white/50">PAC</span>
                    <span className="font-bold">{selectedPlayer.attributes.speed}</span>
                  </div>
                  <div className="flex justify-between bg-black/20 p-2 rounded">
                    <span className="text-white/50">SHO</span>
                    <span className="font-bold">{selectedPlayer.attributes.finishing}</span>
                  </div>
                  <div className="flex justify-between bg-black/20 p-2 rounded">
                    <span className="text-white/50">PAS</span>
                    <span className="font-bold">{selectedPlayer.attributes.passing}</span>
                  </div>
                  <div className="flex justify-between bg-black/20 p-2 rounded">
                    <span className="text-white/50">DRI</span>
                    <span className="font-bold">{selectedPlayer.attributes.dribbling}</span>
                  </div>
                  <div className="flex justify-between bg-black/20 p-2 rounded">
                    <span className="text-white/50">DEF</span>
                    <span className="font-bold">{selectedPlayer.attributes.defending}</span>
                  </div>
                  <div className="flex justify-between bg-black/20 p-2 rounded">
                    <span className="text-white/50">PHY</span>
                    <span className="font-bold">{selectedPlayer.attributes.physical}</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => onBuy(selectedPlayer)}
              disabled={userState.coins < selectedPlayer.price}
              className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all ${
                userState.coins >= selectedPlayer.price 
                  ? 'bg-white text-black hover:bg-gray-200' 
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              }`}
            >
              {userState.coins >= selectedPlayer.price ? 'Sign Player' : 'Insufficient Funds'}
            </button>
          </motion.div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-white/30 font-mono text-sm uppercase tracking-widest">
            Select a player to scout
          </div>
        )}
      </div>
    </div>
  );
};
