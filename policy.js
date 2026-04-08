/* ============================
   RetireSmart - policy.js
   Policy Review Feature
   ============================ */

// ── State ─────────────────────────────────────────────
let policies = [];
let editingPolicyId = null;

// ── Policy Type Metadata ──────────────────────────────
const POLICY_META = {
  'whole-life': { label: 'ประกันชีวิตตลอดชีพ',       icon: '🛡️', color: '#1a56db', hasCash: true,  hasPension: false, hasLifeCover: true  },
  'endowment':  { label: 'ประกันสะสมทรัพย์',          icon: '💎', color: '#0e9f6e', hasCash: true,  hasPension: false, hasLifeCover: true  },
  'annuity':    { label: 'ประกันบำนาญ',               icon: '🏦', color: '#7e3af2', hasCash: true,  hasPension: true,  hasLifeCover: false },
  'health':     { label: 'ประกันสุขภาพ',              icon: '🏥', color: '#0694a2', hasCash: false, hasPension: false, hasLifeCover: false },
  'ulip':       { label: 'ประกันชีวิตควบการลงทุน',    icon: '📈', color: '#f59e0b', hasCash: true,  hasPension: true,  hasLifeCover: true  },
  'ci':         { label: 'ประกันโรคร้ายแรง (CI)',     icon: '💊', color: '#f05252', hasCash: false, hasPension: false, hasLifeCover: false },
  'accident':   { label: 'ประกันอุบัติเหตุ',          icon: '🚑', color: '#64748b', hasCash: false, hasPension: false, hasLifeCover: false },
};

const STATUS_META = {
  'active':  { label: 'มีผลบังคับ',      icon: '✅', cls: 'status-active' },
  'lapsed':  { label: 'ขาดอายุ',         icon: '⚠️', cls: 'status-lapsed' },
  'paid-up': { label: 'Paid-up',         icon: '💤', cls: 'status-paidup' },
};

// ── Utility: Short Baht Format ────────────────────────
function fmtB(n) {
  if (!n || n === 0) return '฿0';
  if (n >= 1_000_000_000) return '฿' + (n / 1_000_000_000).toFixed(1) + 'B';
  if (n >= 1_000_000)     return '฿' + (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)         return '฿' + (n / 1_000).toFixed(0) + 'K';
  return '฿' + n.toLocaleString('th-TH');
}

// ── Generate Unique ID ────────────────────────────────
function genId() {
  return 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

// ── Toggle Add/Edit Form ──────────────────────────────
function toggleAddPolicyForm() {
  const form = document.getElementById('addPolicyForm');
  const isVisible = form.style.display !== 'none';
  if (isVisible) {
    cancelAddPolicy();
  } else {
    editingPolicyId = null;
    clearPolicyForm();
    document.getElementById('policyFormTitle').textContent = '📝 เพิ่มกรมธรรม์ใหม่';
    form.style.display = 'block';
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function cancelAddPolicy() {
  document.getElementById('addPolicyForm').style.display = 'none';
  editingPolicyId = null;
  clearPolicyForm();
}

function clearPolicyForm() {
  ['pName', 'pCompany', 'pPremium', 'pSumInsured', 'pCashValue',
   'pPension', 'pPensionAge', 'pMaturityYear'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('pType').value   = '';
  document.getElementById('pStatus').value = 'active';
  onPolicyTypeChange();
}

// ── Show/hide fields based on policy type ─────────────
function onPolicyTypeChange() {
  const type = document.getElementById('pType').value;
  const meta = POLICY_META[type] || { hasCash: false, hasPension: false };

  document.getElementById('pCashValueGroup').style.display  = meta.hasCash    ? 'block' : 'none';
  document.getElementById('pPensionGroup').style.display    = meta.hasPension  ? 'block' : 'none';
  document.getElementById('pPensionAgeGroup').style.display = meta.hasPension  ? 'block' : 'none';
}

// ── Save (Create / Update) ────────────────────────────
function savePolicy() {
  const type = document.getElementById('pType').value;
  const name = document.getElementById('pName').value.trim();

  if (!type) { alert('กรุณาเลือกประเภทกรมธรรม์'); return; }
  if (!name) { alert('กรุณาระบุชื่อแบบประกัน');   return; }

  const meta = POLICY_META[type] || {};
  const policy = {
    id:          editingPolicyId || genId(),
    type,
    name,
    company:     document.getElementById('pCompany').value.trim(),
    premium:     parseFloat(document.getElementById('pPremium').value)     || 0,
    sumInsured:  parseFloat(document.getElementById('pSumInsured').value)  || 0,
    cashValue:   meta.hasCash    ? (parseFloat(document.getElementById('pCashValue').value)  || 0) : 0,
    pension:     meta.hasPension ? (parseFloat(document.getElementById('pPension').value)    || 0) : 0,
    pensionAge:  meta.hasPension ? (parseInt(document.getElementById('pPensionAge').value)   || 60) : 0,
    maturityYear: parseInt(document.getElementById('pMaturityYear').value) || null,
    status:      document.getElementById('pStatus').value,
  };

  if (editingPolicyId) {
    const idx = policies.findIndex(p => p.id === editingPolicyId);
    if (idx !== -1) policies[idx] = policy;
  } else {
    policies.push(policy);
  }

  cancelAddPolicy();
  renderPolicies();
  analyzePolicies();
  if (typeof calculate === 'function') calculate();
}

// ── Edit ──────────────────────────────────────────────
function editPolicy(id) {
  const p = policies.find(p => p.id === id);
  if (!p) return;

  editingPolicyId = id;
  document.getElementById('pType').value = p.type;
  onPolicyTypeChange();
  document.getElementById('pName').value        = p.name;
  document.getElementById('pCompany').value     = p.company     || '';
  document.getElementById('pPremium').value     = p.premium     || '';
  document.getElementById('pSumInsured').value  = p.sumInsured  || '';
  document.getElementById('pCashValue').value   = p.cashValue   || '';
  document.getElementById('pPension').value     = p.pension     || '';
  document.getElementById('pPensionAge').value  = p.pensionAge  || '';
  document.getElementById('pMaturityYear').value= p.maturityYear|| '';
  document.getElementById('pStatus').value      = p.status      || 'active';

  document.getElementById('policyFormTitle').textContent = '✏️ แก้ไขกรมธรรม์';
  const form = document.getElementById('addPolicyForm');
  form.style.display = 'block';
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Delete ────────────────────────────────────────────
function removePolicy(id) {
  const p = policies.find(p => p.id === id);
  if (!p) return;
  if (!confirm(`ต้องการลบกรมธรรม์ "${p.name}" ใช่หรือไม่?`)) return;
  policies = policies.filter(p => p.id !== id);
  renderPolicies();
  analyzePolicies();
  if (typeof calculate === 'function') calculate();
}

// ── Render Policy Cards ───────────────────────────────
function renderPolicies() {
  const cardsEl = document.getElementById('policyCards');
  const emptyEl = document.getElementById('policyEmpty');
  const badgeEl = document.getElementById('policyCountBadge');

  if (policies.length === 0) {
    emptyEl.style.display = 'block';
    cardsEl.innerHTML     = '';
    badgeEl.textContent   = 'ยังไม่มีกรมธรรม์';
    badgeEl.className     = 'policy-count-badge';
    return;
  }

  emptyEl.style.display = 'none';
  badgeEl.textContent   = `${policies.length} กรมธรรม์`;
  badgeEl.className     = 'policy-count-badge badge-has-policies';

  cardsEl.innerHTML = policies.map(p => {
    const meta  = POLICY_META[p.type] || { label: p.type, icon: '📄', color: '#64748b' };
    const sMeta = STATUS_META[p.status] || STATUS_META['active'];
    const inactive = p.status !== 'active';

    let tags = '';
    if (p.cashValue  > 0) tags += `<span class="ptag ptag-cash">💰 เวนคืน ${fmtB(p.cashValue)}</span>`;
    if (p.pension    > 0) tags += `<span class="ptag ptag-pension">🏦 บำนาญ ${fmtB(p.pension)}/เดือน</span>`;
    if (p.sumInsured > 0) tags += `<span class="ptag ptag-cover">🛡️ คุ้มครอง ${fmtB(p.sumInsured)}</span>`;
    if (p.maturityYear)   tags += `<span class="ptag ptag-date">📅 ครบ พ.ศ.${p.maturityYear}</span>`;

    return `
      <div class="policy-card${inactive ? ' policy-inactive' : ''}" data-id="${p.id}">
        <div class="pc-header">
          <div class="pc-type-badge" style="background:${meta.color}18;color:${meta.color}">
            <span>${meta.icon}</span><span>${meta.label}</span>
          </div>
          <div class="pc-status ${sMeta.cls}">${sMeta.icon} ${sMeta.label}</div>
        </div>
        <div class="pc-name">${p.name}</div>
        ${p.company ? `<div class="pc-company">🏢 ${p.company}</div>` : ''}
        <div class="pc-premium">เบี้ย: <strong>${fmtB(p.premium)}/เดือน</strong></div>
        ${tags ? `<div class="pc-tags">${tags}</div>` : ''}
        <div class="pc-actions">
          <button class="pc-btn pc-edit"   onclick="editPolicy('${p.id}')">✏️ แก้ไข</button>
          <button class="pc-btn pc-delete" onclick="removePolicy('${p.id}')">🗑️ ลบ</button>
        </div>
      </div>`;
  }).join('');
}

// ── Get Aggregated Policy Totals (used by calculate()) ─
function getPolicyTotals() {
  const retireAge    = parseInt(document.getElementById('retireAge').value)    || 60;
  const monthlyIncome= parseFloat(document.getElementById('monthlyIncome').value) || 0;

  return policies
    .filter(p => p.status === 'active')
    .reduce((acc, p) => {
      const meta = POLICY_META[p.type] || {};
      acc.totalPremium   += p.premium   || 0;
      acc.totalCashValue += p.cashValue || 0;
      if (meta.hasLifeCover)                                         acc.totalLifeCover       += p.sumInsured || 0;
      if (p.type === 'health')                                       acc.hasHealthCover        = true;
      if (p.type === 'ci')                                           acc.hasCICover            = true;
      if (meta.hasPension && (p.pensionAge || 60) <= retireAge)     acc.totalPensionPerMonth += p.pension || 0;
      // Collect policy detail for impact card
      acc.policyDetails.push({
        name: p.name, type: p.type, icon: meta.icon || '📄',
        cashValue: p.cashValue || 0,
        pension: meta.hasPension && (p.pensionAge || 60) <= retireAge ? (p.pension || 0) : 0,
      });
      return acc;
    }, {
      totalPremium:        0,
      totalCashValue:      0,
      totalLifeCover:      0,
      totalPensionPerMonth:0,
      hasHealthCover:      false,
      hasCICover:          false,
      policyDetails:       [],
    });
}

// ── Analyze & Update Summary ──────────────────────────
function analyzePolicies() {
  const analysisEl = document.getElementById('policyAnalysis');
  if (policies.length === 0) { analysisEl.style.display = 'none'; return; }
  analysisEl.style.display = 'block';

  const pTotals    = getPolicyTotals();
  const income     = parseFloat(document.getElementById('monthlyIncome').value) || 0;
  const recCover   = income * 12 * 10;  // recommended = 10x annual income
  const premiumPct = income > 0 ? (pTotals.totalPremium / income * 100) : 0;

  document.getElementById('anTotalPremium').textContent = fmtB(pTotals.totalPremium)        + '/เดือน';
  document.getElementById('anTotalCover').textContent   = fmtB(pTotals.totalLifeCover);
  document.getElementById('anTotalCash').textContent    = fmtB(pTotals.totalCashValue);
  document.getElementById('anTotalPension').textContent = fmtB(pTotals.totalPensionPerMonth) + '/เดือน';

  // Premium % note
  const pPctEl = document.getElementById('anPremiumPct');
  if (income > 0) {
    const ok = premiumPct <= 15;
    pPctEl.innerHTML = `<span class="${ok ? 'rating-ok' : 'rating-warn'}">${premiumPct.toFixed(1)}% ของรายได้ ${ok ? '✅ เหมาะสม' : '⚠️ สูงเกินควร'}</span>`;
  } else { pPctEl.textContent = ''; }

  // Cover ratio note
  const cRatingEl = document.getElementById('anCoverRating');
  if (income > 0 && recCover > 0) {
    const ratio = pTotals.totalLifeCover / recCover;
    const ok    = ratio >= 0.8;
    cRatingEl.innerHTML = `<span class="${ok ? 'rating-ok' : 'rating-warn'}">${(ratio * 100).toFixed(0)}% ของที่แนะนำ ${ok ? '✅' : '⚠️ ควรเพิ่ม'}</span>`;
  } else { cRatingEl.textContent = ''; }

  // Ratings list
  const ratings = [];
  if (income > 0) {
    if (premiumPct > 0 && premiumPct <= 15) {
      ratings.push({ ok: true,  text: `✅ เบี้ยประกันรวม ${premiumPct.toFixed(1)}% ของรายได้ อยู่ในเกณฑ์เหมาะสม (≤ 15%)` });
    } else if (premiumPct > 15) {
      ratings.push({ ok: false, text: `⚠️ เบี้ยประกันรวม ${premiumPct.toFixed(1)}% ของรายได้ สูงกว่าเกณฑ์ที่แนะนำ (≤ 15%)` });
    }
    const coverRatio = recCover > 0 ? pTotals.totalLifeCover / recCover : 0;
    if (coverRatio >= 0.8) {
      ratings.push({ ok: true,  text: `✅ ทุนประกันชีวิตรวม ${fmtB(pTotals.totalLifeCover)} เพียงพอ (≥ 10 เท่าของรายได้ต่อปี)` });
    } else if (pTotals.totalLifeCover > 0) {
      ratings.push({ ok: false, text: `⚠️ ทุนประกันชีวิต ${fmtB(pTotals.totalLifeCover)} ยังไม่เพียงพอ (แนะนำ ${fmtB(recCover)})` });
    } else {
      ratings.push({ ok: false, text: '❌ ยังไม่มีประกันชีวิต — ควรทำทันทีเพื่อคุ้มครองครอบครัว' });
    }
  }

  ratings.push(pTotals.hasHealthCover
    ? { ok: true,  text: '✅ มีประกันสุขภาพ — ช่วยลดความเสี่ยงค่าใช้จ่ายรักษาพยาบาล' }
    : { ok: false, text: '⚠️ ยังไม่มีประกันสุขภาพ — แนะนำให้ทำเพื่อรองรับค่ารักษาพยาบาล' });

  ratings.push(pTotals.hasCICover
    ? { ok: true,  text: '✅ มีประกันโรคร้ายแรง (CI) — คุ้มครองหากเจ็บป่วยรุนแรง' }
    : { ok: false, text: '⚠️ ยังไม่มีประกันโรคร้ายแรง (CI) — ความเสี่ยงสูงโดยเฉพาะช่วงวัยทำงาน' });

  if (pTotals.totalPensionPerMonth > 0) {
    ratings.push({ ok: true, text: `✅ มีเงินบำนาญจากกรมธรรม์ ${fmtB(pTotals.totalPensionPerMonth)}/เดือน — รวมเข้าแผนเกษียณแล้ว` });
  } else {
    ratings.push({ ok: false, text: '⚠️ ยังไม่มีแผนประกันบำนาญ — แนะนำให้ทำเพื่อสร้างรายได้สม่ำเสมอหลังเกษียณ' });
  }

  document.getElementById('analysisRatings').innerHTML = ratings
    .map(r => `<div class="rating-item ${r.ok ? 'rating-ok-item' : 'rating-warn-item'}">${r.text}</div>`)
    .join('');
}

// ── Reset Policies (called from resetForm in app.js) ──
function resetPolicies() {
  policies       = [];
  editingPolicyId = null;
  renderPolicies();
  analyzePolicies();
}
