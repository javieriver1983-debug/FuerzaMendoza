import { useState, useEffect } from 'react';
import { Bell, Check, ChevronLeft } from 'lucide-react';
import { getNotifications, markAsRead } from './lib/notifications';
import { useAuth } from './hooks/useAuth';
import { supabase } from './lib/supabase';

export function TopAppBar({ currentView, navigateTo }: { currentView?: string, navigateTo?: (view: any, trans?: any) => void }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [avatarUrl, setAvatarUrl] = useState<string>('/javier_ortiz.jpg');
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Fetch real avatar from users table
      supabase
        .from('users')
        .select('avatar_url')
        .eq('id', user.id)
        .single()
        .then(({ data }) => {
          if (data?.avatar_url) setAvatarUrl(data.avatar_url);
        });

      getNotifications()
        .then(data => {
          if (data) setNotifications(data);
        })
        .catch(err => {
          console.warn('Tabla de notificaciones no disponible', err);
        });
    }
  }, [user]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error('Error marcando notificación:', err);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <>
      <header className="absolute top-0 w-full z-50 flex justify-between items-center px-6 h-16 bg-[#0e0e0e]/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-3">
          {currentView === 'gym-profile' && (
            <button 
              onClick={() => navigateTo?.('rankings', 'push')}
              className="p-2 -ml-2 text-primary hover:text-white transition-colors"
            >
              <ChevronLeft size={24} strokeWidth={3} />
            </button>
          )}
          <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/20 bg-surface-container-high flex-shrink-0">
            <img
              className="w-full h-full object-cover"
              alt="Profile"
              src={avatarUrl}
              onError={(e) => { (e.target as HTMLImageElement).src = '/javier_ortiz.jpg'; }}
            />
          </div>
          <h1 className="text-xl font-black italic text-primary tracking-tighter uppercase font-inter leading-none mt-1">FUERZA MENDOZA</h1>
        </div>
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative text-white hover:text-primary transition-colors active:scale-95 duration-150 p-2"
        >
          <Bell size={24} className={unreadCount > 0 ? "text-primary" : ""} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-2 w-2.5 h-2.5 bg-error rounded-full border-2 border-[#0e0e0e]"></span>
          )}
        </button>
      </header>

      {/* Panel Desplegable de Notificaciones */}
      {showNotifications && (
        <div className="absolute top-16 right-0 w-full max-w-sm bg-[#0e0e0e]/95 backdrop-blur-3xl z-40 shadow-2xl border-b border-white/10 max-h-[60vh] flex flex-col rounded-b-2xl">
          <div className="p-4 border-b border-white/10 flex justify-between items-center bg-surface-container-highest/30">
            <h3 className="font-extrabold uppercase tracking-widest text-sm text-white">Notificaciones</h3>
            <button onClick={() => setShowNotifications(false)} className="text-[10px] uppercase font-bold text-on-surface-variant bg-surface-container-low px-3 py-1 rounded-full">
              Cerrar
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
            {notifications.length === 0 ? (
              <p className="text-center text-on-surface-variant text-xs italic font-bold uppercase py-6 bg-surface-container-low/50 rounded-xl">No tienes notificaciones</p>
            ) : (
              notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={`p-3 rounded-xl border ${n.is_read ? 'bg-surface-container-highest/30 border-white/5 opacity-75' : 'bg-primary/10 border-primary/20'} flex justify-between items-start gap-3 transition-colors`}
                >
                  <div className="flex-1">
                    <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${n.is_read ? 'text-on-surface-variant' : 'text-primary'}`}>
                      {n.type || 'Actividad'}
                    </p>
                    <p className="text-xs text-white leading-snug">{n.message || 'Tienes una nueva actualización.'}</p>
                    <p className="text-[9px] text-on-surface-variant font-bold uppercase mt-2">{new Date(n.created_at).toLocaleDateString()}</p>
                  </div>
                  {!n.is_read && (
                    <button 
                      onClick={() => handleMarkAsRead(n.id)}
                      className="text-primary bg-primary/10 hover:bg-primary/20 p-1.5 rounded-full transition-colors shrink-0"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
}
