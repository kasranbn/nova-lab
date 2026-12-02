import { initScene, setSceneMood, toggleMotion } from './scene3d.js';
import { playClickSound, toggleSound } from './sound.js';
import { decisionModule } from './modules/decision.js';
import { moodModule } from './modules/mood.js';
import { breatheModule } from './modules/breathe.js';
import { sparkModule } from './modules/spark.js';
import { questModule } from './modules/quest.js';
import { wheelModule } from './modules/wheel.js';

const STORAGE_KEY = 'nova_lab_active_module';
const modules = [decisionModule, moodModule, breatheModule, sparkModule, questModule, wheelModule];

const freshItems = [
  { badge: 'جدید', title: 'چرخ گردونه انتخاب', text: 'گزینه‌های خودت رو بزن و برنده رو انتخاب کن.', targetId: 'wheel' },
  { badge: 'پیشنهاد', title: 'جرقه ایده و چالش', text: 'یک تلنگر سریع و خلاقانه برای همین لحظه.', targetId: 'spark' },
  { badge: 'آرامش', title: 'اتاقک مکث و ریتم', text: 'یک چرخه نفس عمیق ۴ ثانیه‌ای با گوی نوری.', targetId: 'breathe' },
  { badge: 'ماموریت', title: 'کد مأموریت لحظه', text: 'یک مأموریت کوتاه و فانتزی با کد اختصاصی.', targetId: 'quest' }
];

const customColors = [0x7c5cff, 0x00e5ff, 0xf59e0b, 0xec4899, 0x22c55e];
let colorIdx = 0;

const navEl = document.getElementById('module-nav');
const stageEl = document.getElementById('module-stage');
const drawerEl = document.getElementById('quick-drawer');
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
    // نادیده گرفتن محدودیت مرورگر
  }
  renderNav(mod.id);
  setSceneMood({ colorHex: mod.color, label: mod.title });
  stageEl.innerHTML = '';
  mod.render(stageEl);
}

function openGalleryDrawer() {
  if (!drawerEl.hidden) {
    drawerEl.hidden = true;
    drawerEl.innerHTML = '';
    return;
  }

  drawerEl.hidden = false;
  drawerEl.innerHTML = `
    <div class="drawer-header">
      <strong>موارد جدید و ابزارهای آزمایشگاه</strong>
      <button type="button" class="ghost-btn" id="close-drawer-btn">بستن</button>
    </div>
    <div class="gallery-grid">
      ${freshItems
        .map(
          (item) => `
        <button type="button" class="gallery-card" data-jump="${item.targetId}">
          <span class="gallery-tag">${item.badge}</span>
          <strong>${item.title}</strong>
          <small>${item.text}</small>
        </button>
      `
        )
        .join('')}
    </div>
  `;

  drawerEl.querySelector('#close-drawer-btn').onclick = () => {
    playClickSound();
    drawerEl.hidden = true;
  };

  drawerEl.querySelectorAll('[data-jump]').forEach((card) => {
    card.onclick = () => {
      playClickSound();
      loadModule(card.dataset.jump);
      drawerEl.hidden = true;
    };
  });
}

document.getElementById('top-toolbar').addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  playClickSound();

  const action = btn.dataset.action;
  if (action === 'new-random') {
    const randomMod = modules[Math.floor(Math.random() * modules.length)];
    loadModule(randomMod.id);
  } else if (action === 'gallery') {
    openGalleryDrawer();
  } else if (action === 'customize') {
    colorIdx = (colorIdx + 1) % customColors.length;
    setSceneMood({ colorHex: customColors[colorIdx], label: 'رنگ سفارشی' });
  } else if (action === 'share') {
    try {
      await navigator.clipboard.writeText(window.location.href);
      btn.textContent = '✓ کپی شد';
      setTimeout(() => {
        btn.textContent = '↗ اشتراک‌گذاری';
      }, 1800);
    } catch {
      // نادیده گرفتن خطا
    }
  }
});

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
