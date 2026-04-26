import { useState, useEffect } from 'react';
import { getGymProfile } from './lib/gymProfile';
import { Play, Users, Trophy, MapPin, Info, Video } from 'lucide-react';
import { motion } from 'motion/react';

export function GymProfile({ gymId }: { gymId: string }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gymId) return;
    setLoading(true);
    getGymProfile(gymId)
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'Error al cargar perfil del gimnasio'))
      .finally(() => setLoading(false));
  }, [gymId]);

  if (!gymId) {
    return <main className="h-full flex items-center justify-center text-on-surface-variant font-bold italic">Seleccione un gimnasio</main>;
  }

  if (loading) {
    return <main className="h-full flex items-center justify-center text-primary font-bold italic uppercase"><p>Cargando gimnasio...</p></main>;
  }

  if (error) {
    return <main className="h-full flex items-center justify-center text-error font-bold italic"><p>{error}</p></main>;
  }

  const { gym, stats, athletes, records } = data;
  const gymName = gym?.name || 'Gimnasio';
  const points = stats?.points || 0;

  return (
    <main className="h-full overflow-y-auto pt-20 pb-28 bg-[#0e0e0e] no-scrollbar">
      {/* Header con Hero Video/Imagen */}
      <section className="relative h-64 w-full overflow-hidden">
        {gym?.video_url ? (
          <video 
            src={gym.video_url} 
            autoPlay 
            muted 
            loop 
            className="w-full h-full object-cover opacity-60"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-surface-container-low"></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e] to-transparent"></div>
        
        {/* Logo Flotante */}
        <div className="absolute -bottom-10 left-6 flex items-end gap-4">
          <div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-[#0e0e0e] bg-surface-container-high shadow-2xl shadow-primary/10">
            {gym?.logo_url ? (
              <img src={gym.logo_url} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-primary text-black font-black text-4xl italic">
                {gymName.charAt(0)}
              </div>
            )}
          </div>
          <div className="mb-2 pb-1">
            <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white drop-shadow-lg">{gymName}</h2>
            <div className="flex items-center gap-2 text-on-surface-variant">
              <MapPin size={12} className="text-primary" />
              <p className="text-[10px] font-bold uppercase tracking-widest">{gym?.address || 'Mendoza, Argentina'}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="px-6 pt-16 space-y-10">
        {/* Descripción */}
        {gym?.description && (
          <section className="bg-surface-container-low/50 p-6 rounded-3xl border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <Info size={40} />
            </div>
            <h3 className="text-xs font-black uppercase tracking-widest text-primary mb-3 flex items-center gap-2">
              <Info size={14} /> Sobre nosotros
            </h3>
            <p className="text-sm text-on-surface-variant leading-relaxed font-medium">
              {gym.description}
            </p>
          </section>
        )}

        {/* Stats */}
        <section className="grid grid-cols-2 gap-4">
          <div className="bg-surface-container-low p-5 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
            <Trophy className="text-primary mb-2" size={24} />
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-black">Puntos Ranking</p>
            <p className="text-4xl font-black text-white mt-1 italic">{points}</p>
          </div>
          <div className="bg-surface-container-low p-5 rounded-3xl border border-white/5 flex flex-col items-center justify-center text-center">
            <Users className="text-primary mb-2" size={24} />
            <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-black">Atletas Activos</p>
            <p className="text-4xl font-black text-white mt-1 italic">{athletes.length}</p>
          </div>
        </section>

      {/* Lista de Atletas */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
            <Users size={14} className="text-primary" /> Atletas del Box
          </h3>
        </div>
        
        {athletes.length === 0 ? (
          <div className="bg-surface-container-low/30 p-8 rounded-3xl border border-white/5 text-center italic text-xs text-on-surface-variant uppercase font-bold tracking-widest">
            Aún no hay atletas registrados
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {athletes.map((athlete: any) => (
              <motion.div 
                key={athlete.id} 
                whileTap={{ scale: 0.98 }}
                className="bg-surface-container-low/50 p-4 rounded-2xl border border-white/5 flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-white/10">
                  <img 
                    src={athlete.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${athlete.username}&backgroundColor=0e0e0e`} 
                    alt="Avatar" 
                  />
                </div>
                <p className="font-bold text-white text-[11px] uppercase tracking-tight truncate">
                  {athlete.full_name || athlete.username || athlete.email?.split('@')[0]}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Récords del Gimnasio */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
            <Trophy size={14} className="text-primary" /> Récords Históricos
          </h3>
        </div>
        
        {records.length === 0 ? (
          <div className="bg-surface-container-low/30 p-8 rounded-3xl border border-white/5 text-center italic text-xs text-on-surface-variant uppercase font-bold tracking-widest">
            No se han registrado récords aún
          </div>
        ) : (
          <div className="space-y-4">
            {records.map((record: any) => (
              <motion.div 
                key={record.id} 
                whileTap={{ scale: 0.99 }}
                className="bg-surface-container-low/50 p-5 rounded-3xl border border-white/5 flex justify-between items-center group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/20 shrink-0">
                    <Trophy size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-white uppercase tracking-tight text-sm">{record.exercises?.name}</h4>
                    <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mt-1">
                      {record.users?.email?.split('@')[0]} • {new Date(record.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-white italic">{record.weight_kg}<span className="text-[10px] text-primary ml-1 uppercase">kg</span></p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
    </main>
  );
}
