
import { useEffect, useRef, useState } from 'react';
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { SimulationScreen } from './components/screens/SimulationScreen';
import { PracticeIntroScreen } from './components/screens/PracticeIntroScreen';
import { PracticeScreen } from './components/screens/PracticeScreen';
import { PracticeDoneScreen } from './components/screens/PracticeDoneScreen';
import { DayClosingScreen } from './components/screens/DayClosingScreen';
import { EndScreen } from './components/screens/EndScreen';
import { ReviewModeScreen } from './components/screens/ReviewModeScreen';
import { useSimulationStore } from './store/useSimulationStore';

function App() {
  const { currentScreen, startPractice } = useSimulationStore();
  // Read before any effect runs: a start link from the lecture QR code (?start=oefenen | werkdag).
  const [startTarget] = useState(() => new URLSearchParams(window.location.search).get('start'));
  const startHandled = useRef(false);

  useEffect(() => {
    if (startHandled.current) return; // StrictMode runs effects twice in development
    startHandled.current = true;
    if (startTarget === null) return;
    if (startTarget === 'oefenen') startPractice();
    window.history.replaceState(null, '', window.location.pathname + window.location.hash);
  }, [startTarget, startPractice]);

  // Every screen starts at the top, not at the scroll position of the previous one.
  // Exception: on arrival through ?start=werkdag the welcome screen has just focused the
  // name field and the browser scrolled it into view; scrolling to the top would undo that.
  // keepFocusScroll is true only until the student leaves the welcome screen, so the focus
  // from the start link is one-shot.
  const keepFocusScroll = useRef(startTarget === 'werkdag');
  useEffect(() => {
    if (currentScreen !== 'welcome') keepFocusScroll.current = false;
    if (keepFocusScroll.current) return;
    window.scrollTo(0, 0);
  }, [currentScreen]);

  return (
    <>
      {currentScreen === 'welcome' && <WelcomeScreen focusName={startTarget === 'werkdag' && keepFocusScroll.current} />}
      {currentScreen === 'practice_intro' && <PracticeIntroScreen />}
      {currentScreen === 'practice' && <PracticeScreen />}
      {currentScreen === 'practice_done' && <PracticeDoneScreen />}
      {currentScreen === 'simulation' && <SimulationScreen />}
      {currentScreen === 'closing' && <DayClosingScreen />}
      {currentScreen === 'end' && <EndScreen />}
      {currentScreen === 'review' && <ReviewModeScreen />}
    </>
  );
}

export default App;
