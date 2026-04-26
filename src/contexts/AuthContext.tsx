import { createContext, useContext, ReactNode, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';

type AuthContextType = ReturnType<typeof useAuth>;

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  
  // 3. Mostrar console.log del usuario actual
  useEffect(() => {
    if (!auth.loading) {
      console.log('Usuario actual en estado global:', auth.user);
    }
  }, [auth.user, auth.loading]);

  return (
    <AuthContext.Provider value={auth}>
      {children}
    </AuthContext.Provider>
  );
}

export function useGlobalAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useGlobalAuth must be used within an AuthProvider');
  }
  return context;
}
