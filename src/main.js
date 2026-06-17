// === JINGGA MAIN — Entry Point ===
import './styles/base.css';
import './styles/components.css';
import { registerRoute, navigate } from './components/app.js';
import { renderOnboarding } from './components/onboarding.js';
import { renderLockScreen } from './components/lock-screen.js';
import { renderHome } from './components/home.js';
import { renderCheckin } from './components/checkin.js';
import { renderJournal } from './components/journal.js';
import { renderReflection } from './components/reflection.js';
import { renderDashboard } from './components/dashboard.js';
import { renderHistory } from './components/history.js';
import { renderCrisis } from './components/crisis.js';
import { renderSettings } from './components/settings.js';
import { isOnboarded, hasPIN } from './data/storage.js';

// Register all routes
registerRoute('onboarding', renderOnboarding);
registerRoute('lock', renderLockScreen);
registerRoute('home', renderHome);
registerRoute('checkin', renderCheckin);
registerRoute('journal', renderJournal);
registerRoute('reflection', renderReflection);
registerRoute('dashboard', renderDashboard);
registerRoute('history', renderHistory);
registerRoute('crisis', renderCrisis);
registerRoute('settings', renderSettings);

// Boot the app
function boot() {
  if (!isOnboarded()) {
    navigate('onboarding');
  } else if (hasPIN()) {
    navigate('lock');
  } else {
    navigate('home');
  }
}

boot();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js');
}
