import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, X } from 'lucide-react';
import './index.css';
import App from './App';
import PresentationDeck from './pages/PresentationDeck';

function isDeckPath(): boolean {
  return window.location.pathname.toLowerCase().startsWith('/presentasi');
}

function RootRouter() {
  const [view, setView] = useState<'app' | 'deck'>(() =>
    isDeckPath() ? 'deck' : 'app'
  );
  const [deckSlide, setDeckSlide] = useState<number>(1);
  const [returnSlide, setReturnSlide] = useState<number | null>(null);

  useEffect(() => {
    const onPopState = () => {
      setView(isDeckPath() ? 'deck' : 'app');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function openPresentation(slideNum = 1) {
    setDeckSlide(slideNum);
    setReturnSlide(null);
    setView('deck');
    if (!isDeckPath()) {
      window.history.pushState({}, '', '/presentasi');
    }
  }

  function launchLiveDemo(fromSlide: number) {
    setReturnSlide(fromSlide);
    setView('app');
    if (isDeckPath()) {
      window.history.pushState({}, '', '/');
    }
  }

  if (view === 'deck') {
    return (
      <PresentationDeck
        initialSlide={deckSlide}
        onLaunchLiveDemo={launchLiveDemo}
      />
    );
  }

  return (
    <>
      <App onOpenPresentation={() => openPresentation(1)} />
      {returnSlide !== null && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-1 rounded-full bg-[#262A30] p-1 pl-3.5 text-xs font-bold text-white shadow-xl ring-2 ring-[#E11D48]/70">
          <button
            type="button"
            onClick={() => openPresentation(returnSlide)}
            className="inline-flex items-center gap-1.5 pr-2 py-1 transition hover:text-rose-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Slide {returnSlide}
          </button>
          <button
            type="button"
            onClick={() => setReturnSlide(null)}
            className="rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            title="Tutup tombol kembali"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootRouter />
  </StrictMode>
);
