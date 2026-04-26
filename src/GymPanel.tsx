import { useState, useEffect } from 'react';
import { getPendingRecords, validateRecord } from './lib/gymPanel';
import { CheckCircle, XCircle } from 'lucide-react';

export function GymPanel() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const data = await getPendingRecords();
      setRecords(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  const handleValidate = async (recordId: string, action: 'gym_verified' | 'rejected') => {
    try {
      await validateRecord(recordId, action);
      // Removemos el record de la lista local
      setRecords(records.filter(r => r.id !== recordId));
    } catch (err) {
      alert("Error al actualizar el récord");
    }
  };

  return (
    <main className="h-full overflow-y-auto pt-20 pb-28 px-4 max-w-2xl mx-auto text-white">
      <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-6 text-primary">Panel Validación</h2>
      
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-sm font-extrabold uppercase tracking-widest text-on-surface-variant">Récords Pendientes</h3>
        <span className="bg-primary/20 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">{records.length}</span>
      </div>

      {loading ? (
        <p className="italic font-bold text-center py-10 text-primary uppercase">Cargando...</p>
      ) : records.length === 0 ? (
        <div className="bg-surface-container-low p-6 rounded-xl text-center border border-white/5">
          <p className="italic font-bold text-on-surface-variant uppercase text-sm">No hay récords pendientes</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map((record) => (
            <div key={record.id} className="bg-surface-container-low p-4 rounded-xl border border-white/5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-extrabold uppercase text-lg">{record.users?.email?.split('@')[0] || 'Usuario'}</h3>
                  <p className="text-sm font-bold text-primary uppercase tracking-widest">{record.exercises?.name || 'Ejercicio'}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-white">{record.weight_kg}kg</p>
                  {record.reps && <p className="text-[10px] text-on-surface-variant uppercase font-bold">{record.reps} reps</p>}
                </div>
              </div>
              
              <div className="bg-black/50 rounded-lg aspect-video w-full mb-4 overflow-hidden relative">
                <video src={record.video_url} controls preload="metadata" className="w-full h-full object-contain" />
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => handleValidate(record.id, 'rejected')}
                  className="flex-1 bg-surface-container-highest text-on-surface-variant font-bold uppercase text-xs py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-red-500/20 hover:text-red-500 transition-colors active:scale-95"
                >
                  <XCircle size={16} />
                  Rechazar
                </button>
                <button 
                  onClick={() => handleValidate(record.id, 'gym_verified')}
                  className="flex-1 bg-primary text-black font-black uppercase text-xs py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-[#b5e600] transition-colors active:scale-95 shadow-lg shadow-primary/20"
                >
                  <CheckCircle size={16} />
                  Aprobar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
