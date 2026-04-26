import React, { useState, useEffect } from 'react';
import { getLeaderboard } from './lib/leaderboard';
import { Trophy, Medal, Crown, Play, CheckCircle, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { GymMap } from './components/GymMap';
import { MapPin } from 'lucide-react';

export function Rankings({ navigateTo }: { navigateTo?: (view: any, trans: any, id?: string) => void }) {
  const [activeTab, setActiveTab] = useState<'users' | 'gyms'>('users');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getLeaderboard(activeTab)
      .then((res) => {
        if (res) setData(res);
      })
      .catch((err) => {
        setError(err.message || 'Error cargando ranking');
        setData([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [activeTab]);

  return (
    <main className="h-full w-full bg-[#0e0e0e] overflow-y-auto no-scrollbar pb-28">
      {/* Header Sticky */}
      <section className="sticky top-0 z-30 bg-[#0e0e0e]/80 backdrop-blur-2xl pt-20 pb-6 px-6 border-b border-white/5">
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-black italic uppercase tracking-tighter text-white drop-shadow-md leading-none">
                RANKINGS
              </h1>
              <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mt-1">Líderes de Fuerza Mendoza</p>
            </div>
            <Trophy size={40} className="text-primary opacity-20" />
          </div>

          {/* Selector de Tabs Premium */}
          <div className="flex bg-surface-container-low/50 p-1 rounded-2xl border border-white/5">
            <button 
              onClick={() => setActiveTab('users')}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 ${activeTab === 'users' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-on-surface-variant hover:text-white'}`}
            >
              Atletas
            </button>
            <button 
              onClick={() => setActiveTab('gyms')}
              className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all duration-300 ${activeTab === 'gyms' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-on-surface-variant hover:text-white'}`}
            >
              Gimnasios
            </button>
          </div>
        </div>
      </section>

      <div className="px-6 py-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary animate-pulse">Analizando rendimiento...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center bg-error/5 border border-error/20 rounded-3xl">
            <p className="text-error font-bold uppercase italic text-sm">{error}</p>
          </div>
        ) : data.length === 0 ? (
          <div className="p-8 text-center bg-surface-container-low/30 border border-white/5 rounded-3xl">
            <p className="text-on-surface-variant font-bold uppercase italic text-xs tracking-widest">No hay datos suficientes para el ranking</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Top 3 Destacados */}
            <div className="grid grid-cols-3 gap-3 mb-8 items-end">
              {/* Segundo Puesto */}
              <PodiumItem 
                item={data[1]} 
                rank={2} 
                color="#C0C0C0" 
                icon={<Medal size={20} />} 
                onVideoClick={setSelectedVideo}
                onClick={() => {
                  if (activeTab === 'gyms') {
                    navigateTo?.('gym-profile', 'push', data[1].id);
                  }
                }}
              />
              {/* Primer Puesto */}
              <PodiumItem 
                item={data[0]} 
                rank={1} 
                color="#FFD700" 
                icon={<Crown size={28} />} 
                isLarge
                onVideoClick={setSelectedVideo}
                onClick={() => {
                  if (activeTab === 'gyms') {
                    navigateTo?.('gym-profile', 'push', data[0].id);
                  }
                }}
              />
              {/* Tercer Puesto */}
              <PodiumItem 
                item={data[2]} 
                rank={3} 
                color="#CD7F32" 
                icon={<Medal size={20} />} 
                onVideoClick={setSelectedVideo}
                onClick={() => {
                  if (activeTab === 'gyms') {
                    navigateTo?.('gym-profile', 'push', data[2].id);
                  }
                }}
              />
            </div>

            {/* Resto de la Lista */}
            <div className="space-y-3">
              {activeTab === 'gyms' && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-4 px-1">
                    <MapPin size={16} className="text-primary" />
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-white">Mapa de Box Mendoza</h3>
                  </div>
                  <GymMap onGymClick={(id) => navigateTo?.('gym-profile', 'push', id)} />
                </div>
              )}

              {data.slice(3).map((item, index) => (
                <RankingRow 
                  key={item.user_id || item.id || index} 
                  item={item} 
                  rank={index + 4} 
                  onVideoClick={setSelectedVideo}
                  onClick={() => {
                    if (activeTab === 'gyms') {
                      navigateTo?.('gym-profile', 'push', item.id);
                    }
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Video Modal Overlay */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6"
            onClick={() => setSelectedVideo(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="relative w-full max-w-lg aspect-[9/16] bg-[#1e1e1e] rounded-3xl overflow-hidden shadow-2xl border border-white/10"
              onClick={e => e.stopPropagation()}
            >
              <video 
                src={selectedVideo} 
                autoPlay 
                controls 
                loop
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => setSelectedVideo(null)}
                className="absolute top-4 right-4 bg-black/50 backdrop-blur-md p-3 rounded-full text-white hover:text-primary transition-colors"
              >
                Cerrar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

function PodiumItem({ item, rank, color, icon, isLarge = false, onVideoClick, onClick }: any) {
  if (!item) return <div className="h-10 opacity-0" />;

  const name = item.users?.full_name || item.users?.username || item.users?.email?.split('@')[0] || item.name || 'Atleta';
  const points = item.points || 0;
  const avatarSrc = item.users?.avatar_url || `/javier_ortiz.jpg`;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: rank * 0.1 }}
      onClick={onClick}
      className={`flex flex-col items-center gap-1 ${isLarge ? 'z-10 -mb-2' : 'pb-2'} ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="relative">
        <div 
          className={`rounded-2xl overflow-hidden border-2 bg-surface-container-high shadow-2xl ${isLarge ? 'w-24 h-24 border-primary' : 'w-16 h-16 border-white/10'}`}
          style={isLarge ? {} : { borderColor: color + '40' }}
        >
          <img 
            src={avatarSrc}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/javier_ortiz.jpg'; }}
          />
        </div>
        <div 
          className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center shadow-lg border border-white/10"
          style={{ backgroundColor: color, color: '#000' }}
        >
          {icon}
        </div>
      </div>

      <div className="text-center mt-2">
        <h4 className={`font-black uppercase tracking-tighter truncate max-w-[90px] ${isLarge ? 'text-sm text-primary' : 'text-[10px] text-white'}`}>
          {name}
        </h4>
        {item.users?.gyms?.name && (
          <p className="text-[7px] font-black uppercase tracking-widest text-primary opacity-80 truncate max-w-[90px]">
            {item.users.gyms.name}
          </p>
        )}

        {/* Mejor récord */}
        {item.weight_kg && (
          <div className={`mt-1 px-2 py-0.5 rounded-lg border ${isLarge ? 'bg-primary/10 border-primary/30' : 'bg-white/5 border-white/10'}`}>
            <span className={`font-black italic leading-none ${isLarge ? 'text-xl text-white' : 'text-base text-on-surface-variant'}`}>
              {item.weight_kg}
            </span>
            <span className={`text-[7px] font-bold uppercase ml-0.5 ${isLarge ? 'text-primary' : 'text-on-surface-variant'}`}>kg</span>
            {item.exercise_name && (
              <p className="text-[7px] font-bold uppercase tracking-widest text-on-surface-variant truncate">
                {item.exercise_name}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col items-center mt-1">
          <span className={`font-black italic leading-none ${isLarge ? 'text-base text-white/60' : 'text-xs text-on-surface-variant/60'}`}>
            {points} <span className="text-[7px] font-bold uppercase">pts</span>
          </span>
        </div>
      </div>

      {item.video_url && (
        <button 
          onClick={(e) => { e.stopPropagation(); onVideoClick(item.video_url); }}
          className="mt-1 p-2 bg-primary/10 rounded-lg text-primary hover:bg-primary hover:text-black transition-all active:scale-90 border border-primary/20"
        >
          <Play size={12} fill="currentColor" />
        </button>
      )}
    </motion.div>
  );
}

function RankingRow({ item, rank, onVideoClick, onClick }: any) {
  const name = item.users?.full_name || item.users?.username || item.users?.email?.split('@')[0] || item.name || 'Atleta';
  const points = item.points || 0;
  const exercise = item.exercise_name;
  const avatarSrc = item.users?.avatar_url || '/javier_ortiz.jpg';

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      onClick={onClick}
      className={`bg-surface-container-low/40 backdrop-blur-md p-3 rounded-2xl border border-white/5 flex items-center justify-between gap-3 group hover:bg-surface-container-high/60 transition-all duration-300 ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-center gap-3 flex-1 overflow-hidden">
        <span className="text-sm font-black italic text-on-surface-variant/40 w-6 shrink-0 group-hover:text-primary transition-colors">
          #{rank}
        </span>
        <div className="w-11 h-11 rounded-xl overflow-hidden border border-white/10 shrink-0 bg-surface-container-highest">
          <img 
            src={avatarSrc}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).src = '/javier_ortiz.jpg'; }}
          />
        </div>
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <h4 className="font-extrabold uppercase tracking-tight text-sm text-white truncate">
              {name}
            </h4>
            <CheckCircle size={11} className="text-primary shrink-0" />
          </div>
          <p className="text-[9px] font-bold uppercase tracking-widest text-on-surface-variant truncate">
            {exercise ? `${exercise}` : ''}{item.weight_kg ? ` · ${item.weight_kg}kg` : ''}{item.users?.gyms?.name ? ` · ${item.users.gyms.name}` : ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <p className="font-black text-white text-lg leading-none">{points}</p>
          <p className="text-[8px] font-bold text-on-surface-variant uppercase tracking-widest">PTS</p>
        </div>
        {item.video_url && (
          <button 
            onClick={(e) => { e.stopPropagation(); onVideoClick(item.video_url); }}
            className="p-2.5 bg-primary/10 text-primary rounded-xl hover:bg-primary hover:text-black transition-all active:scale-90 border border-primary/20"
          >
            <Play size={14} fill="currentColor" />
          </button>
        )}
      </div>
    </motion.div>
  );
}
