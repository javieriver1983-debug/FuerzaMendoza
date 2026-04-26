import { useState, useEffect } from 'react';
import { getTrendingRecords } from './lib/trending';
import { Flame, Clock, Eye, Heart } from 'lucide-react';

export function Trending() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'viewed' | 'liked' | 'recent'>('viewed');

  useEffect(() => {
    getTrendingRecords().then(res => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <main className="h-full pt-20 text-center font-bold italic uppercase text-primary">Cargando Tendencias...</main>;
  }

  const getActiveList = () => {
    if (activeTab === 'liked') return data.mostLiked;
    if (activeTab === 'recent') return data.recent;
    if (activeTab === 'viewed') return data.mostViewed;
    return [];
  };

  const list = getActiveList();

  return (
    <main className="h-full overflow-y-auto pt-20 pb-28 px-4 max-w-2xl mx-auto text-white">
      <div className="flex items-center gap-2 mb-6 justify-center bg-surface-container-low p-4 rounded-2xl border border-white/5 shadow-lg shadow-primary/5">
        <Flame className="text-primary" size={28} />
        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white">Trending</h2>
      </div>

      {/* Tabs */}
      <div className="flex bg-surface-container-low p-1 rounded-xl mb-6 shadow-md border border-white/5">
        <button 
          onClick={() => setActiveTab('viewed')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'viewed' ? 'bg-primary text-black scale-105 shadow-md' : 'text-on-surface-variant hover:text-white'}`}
        >
          <Eye size={16} /> Más Vistos
        </button>
        <button 
          onClick={() => setActiveTab('liked')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'liked' ? 'bg-primary text-black scale-105 shadow-md' : 'text-on-surface-variant hover:text-white'}`}
        >
          <Heart size={16} /> Más Likes
        </button>
        <button 
          onClick={() => setActiveTab('recent')}
          className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'recent' ? 'bg-primary text-black scale-105 shadow-md' : 'text-on-surface-variant hover:text-white'}`}
        >
          <Clock size={16} /> Recientes
        </button>
      </div>

      {/* Listado */}
      <div className="space-y-4">
        {list.map((record: any, index: number) => (
          <div key={record.id} className="bg-surface-container-low rounded-xl p-3 flex gap-4 items-center border border-white/5 relative overflow-hidden group hover:bg-surface-container-high transition-colors">
            {/* Rank Number Background */}
            <span className="absolute -left-3 -top-3 text-7xl font-black text-white/5 italic z-0 pointer-events-none group-hover:text-primary/10 transition-colors">{index + 1}</span>
            
            {/* Thumbnail/Video */}
            <div className="w-20 h-20 bg-black/60 rounded-lg overflow-hidden shrink-0 relative z-10 shadow-lg border border-white/10">
              <video src={record.video_url} className="w-full h-full object-cover" muted playsInline />
            </div>
            
            {/* Info */}
            <div className="flex-1 relative z-10 min-w-0">
              <h3 className="font-extrabold uppercase text-sm tracking-tight text-white truncate">{record.users?.email?.split('@')[0]}</h3>
              <p className="text-primary font-bold text-[10px] uppercase tracking-widest truncate">{record.exercises?.name}</p>
              
              <div className="flex items-center gap-3 mt-2">
                <div className="flex items-center gap-1 text-[10px] text-on-surface-variant font-bold uppercase bg-surface-container-highest px-2 py-0.5 rounded">
                  <Heart size={10} className="text-primary" /> {record.likes?.length || 0}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-on-surface-variant font-bold uppercase">
                  <Clock size={10} /> {new Date(record.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
            
            {/* Peso */}
            <div className="text-right shrink-0 relative z-10 pr-2">
              <p className="text-2xl font-black text-white italic">{record.weight_kg}</p>
              <p className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest -mt-1">KG</p>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
