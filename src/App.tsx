
import { useEffect } from 'react';
import { WelcomeScreen } from './components/screens/WelcomeScreen';
import { SimulationScreen } from './components/screens/SimulationScreen';
import { PracticeIntroScreen } from './components/screens/PracticeIntroScreen';
import { DayClosingScreen } from './components/screens/DayClosingScreen';
import { EndScreen } from './components/screens/EndScreen';
import { ReviewModeScreen } from './components/screens/ReviewModeScreen';
import { useSimulationStore } from './store/useSimulationStore';

function App() {
  const { currentScreen } = useSimulationStore();

  // Every screen starts at the top, not at the scroll position of the previous one.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentScreen]);

  return (
    <>
      {currentScreen === 'welcome' && <WelcomeScreen />}
      {currentScreen === 'practice_intro' && <PracticeIntroScreen />}
      {currentScreen === 'simulation' && <SimulationScreen />}
      {currentScreen === 'closing' && <DayClosingScreen />}
      {currentScreen === 'end' && <EndScreen />}
      {currentScreen === 'review' && <ReviewModeScreen />}
    </>
  );
}

export default App;
