import { Activity, BarChart2, PlusSquare, User, Flame } from 'lucide-react';

type BottomNavBarProps = {
    currentView: 'feed' | 'upload' | 'rankings' | 'profile' | 'panel' | 'trending';
    navigateTo: (view: 'feed' | 'upload' | 'rankings' | 'profile' | 'panel' | 'trending', transition?: 'none' | 'push') => void;
};

export function BottomNavBar({ currentView, navigateTo }: BottomNavBarProps) {
  return (
    <nav className="absolute bottom-0 w-full z-10 flex justify-around items-center px-2 h-20 pb-2 bg-[#0e0e0e]/90 backdrop-blur-xl rounded-t-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.5)] border-t border-[#CCFF00]/10">
      <button
        onClick={() => navigateTo('feed', 'none')}
        className={`flex flex-col items-center justify-center py-1 px-3 scale-90 active:duration-100 transition-colors ${currentView === 'feed' ? 'text-primary bg-primary/10 rounded-xl' : 'text-gray-500 hover:text-primary'}`}
      >
        <Activity size={24} className="mb-1" />
        <span className="text-[9px] font-bold uppercase tracking-widest font-inter">Feed</span>
      </button>
      
      <button
        onClick={() => navigateTo('trending', 'none')}
        className={`flex flex-col items-center justify-center py-1 px-3 scale-90 active:duration-100 transition-colors ${currentView === 'trending' ? 'text-primary bg-primary/10 rounded-xl' : 'text-gray-500 hover:text-primary'}`}
      >
        <Flame size={24} className="mb-1" />
        <span className="text-[9px] font-bold uppercase tracking-widest font-inter">Trending</span>
      </button>

      <button
        onClick={() => navigateTo('upload', 'none')}
        className={`flex flex-col items-center justify-center py-1 px-3 scale-90 active:duration-100 transition-colors ${currentView === 'upload' ? 'text-primary' : 'text-gray-500 hover:text-primary'}`}
      >
        {currentView === 'feed' ? (
            <>
            <div className="bg-primary-container rounded-xl p-2 -mt-10 shadow-lg shadow-primary-container/40">
                <PlusSquare size={32} className="text-on-primary-container fill-current" />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-widest font-inter mt-1">Subir</span>
            </>
        ) : (
            <div className={`flex flex-col items-center justify-center ${currentView === 'upload' ? 'text-primary bg-primary/10 rounded-xl px-4 py-1' : ''}`}>
                <PlusSquare size={24} className="mb-1" />
                <span className="text-[9px] font-bold uppercase tracking-widest font-inter">Upload</span>
            </div>
        )}
      </button>

      <button
        onClick={() => navigateTo('rankings', 'none')}
        className={`flex flex-col items-center justify-center py-1 px-3 scale-90 active:duration-100 transition-colors ${currentView === 'rankings' ? 'text-primary bg-primary/10 rounded-xl' : 'text-gray-500 hover:text-primary'}`}
      >
        <BarChart2 size={24} className="mb-1" />
        <span className="text-[9px] font-bold uppercase tracking-widest font-inter">Rankings</span>
      </button>

      <button
        onClick={() => navigateTo('profile', 'none')}
        className={`flex flex-col items-center justify-center py-1 px-3 scale-90 active:duration-100 transition-colors ${currentView === 'profile' ? 'text-primary bg-primary/10 rounded-xl' : 'text-gray-500 hover:text-primary'}`}
      >
        <User size={24} className="mb-1" />
        <span className="text-[9px] font-bold uppercase tracking-widest font-inter">Perfil</span>
      </button>
    </nav>
  );
}
