import React, { useState, useEffect } from 'react';
import { Award, Trophy, TrendingUp, Activity, LogOut, Settings, Camera, Save, X, User } from 'lucide-react';
import { getMyProfile, updateProfile } from './lib/profile';
import { useAuth } from './hooks/useAuth';
import { uploadAvatar } from './lib/uploadAvatar';

export function UserProfile() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { logout } = useAuth();
  
  // Estados de edición
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const loadProfile = () => {
    setLoading(true);
    getMyProfile()
      .then((res) => {
        setData(res);
        setFullName(res.user?.full_name || '');
        setUsername(res.user?.username || '');
        setAvatarUrl(res.user?.avatar_url || '');
      })
      .catch((err) => setError(err.message || 'Error al cargar perfil'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async () => {
    try {
      setIsSaving(true);
      let finalAvatarUrl = avatarUrl;

      // 1. Si hay un archivo nuevo, subirlo primero
      if (avatarFile) {
        finalAvatarUrl = await uploadAvatar(avatarFile);
      }

      // 2. Actualizar perfil en DB
      await updateProfile({
        full_name: fullName,
        username: username,
        avatar_url: finalAvatarUrl
      });

      setIsEditing(false);
      loadProfile(); // Recargar datos
      alert('Perfil actualizado con éxito');
    } catch (err: any) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <main className="h-full flex items-center justify-center text-primary font-bold italic uppercase"><p>Cargando perfil...</p></main>;
  }

  if (error) {
    return <main className="h-full flex items-center justify-center text-error font-bold italic"><p>{error}</p></main>;
  }

  const { user, stats, records, medals } = data;
  const userName = user?.email?.split('@')[0] || 'Usuario';
  const points = stats?.points || 0;
  const rank = stats?.rank || '-';

  // Cálculos de Progreso y Estadísticas
  const verifiedRecords = records.filter((r: any) => r.status === 'moderator_verified');
  const totalVolume = verifiedRecords.reduce((sum: number, r: any) => sum + (r.weight_kg * (r.reps || 1)), 0);

  // Agrupar por PRs (Récords Personales por Ejercicio)
  const exercisePRs: Record<string, { current: any; previous: any | null }> = {};
  
  // Ordenados de más viejo a más nuevo para rastrear el progreso correctamente
  const chronologicalRecords = [...verifiedRecords].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  chronologicalRecords.forEach(r => {
    const exName = r.exercises?.name;
    if (!exName) return;
    
    if (!exercisePRs[exName]) {
      exercisePRs[exName] = { current: r, previous: null };
    } else if (r.weight_kg >= exercisePRs[exName].current.weight_kg) {
      // Nuevo PR! Guardar el anterior para comparar
      exercisePRs[exName].previous = exercisePRs[exName].current;
      exercisePRs[exName].current = r;
    }
  });

  const prList = Object.values(exercisePRs);

  return (
    <main className="h-full w-full bg-[#0e0e0e] overflow-y-auto no-scrollbar pb-24">
      {/* Cabecera de Perfil */}
      <section className="relative pt-20 pb-10 px-6 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-48 bg-gradient-to-b from-primary/10 to-transparent"></div>
        
        <div className="flex justify-between items-start z-10 relative">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-primary/30 bg-surface-container-high shadow-xl">
                <img 
                  src={avatarUrl || '/javier_ortiz.jpg'} 
                  alt="Avatar"
                  className="w-full h-full object-cover"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/javier_ortiz.jpg'; }}
                />
              </div>
              {isEditing && (
                <label className="absolute inset-0 flex items-center justify-center bg-black/60 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                  <Camera size={24} className="text-white" />
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setAvatarFile(file);
                        setAvatarUrl(URL.createObjectURL(file));
                      }
                    }} 
                  />
                </label>
              )}
            </div>
            
            <div className="flex flex-col gap-1">
              {isEditing ? (
                <div className="space-y-2">
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="Nombre Real (Ej: Javier Ortiz)"
                    className="bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-xl font-black uppercase italic text-white placeholder:text-white/20 w-full"
                  />
                  <input 
                    type="text" 
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="Username único"
                    className="bg-black/40 border border-white/10 rounded-lg px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary placeholder:text-primary/30 w-full"
                  />
                </div>
              ) : (
                <>
                  <h1 className="text-3xl font-black italic uppercase tracking-tighter text-white drop-shadow-md leading-none">
                    {fullName || userName}
                  </h1>
                  <p className="text-primary text-[10px] font-bold uppercase tracking-widest mt-1">@{username || 'atleta_fm'}</p>
                </>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            {isEditing ? (
              <>
                <button 
                  onClick={() => { setIsEditing(false); loadProfile(); }}
                  className="p-3 bg-white/5 text-white rounded-2xl border border-white/10 hover:bg-white/10 transition-all active:scale-90"
                >
                  <X size={20} />
                </button>
                <button 
                  onClick={handleSave}
                  disabled={isSaving}
                  className="p-3 bg-primary text-black rounded-2xl border border-primary/20 hover:shadow-lg hover:shadow-primary/20 transition-all active:scale-90"
                >
                  {isSaving ? <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div> : <Save size={20} />}
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => setIsEditing(true)}
                  className="p-3 bg-white/5 text-on-surface-variant rounded-2xl border border-white/10 hover:bg-white/10 hover:text-white transition-all active:scale-90"
                >
                  <Settings size={20} />
                </button>
                <button 
                  onClick={() => logout()}
                  className="p-3 bg-error/10 text-error rounded-2xl border border-error/20 hover:bg-error hover:text-white transition-all active:scale-90"
                >
                  <LogOut size={20} />
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Grid de Estadísticas Globales */}
      <section className="grid grid-cols-2 gap-3 px-4 mb-10">
        <div className="bg-surface-container-low p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center shadow-lg">
          <Trophy className="text-primary mb-2" size={24} />
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Puntos</p>
          <p className="text-3xl font-black text-white mt-1">{points}</p>
        </div>
        <div className="bg-surface-container-low p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center shadow-lg">
          <Award className="text-primary mb-2" size={24} />
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Ranking</p>
          <p className="text-3xl font-black text-white mt-1">#{rank}</p>
        </div>
        <div className="bg-surface-container-low p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center shadow-lg">
          <Activity className="text-primary mb-2" size={24} />
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Volumen Total</p>
          <p className="text-2xl font-black text-white mt-1">{totalVolume}<span className="text-[10px] text-primary ml-1">KG</span></p>
        </div>
        <div className="bg-surface-container-low p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center shadow-lg">
          <TrendingUp className="text-primary mb-2" size={24} />
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant font-bold">Récords Aprobados</p>
          <p className="text-3xl font-black text-white mt-1">{verifiedRecords.length}</p>
        </div>
      </section>

      {/* Récords Personales por Ejercicio (PRs) */}
      <section className="mb-10 px-4">
        <div className="flex items-center gap-2 mb-4 px-1">
          <h3 className="text-sm font-extrabold uppercase tracking-widest flex items-center gap-2">
            <Trophy size={16} className="text-primary" /> Mis PRs
          </h3>
        </div>
        
        {prList.length === 0 ? (
          <p className="text-on-surface-variant text-center py-6 italic uppercase text-xs font-bold bg-surface-container-low rounded-xl">No tienes récords verificados.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {prList.map((pr: any) => {
              const current = pr.current;
              const previous = pr.previous;
              const diff = previous ? current.weight_kg - previous.weight_kg : 0;
              
              return (
                <div key={current.id} className="bg-surface-container-low p-4 rounded-xl border border-white/5 relative overflow-hidden">
                  <div className="flex justify-between items-start mb-2 relative z-10">
                    <div>
                      <h4 className="font-black text-white uppercase tracking-tight">{current.exercises?.name}</h4>
                      <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mt-1">
                        {new Date(current.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black text-primary italic leading-none">{current.weight_kg}</p>
                      <p className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">KILOGRAMOS</p>
                    </div>
                  </div>
                  
                  {/* Progreso */}
                  {diff > 0 && (
                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-2 relative z-10">
                      <TrendingUp size={14} className="text-primary" />
                      <p className="text-[10px] text-white font-bold uppercase tracking-widest">
                        Has subido <span className="text-primary">+{diff}kg</span> desde tu récord anterior.
                      </p>
                    </div>
                  )}
                  {diff === 0 && previous && (
                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center gap-2 relative z-10">
                      <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">
                        Igualaste tu récord anterior.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Medallas */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4 px-1">
          <h3 className="text-sm font-extrabold uppercase tracking-widest flex items-center gap-2">
            <Award size={16} className="text-primary" /> Medallas Obtenidas
          </h3>
          <span className="bg-primary/20 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">{medals?.length || 0}</span>
        </div>
        
        {(!medals || medals.length === 0) ? (
          <p className="text-on-surface-variant text-center py-6 italic uppercase text-xs font-bold bg-surface-container-low rounded-xl">Aún no has ganado medallas.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {medals.map((medal: any) => (
              <div key={medal.id} className="bg-surface-container-low p-3 rounded-xl border border-primary/10 hover:border-primary/30 transition-colors flex items-center gap-3 shadow-lg">
                <div className="bg-primary/10 p-2 rounded-full text-primary shrink-0">
                  <Award size={20} />
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-black text-white text-[11px] uppercase tracking-tight truncate">{medal.badge || 'Medalla'}</h4>
                  <p className="text-[9px] text-primary uppercase font-bold tracking-widest truncate">{medal.type || 'Logro'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Historial Récords */}
      <section>
        <div className="flex items-center gap-2 mb-4 px-1">
          <h3 className="text-sm font-extrabold uppercase tracking-widest flex items-center gap-2">
            <Activity size={16} className="text-primary" /> Historial Completo
          </h3>
          <span className="bg-primary/20 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full ml-auto">{records.length}</span>
        </div>
        
        {records.length === 0 ? (
          <p className="text-on-surface-variant text-center py-8 italic uppercase text-sm font-bold bg-surface-container-low rounded-xl">No tienes récords aún.</p>
        ) : (
          <div className="space-y-3">
            {records.map((record: any) => (
              <div key={record.id} className="bg-[#0e0e0e] p-3 rounded-xl border border-white/5 flex justify-between items-center">
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold text-white uppercase tracking-tight text-xs">{record.exercises?.name || 'Ejercicio'}</h4>
                  <div className="flex items-center gap-2">
                    <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded tracking-widest ${record.status === 'moderator_verified' ? 'bg-primary text-black' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                      {record.status === 'moderator_verified' ? 'Verificado' : 'Pendiente'}
                    </span>
                    <span className="text-[9px] text-on-surface-variant font-bold uppercase">{new Date(record.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-white">{record.weight_kg}<span className="text-[10px] text-on-surface-variant ml-0.5">kg</span></p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
