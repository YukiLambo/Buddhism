import { AppProvider, useApp } from './store/AppStore';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import Splash from './components/Splash';
import Home from './pages/Home';
import Scriptures from './pages/Scriptures';
import Knowledge from './pages/Knowledge';
import Journal from './pages/Journal';
import Settings from './pages/Settings';

const PAGES = { home: Home, scriptures: Scriptures, knowledge: Knowledge, journal: Journal, settings: Settings };

function Shell() {
  const { nav } = useApp();
  const Page = PAGES[nav.tab] || Home;
  return (
    <>
      <main key={nav.tab} className="relative z-10 mx-auto w-full max-w-xl px-5 pb-[calc(env(safe-area-inset-bottom)+110px)] animate-fadeIn">
        <Page />
      </main>
      <BottomNav />
      <Toast />
      <Splash />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
