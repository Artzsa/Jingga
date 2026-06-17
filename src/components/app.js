// === JINGGA APP SHELL & SPA ROUTER ===
import { getSettings } from '../data/storage.js';

const routes = {};
let currentScreen = null;
let appEl = null;

export function registerRoute(name, renderFn) {
  routes[name] = renderFn;
}

export function navigate(name, data = {}) {
  if (!appEl) {
    appEl = document.getElementById('app');
  }
  if (!routes[name]) { console.error(`Route "${name}" not found`); return; }

  if (['onboarding', 'lock'].includes(name)) {
    removeDesktopShell();
  } else if (window.innerWidth >= 768) {
    setupDesktopShell();
  }

  currentScreen = name;

  setTimeout(() => {
    appEl.innerHTML = '';
    const screen = routes[name](data);
    if (typeof screen === 'string') {
      appEl.innerHTML = screen;
    } else if (screen instanceof HTMLElement) {
      appEl.appendChild(screen);
    }

    updateTopbarTitle(name);
    updateNav(name);
    window.scrollTo(0, 0);
  }, 30);
}

export function setTopbarTitle(title) {
  const el = document.getElementById('topbar-title');
  if (el) el.textContent = title;
}

export function getCurrentScreen() {
  return currentScreen;
}

// === DESKTOP SHELL ===
const NAV_ITEMS = [
  { id: 'home', icon: '🏠', label: 'Beranda' },
  { id: 'dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'history', icon: '📖', label: 'Riwayat' },
  { id: 'settings', icon: '⚙️', label: 'Pengaturan' },
];

const NAV_LABELS = {
  home: 'Hari ini',
  dashboard: 'Dashboard Emosi',
  history: 'Riwayat Jurnal',
  settings: 'Pengaturan',
  checkin: 'Cek Mood',
  journal: 'Menulis Jurnal',
  reflection: 'Refleksi',
  crisis: 'Bantuan',
  onboarding: 'Selamat Datang',
  lock: 'Masukkan PIN',
};

function setupDesktopShell() {
  const existing = document.querySelector('.desktop-shell');
  if (existing) return;

  const shell = document.createElement('div');
  shell.className = 'desktop-shell';

  const mainArea = document.createElement('div');
  mainArea.className = 'main-area';

  mainArea.appendChild(createTopbar());
  shell.appendChild(createSidebar());
  shell.appendChild(mainArea);

  const body = document.body;
  appEl.remove();
  mainArea.appendChild(appEl);
  body.appendChild(shell);
}

function removeDesktopShell() {
  const shell = document.querySelector('.desktop-shell');
  if (!shell) return;
  const mainArea = shell.querySelector('.main-area');
  const body = document.body;
  appEl.remove();
  body.appendChild(appEl);
  shell.remove();
}

function createSidebar() {
  const settings = getSettings();
  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';

  sidebar.innerHTML = `
    <div class="sidebar-logo">
      <img src="/logo.png" alt="Jingga" class="sidebar-logo-img">
      <span class="sidebar-logo-text">Jingga</span>
    </div>
    <nav class="sidebar-nav">
      <div class="sidebar-section-label">Utama</div>
      ${NAV_ITEMS.slice(0,3).map(item => `
        <button class="sidebar-item ${currentScreen === item.id ? 'active' : ''}" data-nav="${item.id}">
          <span class="sidebar-item-icon">${item.icon}</span>
          ${item.label}
        </button>
      `).join('')}
      <div class="sidebar-section-label" style="margin-top:var(--sp-4)">Laporan</div>
      ${NAV_ITEMS.slice(3).map(item => `
        <button class="sidebar-item ${currentScreen === item.id ? 'active' : ''}" data-nav="${item.id}">
          <span class="sidebar-item-icon">${item.icon}</span>
          ${item.label}
        </button>
      `).join('')}
    </nav>
    <div class="sidebar-user">
      <div class="sidebar-user-avatar">J</div>
      <div>
        <div class="sidebar-user-name">${settings.displayName || 'Jingga User'}</div>
        <div class="sidebar-user-status">🔒 PIN Aktif</div>
      </div>
    </div>
  `;

  sidebar.querySelectorAll('.sidebar-item').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.nav));
  });

  return sidebar;
}

function createTopbar() {
  const topbar = document.createElement('header');
  topbar.className = 'topbar';
  topbar.innerHTML = `
    <h1 class="topbar-title" id="topbar-title">${NAV_LABELS[currentScreen] || 'Jingga'}</h1>
    <div class="topbar-actions" id="topbar-actions"></div>
  `;
  return topbar;
}

function updateTopbarTitle(name) {
  const el = document.getElementById('topbar-title');
  if (el) el.textContent = NAV_LABELS[name] || 'Jingga';
}

// === NAVIGATION ===
export function renderNav() {
  if (window.innerWidth >= 768) {
    updateSidebarNav(currentScreen);
    return;
  }

  const existing = document.querySelector('.bottom-nav');
  if (existing) existing.remove();

  const nav = document.createElement('nav');
  nav.className = 'bottom-nav';
  nav.id = 'bottom-nav';

  NAV_ITEMS.forEach(screen => {
    const item = document.createElement('div');
    item.className = `nav-item ${currentScreen === screen.id ? 'active' : ''}`;
    item.id = `nav-${screen.id}`;
    item.innerHTML = `
      <span class="nav-icon">${screen.icon}</span>
      <span class="nav-label">${screen.label}</span>
    `;
    item.addEventListener('click', () => navigate(screen.id));
    nav.appendChild(item);
  });

  document.body.appendChild(nav);
}

function updateSidebarNav(name) {
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.classList.toggle('active', item.dataset.nav === name);
  });
}

function updateNav(name) {
  const showNav = NAV_ITEMS.some(n => n.id === name);

  if (window.innerWidth >= 768) {
    document.querySelectorAll('.sidebar-item').forEach(item => {
      item.classList.toggle('active', item.dataset.nav === name);
    });
    return;
  }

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
