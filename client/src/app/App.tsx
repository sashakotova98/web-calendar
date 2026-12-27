import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { useCalendarStore } from '@/entities/calendar';
import { useEventStore } from '@/entities/event';
import { useUserStore } from '@/entities/user';
import { CalendarPage } from '@/pages/calendar';
import { WelcomePage } from '@/pages/welcome';
import { auth } from '@/shared/config/firebase';

export function App() {
  const user = useUserStore((state) => state.user);
  const isAuthLoading = useUserStore((state) => state.isAuthLoading);
  const setUser = useUserStore((state) => state.setUser);
  const setAuthLoading = useUserStore((state) => state.setAuthLoading);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          photoURL: firebaseUser.photoURL,
        });
      } else {
        setUser(null);
        useCalendarStore.getState().reset();
        useEventStore.getState().reset();
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setAuthLoading]);

  if (isAuthLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
        Loading...
      </div>
    );
  }

  return user ? <CalendarPage /> : <WelcomePage />;
}

export default App;