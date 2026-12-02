import { initScene, setSceneMood, toggleMotion } from './scene3d.js';
import { playClickSound, toggleSound } from './sound.js';
import { decisionModule } from './modules/decision.js';
import { moodModule } from './modules/mood.js';
import { breatheModule } from './modules/breathe.js';
import { sparkModule } from './modules/spark.js';
import { questModule } from './modules/quest.js';
import { arenaModule } from './modules/arena.js';

const STORAGE_KEY = 'nova_lab_active_module';
const modules = [decisionModule, moodModule, breatheModule, sparkModule, questModule, arenaModule];

const navEl = document.getElementById('module-nav');
const stageEl = document.getElementById('module-stage');
const soundBtn = document.getElementById('toggle-sound-btn');

function renderNav(activeId) {
  navEl.innerHTML = '';
  modules.forEach((mod) => {
    const btn = document.createElement('button');
    btn.className = `nav-btn ${mod.id === activeId ? 'active' : ''}`;
    btn.textContent = `${mod.icon} ${mod.title}`;
    btn.onclick = () => {
      playClickSound();
      loadModule(mod.id);
    };
    navEl.appendChild(btn);
  });
}

function loadModule(id) {
  const mod = modules.find((m) => m.id === id) || modules[0];
  try {
    localStorage.setItem(STORAGE_KEY, mod.id);
  } catch {
    // نادیده گرفتن خطای احتمالی دسترسی محدود مرورگر
  }
  renderNav(mod.id);
  setSceneMood({ colorHex: mod.color, label: mod.title });
  stageEl.innerHTML = '';
  mod.render(stageEl);
}

// افکت Tilt سه‌بعدی روی کارت اصلی
stageEl.addEventListener('mousemove', (e) => {
  const rect = stageEl.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  stageEl.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
});

stageEl.addEventListener('mouseleave', () => {
  stageEl.style.transform = 'rotateY(0deg) rotateX(0deg)';
});

document.getElementById('toggle-motion-btn').addEventListener('click', () => {
  playClickSound();
  toggleMotion();
});

if (soundBtn) {
  soundBtn.addEventListener('click', () => {
    const enabled = toggleSound();
    soundBtn.textContent = enabled ? '🔊 صدا: روشن' : '🔇 صدا: خاموش';
    soundBtn.setAttribute('aria-pressed', String(enabled));
  });
}

let initialModuleId = modules[0].id;
try {
  const savedId = localStorage.getItem(STORAGE_KEY);
  if (savedId && modules.some((m) => m.id === savedId)) {
    initialModuleId = savedId;
  }
} catch {
  // استفاده از ماژول پیش‌فرض
}

initScene();
loadModule(initialModuleId);
