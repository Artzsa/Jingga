// === JINGGA APP SHELL & SPA ROUTER ===

const routes = {};
let currentScreen = null;
let appEl = null;

export function registerRoute(name, renderFn) {
  routes[name] = renderFn;
}

export function navigate(name, data = {}) {
  if (!appEl) appEl = document.getElementById('app');
  if (!routes[name]) { console.error(`Route "${name}" not found`); return; }

  // Cleanup
  const existing = appEl.querySelector('.screen, .screen-scroll');
  if (existing) {
    existing.style.animation = 'none';
    existing.style.opacity = '0';
    existing.style.transform = 'translateY(-8px)';
  }

  currentScreen = name;
  
  // Small delay for transition feel
  setTimeout(() => {
    appEl.innerHTML = '';
    const screen = routes[name](data);
    if (typeof screen === 'string') {
      appEl.innerHTML = screen;
    } else if (screen instanceof HTMLElement) {
      appEl.appendChild(screen);
    }

    // Update nav
    updateNav(name);

    // Scroll to top
    window.scrollTo(0, 0);
  }, 50);
}

export function getCurrentScreen() {
  return currentScreen;
}

// === BOTTOM NAVIGATION ===
const NAV_SCREENS = ['home', 'dashboard', 'history', 'settings'];
const NAV_CONFIG = {
  home: { icon: '🏠', label: 'Beranda' },
  dashboard: { icon: '📊', label: 'Tren' },
  history: { icon: '📖', label: 'Riwayat' },
  settings: { icon: '⚙️', label: 'Pengaturan' },
};

export function renderNav() {
  const existing = document.querySelector('.bottom-nav');
  if (existing) existing.remove();

  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.id = 'bottom-nav';

  NAV_SCREENS.forEach(screen => {
    const item = document.createElement('div');
    item.className = `nav-item ${currentScreen === screen ? 'active' : ''}`;
    item.id = `nav-${screen}`;
    item.innerHTML = `
      <span class="nav-icon">${NAV_CONFIG[screen].icon}</span>
      <span class="nav-label">${NAV_CONFIG[screen].label}</span>
    `;
    item.addEventListener('click', () => navigate(screen));
    nav.appendChild(item);
  });

  const app = document.getElementById('app');
  if (window.innerWidth >= 768) {
    app.prepend(nav);
  } else {
    document.body.appendChild(nav);
  }
}

function updateNav(name) {
  const showNav = NAV_SCREENS.includes(name);
  const navEl = document.getElementById('bottom-nav');

  if (showNav) {
    if (!navEl) renderNav();
    else {
      navEl.querySelectorAll('.nav-item').forEach(item => {
        const id = item.id.replace('nav-', '');
        item.classList.toggle('active', id === name);
      });
      navEl.style.display = '';
    }
  } else {
    if (navEl) navEl.style.display = 'none';
  }
}
