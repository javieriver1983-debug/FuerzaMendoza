import React, { useEffect, useState } from 'react';
import { Flame, Heart, MessageCircle, Send, UserCheck, UserPlus } from 'lucide-react';
import { getRecords, toggleLike, addComment, getMyFollows, toggleFollowUser } from './lib/api';
import { useAuth } from './hooks/useAuth';

export function HomeFeed() {
  const [feedType, setFeedType] = useState<'global' | 'following'>('global');
  const [records, setRecords] = useState<any[]>([]);
  const [followedUsers, setFollowedUsers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const { user } = useAuth();

  const loadRecords = () => {
    setIsLoading(true);
    setFeedError(null);
    getRecords(feedType)
      .then(data => {
        setRecords(data || []);
      })
      .catch(err => {
        console.error('Feed error:', err);
        setFeedError('No se pudieron cargar los récords. Intenta recargar.');
        setRecords([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    if (user) {
      getMyFollows().then(setFollowedUsers).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    loadRecords();
  }, [feedType]);

  const handleToggleLike = async (record: any) => {
    if (!user) return alert('Debes iniciar sesión para dar me gusta');
    const isLiked = record.likes?.some((l: any) => l.user_id === user.id);
    
    // UI Optimista
    setRecords(records.map(r => {
      if (r.id === record.id) {
        return {
          ...r,
          likes: isLiked 
            ? r.likes.filter((l: any) => l.user_id !== user.id)
            : [...(r.likes || []), { user_id: user.id }]
        };
      }
      return r;
    }));

    try {
      await toggleLike(record.id, isLiked);
    } catch (err) {
      loadRecords(); // Revertir en caso de error
    }
  };

  const handleToggleFollow = async (targetUserId: string) => {
    if (!user) return alert('Debes iniciar sesión para seguir usuarios');
    const isFollowing = followedUsers.includes(targetUserId);
    
    // UI Optimista
    if (isFollowing) {
      setFollowedUsers(followedUsers.filter(id => id !== targetUserId));
    } else {
      setFollowedUsers([...followedUsers, targetUserId]);
    }

    try {
      await toggleFollowUser(targetUserId, isFollowing);
    } catch (err) {
      // Revertir en caso de error
      getMyFollows().then(setFollowedUsers);
    }
  };

  return (
    <main className="relative h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar pt-0 pb-20">
      
      {/* Selector de Feed (Global / Siguiendo) */}
      <div className="absolute top-20 left-0 right-0 z-20 flex justify-center pointer-events-none">
        <div className="flex bg-[#0e0e0e]/80 backdrop-blur-xl rounded-full p-1 border border-white/10 pointer-events-auto shadow-2xl">
          <button 
            onClick={() => setFeedType('global')}
            className={`px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${feedType === 'global' ? 'bg-primary text-black scale-105' : 'text-white/70 hover:text-white'}`}
          >
            Global
          </button>
          <button 
            onClick={() => setFeedType('following')}
            className={`px-5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${feedType === 'following' ? 'bg-primary text-black scale-105' : 'text-white/70 hover:text-white'}`}
          >
            Siguiendo
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-full">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary animate-pulse">Cargando records...</p>
          </div>
        </div>
      ) : feedError ? (
        <div className="flex flex-col justify-center items-center h-full px-8 text-center">
          <p className="font-bold italic uppercase mb-3 text-error text-sm">{feedError}</p>
          <button onClick={loadRecords} className="bg-primary text-black font-black uppercase text-[10px] tracking-widest px-5 py-2.5 rounded-full">
            Reintentar
          </button>
        </div>
      ) : records.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-full text-white pt-20 px-8 text-center bg-surface-container-low/30 m-4 rounded-3xl border border-white/5">
          <p className="font-bold italic uppercase mb-2 text-primary">No hay records para mostrar</p>
          {feedType === 'following' && (
            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">
              Comienza a seguir a otros atletas en el feed global.
            </p>
          )}
        </div>
      ) : (
        records.map((record) => (
          <RecordCard 
            key={record.id} 
            record={record} 
            user={user} 
            isFollowing={followedUsers.includes(record.user_id)}
            onToggleFollow={() => handleToggleFollow(record.user_id)}
            onToggleLike={() => handleToggleLike(record)} 
          />
        ))
      )}
    </main>
  );
}

function RecordCard({ record, user, isFollowing, onToggleFollow, onToggleLike }: any) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [comments, setComments] = useState(record.comments || []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLiked = record.likes?.some((l: any) => l.user_id === user?.id);
  const likesCount = record.likes?.length || 0;
  const isMyOwnRecord = user?.id === record.user_id;

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;
    
    setIsSubmitting(true);
    try {
      const newComment = await addComment(record.id, commentText);
      setComments([...comments, newComment]);
      setCommentText('');
    } catch (err) {
      alert('Error enviando comentario');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative h-full min-h-[600px] w-full snap-start overflow-hidden mx-auto max-w-lg">
      {/* Fondo de Video */}
      <div className="absolute inset-0 z-0 bg-[#1e1e1e]">
        {record.video_url ? (
          <video 
            key={record.video_url}
            src={record.video_url} 
            autoPlay 
            loop 
            muted 
            playsInline 
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLVideoElement).style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-surface-container-high to-surface-container-low" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0e0e0e] via-[#0e0e0e]/20 to-transparent"></div>
      </div>
      
      {/* Información Inferior */}
      <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 pb-6 pointer-events-none">
        <div className="flex flex-col gap-2 pointer-events-auto w-[85%]">
          <div className="flex items-center gap-2">
            <span className="bg-primary-container text-on-primary-container text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1 shadow-lg border border-primary/20">
              <Flame size={10} className="fill-current" />
              Verificado
            </span>
          </div>
          
          <div className="mt-2 pr-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-primary/30 shadow-lg shrink-0">
              <img 
                src={record.users?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${record.users?.email}&backgroundColor=0e0e0e`} 
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white drop-shadow-md leading-none">
                {record.users?.full_name || record.users?.username || record.users?.email?.split('@')[0]}
              </h2>
              {record.users?.gyms?.name && (
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary drop-shadow-sm">
                  {record.users.gyms.name}
                </p>
              )}
              
              {/* Botón Seguir (oculto si es mi propio récord) */}
              {!isMyOwnRecord && (
                <button 
                  onClick={onToggleFollow}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest transition-colors border mt-1 w-fit ${isFollowing ? 'bg-surface-container-highest/60 text-white border-white/10' : 'bg-primary/20 text-primary border-primary/30 hover:bg-primary hover:text-black'}`}
                >
                  {isFollowing ? <UserCheck size={10} /> : <UserPlus size={10} />}
                  {isFollowing ? 'Siguiendo' : 'Seguir'}
                </button>
              )}
            </div>
          </div>
          
          <div className="flex gap-3 mt-4">
            <div className="bg-surface-container-highest/60 backdrop-blur-md rounded-xl p-2.5 border border-white/5 flex flex-col items-center min-w-[70px]">
              <span className="text-[9px] uppercase font-bold text-on-surface-variant tracking-widest">Ejercicio</span>
              <span className="text-white font-black text-sm">{record.exercises?.name}</span>
            </div>
            <div className="bg-surface-container-highest/60 backdrop-blur-md rounded-xl p-2.5 border border-white/5 flex flex-col items-center min-w-[70px]">
              <span className="text-[9px] uppercase font-bold text-on-surface-variant tracking-widest">Peso</span>
              <span className="text-primary font-black text-lg leading-tight">{record.weight_kg}kg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interacciones (Likes / Comentarios) */}
      <div className="absolute right-4 bottom-10 z-20 flex flex-col gap-5 items-center">
        <div className="flex flex-col items-center gap-1">
          <button 
            onClick={onToggleLike}
            className="w-10 h-10 rounded-full bg-surface-container-highest/40 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-transform shadow-xl border border-white/10"
          >
            <Heart size={20} className={isLiked ? "fill-primary text-primary" : ""} />
          </button>
          <span className="text-[10px] font-bold text-white drop-shadow-md">{likesCount}</span>
        </div>
        
        <div className="flex flex-col items-center gap-1">
          <button 
            onClick={() => setShowComments(!showComments)}
            className="w-10 h-10 rounded-full bg-surface-container-highest/40 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-transform shadow-xl border border-white/10"
          >
            <MessageCircle size={20} className={showComments ? "text-primary" : ""} />
          </button>
          <span className="text-[10px] font-bold text-white drop-shadow-md">{comments.length}</span>
        </div>
      </div>

      {/* Panel de Comentarios Expandible */}
      {showComments && (
        <div className="absolute inset-x-0 bottom-0 top-1/2 bg-[#0e0e0e]/95 backdrop-blur-3xl z-30 rounded-t-3xl shadow-[0_-20px_50px_rgba(0,0,0,0.5)] flex flex-col border-t border-white/10 overflow-hidden transition-all">
          <div className="p-4 border-b border-white/10 flex justify-between items-center shrink-0 bg-surface-container-low/50">
            <h3 className="font-extrabold uppercase tracking-widest text-sm text-white">Comentarios</h3>
            <button onClick={() => setShowComments(false)} className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest bg-surface-container-highest px-3 py-1 rounded-full active:scale-95">
              Cerrar
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
            {comments.length === 0 ? (
              <p className="text-center text-on-surface-variant text-xs italic font-bold uppercase mt-10">Sé el primero en comentar</p>
            ) : (
              comments.map((c: any) => (
                <div key={c.id} className="bg-surface-container-highest/50 p-3 rounded-xl border border-white/5">
                  <p className="text-[10px] text-primary font-bold uppercase tracking-widest mb-1">
                    {c.users?.full_name || c.users?.username || c.users?.email?.split('@')[0]}
                  </p>
                  <p className="text-sm text-white">{c.content}</p>
                </div>
              ))
            )}
          </div>
          
          <form onSubmit={handleCommentSubmit} className="p-4 border-t border-white/10 flex gap-3 shrink-0 bg-surface-container-low/50">
            <input 
              type="text" 
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder="Añade un comentario..."
              className="flex-1 bg-surface-container-highest rounded-full px-5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary placeholder-on-surface-variant"
            />
            <button 
              type="submit" 
              disabled={isSubmitting || !commentText.trim()}
              className="w-10 h-10 shrink-0 rounded-full bg-primary flex items-center justify-center text-black disabled:opacity-50 active:scale-95 transition-transform"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
