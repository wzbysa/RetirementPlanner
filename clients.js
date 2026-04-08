/* ============================
   RetireSmart - clients.js
   LocalStorage + Multi-client + Share Link
   ============================ */

const RS_CLIENTS_KEY = 'rs_clients';
const RS_CURRENT_KEY = 'rs_current';

let savedClients = [];
let currentClientId = null;
let autoSaveTimer = null;

// ── Get full form state ───────────────────────────────
function getFormState() {
  const getVal = id => { const el = document.getElementById(id); return el ? el.value : ''; };
  const goalType = document.querySelector('input[name="goalType"]:checked');
  return {
    agentName:       getVal('agentName'),
    agentCode:       getVal('agentCode'),
    clientName:      getVal('clientName'),
    reportDate:      getVal('reportDate'),
    currentAge:      getVal('currentAge'),
    retireAge:       getVal('retireAge'),
    lifeExpect:      getVal('lifeExpect'),
    monthlyIncome:   getVal('monthlyIncome'),
    currentSavings:  getVal('currentSavings'),
    monthlySavings:  getVal('monthlySavings'),
    ssoMonthly:      getVal('ssoMonthly'),
    pvdBalance:      getVal('pvdBalance'),
    pvdMonthly:      getVal('pvdMonthly'),
    otherPension:    getVal('otherPension'),
    monthlyDebt:     getVal('monthlyDebt'),
    goalType:        goalType ? goalType.value : 'percent',
    incomePercent:   getVal('incomePercent'),
    retireMonthly:   getVal('retireMonthly'),
    returnRate:      getVal('returnRate'),
    inflationRate:   getVal('inflationRate'),
    postRetireReturn:getVal('postRetireReturn'),
    policies: (typeof policies !== 'undefined') ? JSON.parse(JSON.stringify(policies)) : [],
  };
}

// ── Apply form state ──────────────────────────────────
function applyFormState(state) {
  const setVal = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined && val !== null) el.value = val; };

  setVal('agentName',          state.agentName);
  setVal('agentCode',          state.agentCode);
  setVal('clientName',         state.clientName);
  setVal('reportDate',         state.reportDate);
  setVal('currentAge',         state.currentAge);
  setVal('currentAgeNum',      state.currentAge);
  setVal('retireAge',          state.retireAge);
  setVal('retireAgeNum',       state.retireAge);
  setVal('lifeExpect',         state.lifeExpect);
  setVal('lifeExpectNum',      state.lifeExpect);
  setVal('monthlyIncome',      state.monthlyIncome);
  setVal('currentSavings',     state.currentSavings);
  setVal('monthlySavings',     state.monthlySavings);
  setVal('ssoMonthly',         state.ssoMonthly);
  setVal('pvdBalance',         state.pvdBalance);
  setVal('pvdMonthly',         state.pvdMonthly);
  setVal('otherPension',       state.otherPension);
  setVal('monthlyDebt',        state.monthlyDebt);
  setVal('incomePercent',      state.incomePercent);
  setVal('incomePercentNum',   state.incomePercent);
  setVal('retireMonthly',      state.retireMonthly);
  setVal('returnRate',         state.returnRate);
  setVal('returnRateNum',      state.returnRate);
  setVal('inflationRate',      state.inflationRate);
  setVal('inflationRateNum',   state.inflationRate);
  setVal('postRetireReturn',   state.postRetireReturn);
  setVal('postRetireReturnNum',state.postRetireReturn);

  // Goal type radio
  if (state.goalType) {
    const radio = document.querySelector(`input[name="goalType"][value="${state.goalType}"]`);
    if (radio) { radio.checked = true; if (typeof toggleGoalType === 'function') toggleGoalType(); }
  }

  // Restore policies
  if (state.policies && typeof policies !== 'undefined') {
    policies = state.policies;
    if (typeof renderPolicies  === 'function') renderPolicies();
    if (typeof analyzePolicies === 'function') analyzePolicies();
  }

  // Sync slider colors
  document.querySelectorAll('input[type="range"]').forEach(sl => {
    if (typeof updateSliderColor === 'function') updateSliderColor(sl);
  });
}

// ── Auto-save to rs_current (debounced) ──────────────
function triggerAutoSave() {
  clearTimeout(autoSaveTimer);
  autoSaveTimer = setTimeout(() => {
    try { localStorage.setItem(RS_CURRENT_KEY, JSON.stringify(getFormState())); } catch(e) {}
  }, 500);
}

// ── Load saved clients from localStorage ─────────────
function loadSavedClients() {
  try { savedClients = JSON.parse(localStorage.getItem(RS_CLIENTS_KEY) || '[]'); }
  catch(e) { savedClients = []; }
}

function persistClients() {
  try { localStorage.setItem(RS_CLIENTS_KEY, JSON.stringify(savedClients)); } catch(e) {}
}

// ── Save current form as named client ────────────────
function saveCurrentClient() {
  const state = getFormState();
  const clientLabel = (state.clientName || 'ลูกค้า') +
    (state.agentName ? ` (${state.agentName})` : '');
  loadSavedClients();

  if (currentClientId) {
    const idx = savedClients.findIndex(c => c.id === currentClientId);
    if (idx !== -1) {
      savedClients[idx] = { ...savedClients[idx], state, label: clientLabel, updatedAt: Date.now() };
      persistClients();
      renderClientList();
      showToast('💾 อัปเดตแล้ว: ' + clientLabel);
      return;
    }
  }

  const newId = 'c_' + Date.now();
  savedClients.unshift({ id: newId, label: clientLabel, state, createdAt: Date.now(), updatedAt: Date.now() });
  currentClientId = newId;
  persistClients();
  renderClientList();
  updateClientBar();
  showToast('💾 บันทึกแล้ว: ' + clientLabel);
}

// ── Load client by ID ─────────────────────────────────
function loadClient(id) {
  loadSavedClients();
  const client = savedClients.find(c => c.id === id);
  if (!client) return;
  currentClientId = id;
  applyFormState(client.state);
  if (typeof calculate === 'function') calculate();
  updateClientBar();
  closeClientList();
  showToast('📂 โหลดแล้ว: ' + client.label);
}

// ── Delete client by ID ───────────────────────────────
function deleteClient(id) {
  loadSavedClients();
  const client = savedClients.find(c => c.id === id);
  if (!client) return;
  if (!confirm(`ต้องการลบข้อมูล "${client.label}" ใช่หรือไม่?`)) return;
  savedClients = savedClients.filter(c => c.id !== id);
  if (currentClientId === id) currentClientId = null;
  persistClients();
  renderClientList();
  updateClientBar();
}

// ── New client ────────────────────────────────────────
function newClient() {
  if (!confirm('เริ่มต้นลูกค้าใหม่? ข้อมูลปัจจุบันจะถูกล้าง\n(กรุณาบันทึกก่อนหากต้องการเก็บไว้)')) return;
  currentClientId = null;
  // Clear text / number inputs
  ['agentName','agentCode','clientName','monthlyIncome','currentSavings',
   'monthlySavings','ssoMonthly','pvdBalance','pvdMonthly','otherPension','monthlyDebt'
  ].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  // Reset paired slider+num fields to defaults
  [['currentAge','currentAgeNum',35],['retireAge','retireAgeNum',60],
   ['lifeExpect','lifeExpectNum',85],['returnRate','returnRateNum',5],
   ['inflationRate','inflationRateNum',3],['postRetireReturn','postRetireReturnNum',3],
   ['incomePercent','incomePercentNum',70]
  ].forEach(([sid,nid,def]) => {
    [sid,nid].forEach(id => { const el = document.getElementById(id); if (el) el.value = def; });
  });
  // Reset date
  const rd = document.getElementById('reportDate');
  if (rd) rd.value = new Date().toISOString().split('T')[0];
  // Reset radio to percent
  const pct = document.querySelector('input[name="goalType"][value="percent"]');
  if (pct) { pct.checked = true; if (typeof toggleGoalType === 'function') toggleGoalType(); }
  // Reset policies
  if (typeof resetPolicies === 'function') resetPolicies();
  // Sync sliders
  document.querySelectorAll('input[type="range"]').forEach(sl => {
    if (typeof updateSliderColor === 'function') updateSliderColor(sl);
  });
  if (typeof calculate === 'function') calculate();
  updateClientBar();
  closeClientList();
  showToast('📄 เริ่มต้นใหม่แล้ว');
}

// ── Share Link ────────────────────────────────────────
function generateShareLink() {
  try {
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(getFormState()))));
    const url = location.origin + location.pathname + '#s=' + encoded;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => showToast('🔗 คัดลอกลิงก์แล้ว!')).catch(() => fallbackCopy(url));
    } else { fallbackCopy(url); }
  } catch(e) { alert('ไม่สามารถสร้างลิงก์ได้: ' + e.message); }
}

function fallbackCopy(url) { prompt('คัดลอกลิงก์แชร์นี้:', url); }

function loadFromShareLink() {
  try {
    const hash = location.hash;
    if (!hash.startsWith('#s=')) return false;
    const state = JSON.parse(decodeURIComponent(escape(atob(hash.slice(3)))));
    applyFormState(state);
    if (typeof calculate === 'function') calculate();
    history.replaceState(null, '', location.pathname);
    showToast('🔗 โหลดจากลิงก์แชร์แล้ว!');
    return true;
  } catch(e) { return false; }
}

// ── Client dropdown UI ────────────────────────────────
function renderClientList() {
  loadSavedClients();
  const list = document.getElementById('clientDropdownList');
  if (!list) return;
  if (savedClients.length === 0) {
    list.innerHTML = '<div class="client-empty-msg">ยังไม่มีข้อมูลที่บันทึกไว้</div>';
    return;
  }
  list.innerHTML = savedClients.map(c => {
    const date = new Date(c.updatedAt || c.createdAt).toLocaleDateString('th-TH', { day:'2-digit', month:'short', year:'2-digit' });
    const isActive = c.id === currentClientId ? ' cli-active' : '';
    return `
      <div class="client-list-item${isActive}" onclick="loadClient('${c.id}')">
        <div class="cli-label">${escHtml(c.label)}</div>
        <div class="cli-date">${date}</div>
        <button class="cli-delete" onclick="event.stopPropagation();deleteClient('${c.id}')">✕</button>
      </div>`;
  }).join('');
}

function toggleClientList() {
  const dd = document.getElementById('clientDropdown');
  if (!dd) return;
  if (dd.classList.contains('open')) { closeClientList(); }
  else { renderClientList(); dd.classList.add('open'); }
}

function closeClientList() {
  const dd = document.getElementById('clientDropdown');
  if (dd) dd.classList.remove('open');
}

function updateClientBar() {
  const nameEl = document.getElementById('currentClientName');
  if (!nameEl) return;
  if (currentClientId) {
    loadSavedClients();
    const c = savedClients.find(x => x.id === currentClientId);
    nameEl.textContent = c ? c.label : 'ลูกค้าปัจจุบัน';
  } else {
    nameEl.textContent = 'ยังไม่ได้บันทึก';
  }
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── Toast notification ────────────────────────────────
function showToast(msg) {
  const existing = document.getElementById('rsToast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.id = 'rsToast';
  t.className = 'rs-toast';
  t.textContent = msg;
  document.body.appendChild(t);
  requestAnimationFrame(() => { requestAnimationFrame(() => t.classList.add('show')); });
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2500);
}

// ── Init ──────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // 1. Try share link first
  if (location.hash.startsWith('#s=')) {
    loadFromShareLink();
  } else {
    // 2. Restore last auto-saved session
    try {
      const saved = localStorage.getItem(RS_CURRENT_KEY);
      if (saved) {
        const state = JSON.parse(saved);
        if (state) applyFormState(state);
      }
    } catch(e) {}
  }
  updateClientBar();

  // Close dropdown on outside click
  document.addEventListener('click', e => {
    const dd = document.getElementById('clientDropdown');
    if (dd && !dd.contains(e.target)) closeClientList();
  });
});
