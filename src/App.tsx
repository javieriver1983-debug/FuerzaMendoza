import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { HomeFeed } from './HomeFeed';
import { UploadRecord } from './UploadRecord';
import { Rankings } from './Rankings';
import { UserProfile } from './UserProfile';
import { GymPanel } from './GymPanel';
import { GymProfile } from './GymProfile';
import { Trending } from './Trending';
import { TopAppBar } from './TopAppBar';
import { BottomNavBar } from './BottomNavBar';

import { useAuth } from './hooks/useAuth';
import { Auth } from './Auth';

type View = 'feed' | 'upload' | 'rankings' | 'profile' | 'panel' | 'trending' | 'gym-profile';
type TransitionType = 'none' | 'push';

export default function App() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<View>('feed');
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);
  const [transitionType, setTransitionType] = useState<TransitionType>('none');

  if (loading) {
    return (
      <div className="bg-[#0e0e0e] min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const navigateTo = (view: View, transition: TransitionType = 'none', gymId?: string) => {
    if (gymId) setSelectedGymId(gymId);
    setTransitionType(transition);
    setCurrentView(view);
  };

  const variants = {
    none: {
      enter: { opacity: 1, x: 0 },
      center: { opacity: 1, x: 0 },
      exit: { opacity: 1, x: 0 },
    },
    push: {
      enter: { x: '100%', opacity: 1 },
      center: { x: 0, opacity: 1 },
      exit: { x: '-100%', opacity: 0.5 },
    }
  };

  return (
    <div className="bg-[#0e0e0e] text-white w-full h-[100dvh] relative overflow-hidden flex flex-col">
      <TopAppBar currentView={currentView} navigateTo={navigateTo} />

      <div className="relative w-full flex-1 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={currentView}
            variants={variants[transitionType]}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ 
                duration: transitionType === 'none' ? 0.001 : 0.4, 
                ease: [0.32, 0.72, 0, 1] 
            }}
            className="absolute inset-0 w-full h-full"
          >
            {currentView === 'feed' && <HomeFeed />}
            {currentView === 'upload' && <UploadRecord onUploadSubmit={() => navigateTo('feed', 'push')} />}
            {currentView === 'rankings' && <Rankings navigateTo={navigateTo} />}
            {currentView === 'profile' && <UserProfile />}
            {currentView === 'panel' && <GymPanel />}
            {currentView === 'trending' && <Trending />}
            {currentView === 'gym-profile' && selectedGymId && (
              <GymProfile gymId={selectedGymId} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <BottomNavBar currentView={currentView} navigateTo={navigateTo} />
    </div>
  );
}
