import React, { useState, useEffect } from 'react';
import { TransferMarket } from './components/TransferMarket';
import { PackAnimation } from './components/PackAnimation';
import { MatchView } from './components/MatchView';
import { INITIAL_MARKET, applyLiveFormUpdate } from './db';
import { PlayerCard, UserState } from './types';
import { motion } from 'motion/react';
import { Users, ShoppingCart, Play, Settings } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<'menu' | 'market' | 'match' | 'pack'>('menu');
  const [marketPlayers, setMarketPlayers] = useState<PlayerCard[]>(INITIAL_MARKET);
  const [userState, setUserState] = useState<UserState>({
    coins: 5000000,
    xp: 1000,
    squad: [],
    activeFormation: '4-3-3'
  });
  const [packPlayer, setPackPlayer] = useState<PlayerCard | null>(null);

  // Simulate Live Form Update on load
  useEffect(() => {
    setMarketPlayers(applyLiveFormUpdate(INITIAL_MARKET));
  }, []);

  const handleBuyPlayer = (player: PlayerCard) => {
    if (userState.coins >= player.price) {
      setUserState(prev => ({
        ...prev,
        coins: prev.coins - player.price,
        squad: [...prev.squad, player]
      }));
      setPackPlayer(player);
      setCurrentView('pack');
    }
  };

  const handlePackComplete = () => {
    setPackPlayer(null);
    setCurrentView('market');
  };

  const renderMenu = () => (
    <div className="flex flex-col h-screen bg-[#050505] text-white font-sans overflow-hidden relative">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1518605368461-1ee7e53794fa?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-luminosity" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
      
      <header className="relative z-10 flex justify-between items-center p-8 border-b border-white/10">
        <h1 className="text-4xl font-black uppercase tracking-tighter">Pro Football Simulator</h1>
        <div className="flex items-center gap-6 font-mono font-bold">
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
            <span className="text-yellow-400">C</span>
            <span>{userState.coins.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
            <span className="text-blue-400">XP</span>
            <span>{userState.xp.toLocaleString()}</span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-12 gap-8">
        <motion.button
          whileHover={{ scale: 1.05, y: -10 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrentView('match')}
          className="w-80 h-96 bg-gradient-to-br from-green-900/80 to-black border border-green-500/30 rounded-3xl p-8 flex flex-col justify-between group shadow-2xl"
        >
          <Play size={48} className="text-green-400 group-hover:text-white transition-colors" />
          <div>
            <h2 className="text-4xl font-black uppercase tracking-tighter mb-2">Play Match</h2>
            <p className="text-white/50 font-mono text-sm">Enter the physics-based simulation engine.</p>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, y: -10 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setCurrentView('market')}
          className="w-80 h-96 bg-gradient-to-br from-blue-900/80 to-black border border-blue-500/30 rounded-3xl p-8 flex flex-col justify-between group shadow-2xl"
        >
          <ShoppingCart size={48} className="text-blue-400 group-hover:text-white transition-colors" />
          <div>
            <h2 className="text-4xl font-black uppercase tracking-tighter mb-2">Transfers</h2>
            <p className="text-white/50 font-mono text-sm">Scout and sign players from the live database.</p>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05, y: -10 }}
          whileTap={{ scale: 0.95 }}
          className="w-80 h-96 bg-gradient-to-br from-purple-900/80 to-black border border-purple-500/30 rounded-3xl p-8 flex flex-col justify-between group shadow-2xl opacity-50 cursor-not-allowed"
        >
          <Users size={48} className="text-purple-400 group-hover:text-white transition-colors" />
          <div>
            <h2 className="text-4xl font-black uppercase tracking-tighter mb-2">My Squad</h2>
            <p className="text-white/50 font-mono text-sm">Manage tactics and upgrade player attributes.</p>
            <span className="inline-block mt-4 px-2 py-1 bg-white/10 text-xs uppercase tracking-widest rounded">Coming Soon</span>
          </div>
        </motion.button>
      </main>
    </div>
  );

  return (
    <>
      {currentView === 'menu' && renderMenu()}
      
      {currentView === 'market' && (
        <div className="h-screen flex flex-col">
          <header className="bg-black p-4 flex justify-between items-center border-b border-white/10">
            <button 
              onClick={() => setCurrentView('menu')}
              className="text-white/50 hover:text-white font-bold uppercase tracking-widest text-sm transition-colors"
            >
              ← Back to Menu
            </button>
          </header>
          <div className="flex-1 overflow-hidden">
            <TransferMarket players={marketPlayers} userState={userState} onBuy={handleBuyPlayer} />
          </div>
        </div>
      )}

      {currentView === 'pack' && packPlayer && (
        <PackAnimation player={packPlayer} onComplete={handlePackComplete} />
      )}

      {currentView === 'match' && (
        <MatchView 
          homeSquad={userState.squad.length > 0 ? userState.squad : marketPlayers.slice(0, 11)} 
          awaySquad={marketPlayers.slice(0, 11).reverse()} 
          onExit={() => setCurrentView('menu')} 
        />
      )}
    </>
  );
}
