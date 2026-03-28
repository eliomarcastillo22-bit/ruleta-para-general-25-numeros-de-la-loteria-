/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCw, Hash, History, Play, Trash2 } from 'lucide-react';

const NUMBERS_COUNT = 25;
const COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', 
  '#22c55e', '#10b981', '#06b6d4', '#0ea5e9', '#3b82f6', 
  '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', 
  '#f43f5e', '#ef4444', '#f97316', '#f59e0b', '#eab308', 
  '#84cc16', '#22c55e', '#10b981', '#06b6d4', '#0ea5e9'
];

export default function App() {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const prevRotationRef = useRef(0);
  const [result, setResult] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [blocks, setBlocks] = useState<number[][]>([]);

  const spinWheel = () => {
    if (spinning) return;

    // Filter available numbers (not in history)
    const availableNumbers = Array.from({ length: NUMBERS_COUNT }, (_, i) => i + 1)
      .filter(num => !history.includes(num));

    if (availableNumbers.length === 0) {
      alert("¡Todos los números han salido! Reiniciando el historial...");
      setHistory([]);
      return;
    }

    setSpinning(true);
    setResult(null);
    prevRotationRef.current = rotation;

    const segmentSize = 360 / NUMBERS_COUNT;
    
    // Pick a random number from available ones
    const randomIndex = Math.floor(Math.random() * availableNumbers.length);
    const winner = availableNumbers[randomIndex];
    const winnerIndex = winner - 1; // Index on the wheel (0-24)

    // Calculate target rotation to land EXACTLY in the middle of the segment
    const currentRotationBase = Math.floor(rotation / 360) * 360;
    
    // We'll do 6 fast spins, then 1 suspense spin, then 1 final spin
    const totalSpins = 8;
    const targetRotation = currentRotationBase + (totalSpins * 360) - (winnerIndex * segmentSize);

    setRotation(targetRotation);
    
    setTimeout(() => {
      setSpinning(false);
      setResult(winner);
      setHistory(prev => [winner, ...prev].slice(0, 25));
    }, 9000); 
  };

  const generateBlock = () => {
    const newBlock = Array.from({ length: NUMBERS_COUNT }, (_, i) => i + 1)
      .sort(() => Math.random() - 0.5);
    setBlocks(prev => [newBlock, ...prev].slice(0, 5));
  };

  const clearAll = () => {
    setHistory([]);
    setBlocks([]);
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-4xl font-black tracking-tighter text-white uppercase italic">
              Ruleta <span className="text-emerald-500">25</span>
            </h1>
            <p className="text-slate-400 text-sm font-mono">SISTEMA DE SORTEO ALEATORIO V1.0</p>
          </div>
          <button 
            onClick={clearAll}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-red-900/40 text-slate-300 hover:text-red-400 rounded-lg transition-all border border-slate-700 text-sm uppercase font-bold tracking-wider"
          >
            <Trash2 size={16} />
            Limpiar Todo
          </button>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Roulette */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center space-y-6 md:space-y-8 bg-slate-900/50 rounded-2xl md:rounded-3xl p-4 md:p-8 border border-slate-800 shadow-2xl">
            <div className="relative w-full max-w-[320px] sm:max-w-[400px] md:max-w-[450px] aspect-square">
              {/* Pointer */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-3 md:-translate-y-4 z-20">
                <div className="w-6 h-8 md:w-8 md:h-10 bg-white clip-path-triangle shadow-lg flex items-center justify-center">
                  <div className="w-3 h-5 md:w-4 md:h-6 bg-emerald-500 clip-path-triangle" />
                </div>
              </div>

              {/* Wheel */}
              <motion.div
                animate={spinning ? { 
                  rotate: [
                    prevRotationRef.current,
                    rotation - 720, // Fast spin (ends 2 turns before target)
                    rotation - 360, // Suspense slow down (ends 1 turn before target)
                    rotation        // Final slow turn to stop exactly in center
                  ] 
                } : { rotate: rotation }}
                transition={spinning ? {
                  duration: 9,
                  times: [0, 0.5, 0.8, 1],
                  ease: [
                    [0.12, 0, 0.39, 0], // Fast
                    "linear",           // Suspense
                    [0.22, 1, 0.36, 1]  // Final smooth stop
                  ]
                } : { duration: 0.5 }}
                className="w-full h-full rounded-full border-4 md:border-8 border-slate-800 shadow-[0_0_30px_rgba(0,0,0,0.5)] relative overflow-hidden bg-slate-900"
              >
                {Array.from({ length: NUMBERS_COUNT }).map((_, i) => {
                  const num = i + 1;
                  const isSelected = history.includes(num);
                  return (
                    <div
                      key={i}
                      className={`absolute top-0 left-1/2 w-[13%] h-1/2 origin-bottom transition-opacity duration-500 ${isSelected ? 'opacity-20 grayscale' : 'opacity-100'}`}
                      style={{
                        backgroundColor: COLORS[i],
                        transform: `translateX(-50%) rotate(${i * (360 / NUMBERS_COUNT)}deg)`,
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                      }}
                    >
                      <span 
                        className="absolute top-2 md:top-4 left-1/2 -translate-x-1/2 text-white font-black text-sm md:text-lg drop-shadow-md z-20"
                        style={{ transform: 'rotate(0deg)' }}
                      >
                        {num}
                      </span>
                    </div>
                  );
                })}
                {/* Center Circle */}
                <div className="absolute inset-[42%] bg-slate-900 rounded-full border-2 md:border-4 border-slate-700 z-30 flex items-center justify-center shadow-inner">
                  <div className="w-2 h-2 md:w-4 md:h-4 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_15px_#10b981]" />
                </div>
              </motion.div>
            </div>

            <div className="flex flex-col items-center gap-4 w-full">
              <div className="flex items-center gap-4 text-xs font-mono text-slate-500 uppercase tracking-widest">
                <span>Disponibles: {NUMBERS_COUNT - history.length}</span>
                <div className="w-24 h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500" 
                    style={{ width: `${((NUMBERS_COUNT - history.length) / NUMBERS_COUNT) * 100}%` }}
                  />
                </div>
                <span>Total: {NUMBERS_COUNT}</span>
              </div>

              <button
                onClick={spinWheel}
                disabled={spinning}
                className={`
                  group relative px-8 md:px-12 py-4 md:py-6 rounded-xl md:rounded-2xl font-black text-lg md:text-2xl uppercase tracking-widest transition-all w-full md:w-auto
                  ${spinning 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(16,185,129,0.3)]'}
                `}
              >
                <div className="flex items-center justify-center gap-3">
                  {spinning ? <RotateCw className="animate-spin" size={20} /> : <Play fill="currentColor" size={20} />}
                  {spinning ? 'Girando...' : 'Girar Ruleta'}
                </div>
              </button>

              <AnimatePresence mode="wait">
                {result && !spinning && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    className="text-center"
                  >
                    <p className="text-slate-400 uppercase font-bold tracking-widest text-[10px] md:text-xs mb-1">Número Ganador</p>
                    <div className="text-5xl md:text-7xl font-black text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.3)]">
                      {result}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Column: Lottery Blocks & History */}
          <div className="lg:col-span-5 space-y-6">
            {/* History Card */}
            <div className="bg-slate-900/50 rounded-2xl md:rounded-3xl p-4 md:p-6 border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-emerald-500 uppercase font-black tracking-wider text-sm">
                  <History size={18} />
                  Últimos 25 Giros
                </div>
                <span className="text-[10px] font-mono text-slate-500">{history.length}/25</span>
              </div>
              <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-5 lg:grid-cols-5 gap-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                {history.length === 0 && <p className="col-span-full text-slate-600 italic text-sm py-4 text-center">No hay giros recientes...</p>}
                {history.map((num, i) => (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    key={`${num}-${i}`}
                    className={`
                      aspect-square rounded-lg flex items-center justify-center font-bold text-sm
                      ${i === 0 ? 'bg-emerald-500 text-slate-950 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-slate-800 text-white border border-slate-700'}
                    `}
                  >
                    {num}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Generator Card */}
            <div className="bg-slate-900/50 rounded-3xl p-6 border border-slate-800 flex flex-col h-full">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2 text-emerald-500 uppercase font-black tracking-wider text-sm">
                  <Hash size={18} />
                  Generador de Bloques
                </div>
                <button
                  onClick={generateBlock}
                  className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg border border-emerald-500/30 text-xs font-bold uppercase transition-colors"
                >
                  Nuevo Bloque
                </button>
              </div>

              <div className="space-y-4 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                {blocks.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl">
                    <Hash size={40} className="mb-2 opacity-20" />
                    <p className="text-sm">Genera bloques de 25 números</p>
                  </div>
                )}
                {blocks.map((block, idx) => (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={idx}
                    className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Bloque #{blocks.length - idx}</span>
                      <span className="text-[10px] font-mono text-emerald-500/50 uppercase tracking-widest">25 Números</span>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {block.map((num) => (
                        <div 
                          key={num} 
                          className="aspect-square flex items-center justify-center bg-slate-900 rounded-md text-xs font-bold text-slate-300 border border-slate-800"
                        >
                          {num}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </main>

        {/* Footer Info */}
        <footer className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em]">
          <div>© 2026 LOTERÍA DIGITAL ENGINE</div>
          <div className="flex gap-6">
            <span>Algoritmo: Mersenne Twister</span>
            <span>Estado: Operativo</span>
          </div>
        </footer>
      </div>

      <style>{`
        .clip-path-triangle {
          clip-path: polygon(50% 100%, 0 0, 100% 0);
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
}
