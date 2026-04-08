/* ============================
   RetireSmart - app.js
   Insurance Retirement Planner
   ============================ */

// ── Chart instances ──────────────────────────────────
let growthChartInst, retirementChartInst, breakdownChartInst;

// ── Utility: Format Thai Baht ─────────────────────────
function fmt(n) {
  if (Math.abs(n) >= 1_000_000) {
    return (n / 1_000_000).toFixed(2) + ' ล้านบาท';
  }
  return n.toLocaleString('th-TH', { maximumFractionDigits: 0 }) + ' บาท';
}

function fmtShort(n) {
  if (Math.abs(n) >= 1_000_000_000) return (n/1_000_000_000).toFixed(1) + 'B';
  if (Math.abs(n) >= 1_000_000)     return (n/1_000_000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1_000)         return (n/1_000).toFixed(0) + 'K';
  return n.toFixed(0);
}

// ── Sync slider ↔ number input ────────────────────────
function syncInput(sliderId, numId) {
  const sl = document.getElementById(sliderId);
  const nm = document.getElementById(numId);
  nm.value = sl.value;
  updateSliderColor(sl);
  calculate();
  if (typeof triggerAutoSave === 'function') triggerAutoSave();
}
function syncSlider(numId, sliderId) {
  const nm = document.getElementById(numId);
  const sl = document.getElementById(sliderId);
  sl.value = nm.value;
  updateSliderColor(sl);
  calculate();
  if (typeof triggerAutoSave === 'function') triggerAutoSave();
}
function updateSliderColor(slider) {
  const min = parseFloat(slider.min), max = parseFloat(slider.max), val = parseFloat(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
  slider.style.setProperty('--val', pct + '%');
}

// ── Toggle goal type ──────────────────────────────────
function toggleGoalType() {
  const type = document.querySelector('input[name="goalType"]:checked').value;
  document.getElementById('goalPercentBlock').style.display = type === 'percent' ? 'block' : 'none';
  document.getElementById('goalFixedBlock').style.display   = type === 'fixed'   ? 'block' : 'none';
  calculate();
}

// ── Preset return rate ────────────────────────────────
function setReturn(v) {
  document.getElementById('returnRate').value = v;
  document.getElementById('returnRateNum').value = v;
  updateSliderColor(document.getElementById('returnRate'));
  document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  calculate();
}

// ── Reset Form ────────────────────────────────────────
function resetForm() {
  if (!confirm('ต้องการเริ่มต้นใหม่ทั้งหมด? (รวมถึงกรมธรรม์ทั้งหมด)')) return;
  document.getElementById('agentName').value = '';
  document.getElementById('agentCode').value = '';
  document.getElementById('clientName').value = '';
  document.getElementById('currentAge').value = 35;
  document.getElementById('currentAgeNum').value = 35;
  document.getElementById('retireAge').value = 60;
  document.getElementById('retireAgeNum').value = 60;
  document.getElementById('lifeExpect').value = 85;
  document.getElementById('lifeExpectNum').value = 85;
  document.getElementById('monthlyIncome').value = 50000;
  document.getElementById('currentSavings').value = 200000;
  document.getElementById('monthlySavings').value = 5000;
  document.getElementById('monthlyDebt').value = 0;
  document.getElementById('ssoMonthly').value = 0;
  document.getElementById('pvdBalance').value = 0;
  document.getElementById('pvdMonthly').value = 0;
  document.getElementById('otherPension').value = 0;
  document.getElementById('incomePercent').value = 70;
  document.getElementById('incomePercentNum').value = 70;
  document.getElementById('returnRate').value = 5;
  document.getElementById('returnRateNum').value = 5;
  document.getElementById('inflationRate').value = 3;
  document.getElementById('inflationRateNum').value = 3;
  document.getElementById('postRetireReturn').value = 3;
  document.getElementById('postRetireReturnNum').value = 3;
  const pct = document.querySelector('input[name="goalType"][value="percent"]');
  if (pct) { pct.checked = true; toggleGoalType(); }
  if (typeof resetPolicies === 'function') resetPolicies();
  calculate();
}

// ── Core calculation engine ───────────────────────────
function calcRetirement(opts) {
  const {
    currentAge, retireAge, lifeExpect,
    monthlyIncome, currentSavings, monthlySavings, pensionIncome,
    retireMonthlyGoal,
    returnRate, inflationRate, postRetireReturn
  } = opts;

  const yearsToRetire   = retireAge - currentAge;
  const yearsInRetire   = lifeExpect - retireAge;
  const r_acc           = returnRate / 100 / 12;
  const r_ret           = postRetireReturn / 100 / 12;
  const inf_m           = inflationRate / 100 / 12;

  const savingsFV = currentSavings * Math.pow(1 + returnRate/100, yearsToRetire);
  const monthlyFV = yearsToRetire > 0
    ? monthlySavings * ((Math.pow(1 + r_acc, yearsToRetire*12) - 1) / r_acc)
    : 0;
  const totalHave = savingsFV + monthlyFV;

  const retireGoalFV  = retireMonthlyGoal * Math.pow(1 + inflationRate/100, yearsToRetire);
  const pensionFV     = pensionIncome     * Math.pow(1 + inflationRate/100, yearsToRetire);
  const netMonthlyNeed = Math.max(0, retireGoalFV - pensionFV);

  let corpusNeeded;
  if (Math.abs(r_ret - inf_m) < 0.00001) {
    corpusNeeded = netMonthlyNeed * yearsInRetire * 12;
  } else {
    const factor = (1 - Math.pow((1+inf_m)/(1+r_ret), yearsInRetire*12)) / (r_ret - inf_m);
    corpusNeeded = netMonthlyNeed * factor;
  }

  const gap         = corpusNeeded - totalHave;
  const gapPositive = gap > 0;
  let additionalMonthly = 0;
  if (gapPositive && yearsToRetire > 0) {
    additionalMonthly = gap * r_acc / (Math.pow(1 + r_acc, yearsToRetire*12) - 1);
  }

  return {
    yearsToRetire, yearsInRetire,
    savingsFV, monthlyFV, pensionFV,
    totalHave, corpusNeeded,
    retireGoalFV, netMonthlyNeed,
    gap, gapPositive, additionalMonthly
  };
}

// ── Main calculate() ──────────────────────────────────
function calculate() {
  const currentAge      = parseInt(document.getElementById('currentAge').value)      || 35;
  const retireAge       = parseInt(document.getElementById('retireAge').value)        || 60;
  const lifeExpect      = parseInt(document.getElementById('lifeExpect').value)       || 85;
  const monthlyIncome   = parseFloat(document.getElementById('monthlyIncome').value)  || 0;
  const currentSavings  = parseFloat(document.getElementById('currentSavings').value) || 0;
  const monthlySavings  = parseFloat(document.getElementById('monthlySavings').value) || 0;
  const monthlyDebt     = parseFloat(document.getElementById('monthlyDebt').value)    || 0;
  // New pension/PVD fields
  const ssoMonthly      = parseFloat(document.getElementById('ssoMonthly').value)     || 0;
  const pvdBalance      = parseFloat(document.getElementById('pvdBalance').value)     || 0;
  const pvdMonthly      = parseFloat(document.getElementById('pvdMonthly').value)     || 0;
  const otherPension    = parseFloat(document.getElementById('otherPension').value)   || 0;
  // Total pension income per month (all sources)
  const pensionIncome   = ssoMonthly + otherPension;
  // Net monthly savings after debt
  const netMonthlySavings = Math.max(0, monthlySavings - monthlyDebt);
  // PVD/กบข. grows separately and added to current savings
  const pvdTotalSavings = currentSavings + pvdBalance;
  // PVD monthly contribution adds to net savings
  const totalMonthlySavings = netMonthlySavings + pvdMonthly;

  const returnRate       = parseFloat(document.getElementById('returnRate').value)     || 5;
  const inflationRate    = parseFloat(document.getElementById('inflationRate').value)  || 3;
  const postRetireReturn = parseFloat(document.getElementById('postRetireReturn').value)|| 3;

  // Determine monthly retirement goal
  const goalType = document.querySelector('input[name="goalType"]:checked').value;
  let retireMonthlyGoal;
  if (goalType === 'percent') {
    const pct = parseFloat(document.getElementById('incomePercent').value) || 70;
    retireMonthlyGoal = monthlyIncome * pct / 100;
  } else {
    retireMonthlyGoal = parseFloat(document.getElementById('retireMonthly').value) || 0;
  }

  // Years badge
  const yearsToR = retireAge - currentAge;
  const yearsInR = lifeExpect - retireAge;
  document.getElementById('yearsToRetire').innerHTML =
    `มีเวลาออมเงินอีก <strong>${yearsToR} ปี</strong> และต้องการเงินใช้หลังเกษียณ <strong>${yearsInR} ปี</strong>`;

  // Get policy contributions
  const pTotals = (typeof getPolicyTotals === 'function')
    ? getPolicyTotals()
    : { totalCashValue: 0, totalPensionPerMonth: 0, totalPremium: 0,
        totalLifeCover: 0, hasHealthCover: false, hasCICover: false, policyDetails: [] };

  // Base plan (no policies)
  const optsBase = {
    currentAge, retireAge, lifeExpect, monthlyIncome,
    currentSavings: pvdTotalSavings,
    monthlySavings: totalMonthlySavings,
    pensionIncome,
    retireMonthlyGoal, returnRate, inflationRate, postRetireReturn
  };
  const resBase = calcRetirement(optsBase);

  // Plan WITH policies
  const optsWithPolicy = {
    ...optsBase,
    currentSavings: pvdTotalSavings + pTotals.totalCashValue,
    pensionIncome:  pensionIncome  + pTotals.totalPensionPerMonth,
  };
  const res = calcRetirement(optsWithPolicy);

  // KPIs
  const hasPolicyNote = pTotals.totalCashValue > 0 || pTotals.totalPensionPerMonth > 0;
  document.getElementById('kpiNeed').textContent = fmt(res.corpusNeeded);
  document.getElementById('kpiHave').textContent = fmt(res.totalHave);

  const kpiHaveSub = document.querySelector('#kpiHave')?.closest('.kpi-card')?.querySelector('.kpi-sub');
  if (kpiHaveSub) {
    kpiHaveSub.textContent = hasPolicyNote
      ? `รวมมูลค่าเวนคืน ${fmt(pTotals.totalCashValue)}`
      : 'จากการออมและลงทุนปัจจุบัน';
  }

  if (res.gapPositive) {
    document.getElementById('kpiGapLabel').textContent = 'ส่วนต่างที่ขาด';
    document.getElementById('kpiGapSub').textContent   = 'จำนวนที่ต้องเพิ่มเติม';
    document.getElementById('kpiGap').textContent      = fmt(res.gap);
    document.getElementById('kpiGapCard').className    = 'kpi-card kpi-gap';
    document.getElementById('kpiMonthly').textContent  = fmt(res.additionalMonthly) + '/เดือน';
    document.getElementById('resultBadge').textContent = '⚠️ ไม่เพียงพอ';
    document.getElementById('resultBadge').className   = 'result-badge gap';
  } else {
    document.getElementById('kpiGapLabel').textContent = 'เงินส่วนเกิน';
    document.getElementById('kpiGapSub').textContent   = 'มีมากกว่าเป้าหมาย';
    document.getElementById('kpiGap').textContent      = fmt(Math.abs(res.gap));
    document.getElementById('kpiGapCard').className    = 'kpi-card kpi-gap surplus';
    document.getElementById('kpiMonthly').textContent  = '✅ ไม่ต้องออมเพิ่ม';
    document.getElementById('resultBadge').textContent = '✅ เพียงพอ';
    document.getElementById('resultBadge').className   = 'result-badge ok';
  }

  // Detail Table
  document.getElementById('dt-income').textContent      = fmt(monthlyIncome) + '/เดือน';
  document.getElementById('dt-retireNeed').textContent  = fmt(retireMonthlyGoal) + '/เดือน';
  document.getElementById('dt-retireNeedFV').textContent= fmt(res.retireGoalFV) + '/เดือน';
  document.getElementById('dt-savePeriod').textContent  = yearsToR + ' ปี';
  document.getElementById('dt-retirePeriod').textContent= yearsInR + ' ปี';
  document.getElementById('dt-savingsFV').textContent   = fmt(res.savingsFV)
    + (pTotals.totalCashValue > 0 ? ` (รวมเวนคืน ${fmt(pTotals.totalCashValue)})` : '');
  document.getElementById('dt-monthlyFV').textContent   = fmt(res.monthlyFV);
  document.getElementById('dt-pensionFV').textContent   = fmt(res.pensionFV) + '/เดือน'
    + (pTotals.totalPensionPerMonth > 0 ? ` (รวมบำนาญ ${fmt(pTotals.totalPensionPerMonth)}/เดือน)` : '');
  document.getElementById('dt-totalHave').textContent   = fmt(res.totalHave);
  document.getElementById('dt-totalNeed').textContent   = fmt(res.corpusNeeded);

  // Insurance Recommendation
  buildInsuranceRec(res, retireMonthlyGoal, totalMonthlySavings, pTotals);

  // Policy Impact
  buildPolicyImpact(resBase, res, pTotals);

  // Tax Card
  buildTaxCard(monthlyIncome, pTotals);

  // Commission Card
  buildCommissionCard(pTotals);

  // Charts
  buildGrowthChart(optsWithPolicy, res, pTotals);
  buildRetirementChart(optsWithPolicy, res);
  buildBreakdownChart(res, pTotals);

  // Scenarios
  buildScenarios(optsWithPolicy);
}

// ── Thai Income Tax Calculator (2567) ─────────────────
function calcThaiTax(annualIncome) {
  const brackets = [
    { limit: 150000,  rate: 0    },
    { limit: 300000,  rate: 0.05 },
    { limit: 500000,  rate: 0.10 },
    { limit: 750000,  rate: 0.15 },
    { limit: 1000000, rate: 0.20 },
    { limit: 2000000, rate: 0.25 },
    { limit: 5000000, rate: 0.30 },
    { limit: Infinity,rate: 0.35 },
  ];
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    if (annualIncome <= prev) break;
    const taxable = Math.min(annualIncome, b.limit) - prev;
    tax += taxable * b.rate;
    prev = b.limit;
  }
  return tax;
}

function getMarginalRate(annualIncome) {
  if (annualIncome <= 150000)  return 0;
  if (annualIncome <= 300000)  return 0.05;
  if (annualIncome <= 500000)  return 0.10;
  if (annualIncome <= 750000)  return 0.15;
  if (annualIncome <= 1000000) return 0.20;
  if (annualIncome <= 2000000) return 0.25;
  if (annualIncome <= 5000000) return 0.30;
  return 0.35;
}

// ── Build Tax Card ────────────────────────────────────
function buildTaxCard(monthlyIncome, pTotals) {
  const body  = document.getElementById('taxCardBody');
  const badge = document.getElementById('taxBadge');
  if (!body) return;

  const annualIncome = monthlyIncome * 12;
  if (annualIncome <= 0 || pTotals.totalPremium <= 0) {
    body.innerHTML = '<p class="tax-placeholder">กรอกรายได้และเบี้ยประกันเพื่อดูการประหยัดภาษี</p>';
    badge.textContent = '-';
    return;
  }

  // Standard deductions: personal = 60,000, employment = 50% of income max 100,000
  const personalDeduct   = 60000;
  const empDeduct        = Math.min(annualIncome * 0.5, 100000);
  const annualPremium    = pTotals.totalPremium * 12;

  // Life insurance deduction (non-annuity): max 100,000
  // Annuity insurance deduction: max 200,000 (separate limit)
  // For simplicity: sum policies by type
  const annuityPremium   = (typeof policies !== 'undefined')
    ? policies.filter(p => p.status === 'active' && p.type === 'annuity').reduce((s,p) => s + p.premium * 12, 0)
    : 0;
  const lifeOnlyPremium  = annualPremium - annuityPremium;

  const lifeDeduct    = Math.min(lifeOnlyPremium, 100000);
  const annuityDeduct = Math.min(annuityPremium, 200000);
  const totalDeduct   = personalDeduct + empDeduct + lifeDeduct + annuityDeduct;

  const taxableBase   = Math.max(0, annualIncome - personalDeduct - empDeduct);
  const taxableAfter  = Math.max(0, taxableBase - lifeDeduct - annuityDeduct);

  const taxBefore     = calcThaiTax(taxableBase);
  const taxAfter      = calcThaiTax(taxableAfter);
  const taxSaved      = Math.max(0, taxBefore - taxAfter);
  const marginalRate  = getMarginalRate(taxableBase);

  badge.textContent = taxSaved > 0 ? `ประหยัดได้ ${fmt(taxSaved)}/ปี` : 'ไม่มีภาษีที่ประหยัดได้';
  badge.style.color = taxSaved > 0 ? 'var(--teal)' : 'var(--text-muted)';

  body.innerHTML = `
    <div class="tax-grid">
      <div class="tax-item">
        <div class="tax-item-label">ลดหย่อนประกันชีวิต</div>
        <div class="tax-item-value">${fmt(lifeDeduct)}</div>
      </div>
      <div class="tax-item">
        <div class="tax-item-label">ลดหย่อนประกันบำนาญ</div>
        <div class="tax-item-value">${fmt(annuityDeduct)}</div>
      </div>
    </div>
    <div class="tax-breakdown">
      <div class="tax-row"><span>รายได้ต่อปี</span><span>${fmt(annualIncome)}</span></div>
      <div class="tax-row"><span>หักค่าใช้จ่าย + ค่าลดหย่อนส่วนตัว</span><span>-${fmt(personalDeduct + empDeduct)}</span></div>
      <div class="tax-row"><span>หักเบี้ยประกันชีวิต</span><span>-${fmt(lifeDeduct)}</span></div>
      <div class="tax-row"><span>หักเบี้ยประกันบำนาญ</span><span>-${fmt(annuityDeduct)}</span></div>
      <div class="tax-row"><span>เงินได้สุทธิ (หลังหักลดหย่อน)</span><span>${fmt(taxableAfter)}</span></div>
      <div class="tax-row"><span>ภาษีก่อนซื้อประกัน</span><span>${fmt(taxBefore)}</span></div>
      <div class="tax-row"><span>ภาษีหลังซื้อประกัน</span><span>${fmt(taxAfter)}</span></div>
      <div class="tax-row"><span>💰 ประหยัดภาษีรวม / ปี</span><span>${fmt(taxSaved)}</span></div>
    </div>
    <div class="tax-note">
      📌 อัตราภาษีขั้นสูงสุดของท่าน: <strong>${(marginalRate*100).toFixed(0)}%</strong>
      — ลดหย่อนทุก ฿1,000 ประหยัดภาษีได้ ~฿${(marginalRate*1000).toFixed(0)}
      <br>เบี้ยประกันชีวิต ลดหย่อนสูงสุด ฿100,000/ปี | เบี้ยประกันบำนาญ สูงสุด ฿200,000/ปี
    </div>`;
}

// ── Commission Rates by Policy Type ──────────────────
const COMMISSION_RATES = {
  'whole-life': { first: 0.40, renewal: 0.05, label: 'ประกันชีวิตตลอดชีพ' },
  'endowment':  { first: 0.25, renewal: 0.05, label: 'ประกันสะสมทรัพย์' },
  'annuity':    { first: 0.20, renewal: 0.05, label: 'ประกันบำนาญ' },
  'health':     { first: 0.20, renewal: 0.10, label: 'ประกันสุขภาพ' },
  'ulip':       { first: 0.20, renewal: 0.02, label: 'ประกันชีวิตควบลงทุน' },
  'ci':         { first: 0.30, renewal: 0.10, label: 'ประกันโรคร้ายแรง CI' },
  'accident':   { first: 0.15, renewal: 0.10, label: 'ประกันอุบัติเหตุ' },
};

// ── Build Commission Card ─────────────────────────────
function buildCommissionCard(pTotals) {
  const card   = document.getElementById('commissionCard');
  const body   = document.getElementById('commissionCardBody');
  const badge  = document.getElementById('commissionBadge');
  if (!card || !body) return;

  if (!pTotals || pTotals.totalPremium <= 0 || typeof policies === 'undefined' || policies.length === 0) {
    card.style.display = 'none';
    return;
  }
  card.style.display = 'block';

  const activePolicies = policies.filter(p => p.status === 'active' && p.premium > 0);
  if (activePolicies.length === 0) { card.style.display = 'none'; return; }

  let totalFirstYear = 0;
  let totalRenewal   = 0;
  const rows = activePolicies.map(p => {
    const rate     = COMMISSION_RATES[p.type] || { first: 0.20, renewal: 0.05, label: p.type };
    const annualP  = p.premium * 12;
    const firstY   = annualP * rate.first;
    const renewalY = annualP * rate.renewal;
    totalFirstYear += firstY;
    totalRenewal   += renewalY;
    return `<tr>
      <td>${COMMISSION_RATES[p.type]?.label || p.type}</td>
      <td>${p.name}</td>
      <td>${fmt(p.premium)}/เดือน</td>
      <td class="comm-amount">${fmt(firstY)}</td>
      <td class="comm-amount" style="color:var(--blue)">${fmt(renewalY)}</td>
    </tr>`;
  }).join('');

  badge.textContent = `ปีแรก: ${fmt(totalFirstYear)}`;
  body.innerHTML = `
    <div class="commission-total">
      <div>
        <div class="comm-total-label">คอมมิชชั่นปีแรก (ประมาณการ)</div>
        <div class="comm-total-value">${fmt(totalFirstYear)}</div>
      </div>
      <div style="text-align:right">
        <div class="comm-total-label">คอมมิชชั่นปีต่ออายุ</div>
        <div style="font-size:1.1rem;font-weight:700;color:#93c5fd">${fmt(totalRenewal)}/ปี</div>
      </div>
    </div>
    <table class="commission-table">
      <thead><tr>
        <th>ประเภท</th><th>ชื่อแบบ</th><th>เบี้ย/เดือน</th>
        <th>คอมปีแรก</th><th>คอมต่ออายุ/ปี</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="comm-note">* อัตราโดยประมาณ ขึ้นอยู่กับบริษัทประกันและเงื่อนไขสัญญา</p>`;
}

// ── Insurance Recommendation ─────────────────────────
function buildInsuranceRec(res, retireMonthlyGoal, monthlySavings, pTotals) {
  const box        = document.getElementById('insuranceText');
  const gap        = res.gap;
  const addMonthly = res.additionalMonthly;
  const pt         = pTotals || { hasHealthCover: false, hasCICover: false, totalPensionPerMonth: 0, totalLifeCover: 0 };

  let html = '';

  if (!res.gapPositive) {
    html = `<strong>🎉 ยินดีด้วย!</strong> แผนเกษียณของลูกค้าเพียงพอแล้ว`;
    const extras = [];
    if (!pt.hasHealthCover)  extras.push('<span class="ins-tag">🏥 ประกันสุขภาพ</span>');
    if (!pt.hasCICover)      extras.push('<span class="ins-tag">💊 ประกันโรคร้ายแรง (CI)</span>');
    if (pt.totalLifeCover === 0) extras.push('<span class="ins-tag">🛡️ ประกันชีวิต</span>');
    if (extras.length > 0) {
      html += `<br>แนะนำเสริมเพื่อความสมบูรณ์: <div style="margin-top:8px">${extras.join('')}</div>`;
    } else {
      html += '<br><span class="ins-tag" style="background:rgba(14,159,110,.2)">✅ คุ้มครองครบถ้วนแล้ว</span>';
    }
  } else {
    const monthly = Math.ceil(addMonthly / 100) * 100;
    html = `ต้องการออมเพิ่มอีก <strong>${fmt(monthly)}/เดือน</strong> เพื่อปิดช่องว่าง ${fmt(gap)}<br>
    <div style="margin-top:8px">`;

    if (monthly <= 5000) {
      html += `<span class="ins-tag">💎 ประกันบำนาญ (Annuity)</span>
               <span class="ins-tag">📈 ประกันสะสมทรัพย์</span>`;
    } else if (monthly <= 15000) {
      html += `<span class="ins-tag">💎 ประกันบำนาญ</span>
               <span class="ins-tag">🏦 Unit Linked (ULIP)</span>`;
    } else {
      html += `<span class="ins-tag">💎 ประกันบำนาญหลายแผน</span>
               <span class="ins-tag">🏦 ULIP</span>
               <span class="ins-tag">🏘️ ประกันชีวิตเพื่อมรดก</span>`;
    }

    if (!pt.hasHealthCover)  html += `<span class="ins-tag">🏥 ประกันสุขภาพ</span>`;
    if (!pt.hasCICover)      html += `<span class="ins-tag">💊 ประกันโรคร้ายแรง CI</span>`;
    if (pt.totalLifeCover === 0) html += `<span class="ins-tag">🛡️ ประกันชีวิต</span>`;

    html += `</div><br>
             <em style="opacity:.75;font-size:.8rem">💡 แนะนำให้เริ่มประกันบำนาญตั้งแต่อายุน้อย เพื่อเบี้ยต่ำและได้รับผลประโยชน์สูงสุด</em>`;
  }
  box.innerHTML = html;
}

// ── Policy Impact Card ────────────────────────────────
function buildPolicyImpact(resBase, resWithPolicy, pTotals) {
  const card = document.getElementById('policyImpactCard');
  if (!card) return;

  const hasImpact = pTotals.totalCashValue > 0 || pTotals.totalPensionPerMonth > 0;
  if (!hasImpact) { card.style.display = 'none'; return; }
  card.style.display = 'block';

  const gapBefore = resBase.gapPositive      ? resBase.gap              : 0;
  const gapAfter  = resWithPolicy.gapPositive ? resWithPolicy.gap        : 0;
  const gapDelta  = gapBefore - gapAfter;
  const mBefore   = resBase.additionalMonthly;
  const mAfter    = resWithPolicy.additionalMonthly;
  const mDelta    = mBefore - mAfter;

  const gapBeforeTxt = resBase.gapPositive      ? fmt(resBase.gap)           : '✅ เพียงพอ';
  const gapAfterTxt  = resWithPolicy.gapPositive ? fmt(resWithPolicy.gap)     : '✅ เพียงพอ';
  const mBeforeTxt   = mBefore > 0 ? fmt(mBefore) + '/เดือน'               : '—';
  const mAfterTxt    = mAfter  > 0 ? fmt(mAfter)  + '/เดือน'               : '✅ ไม่ต้องออมเพิ่ม';

  document.getElementById('impactCompare').innerHTML = `
    <p class="impact-intro">กรมธรรม์ที่มีอยู่ช่วย<strong>ลดช่องว่างในแผนเกษียณ</strong> ดังนี้:</p>
    <table class="impact-table">
      <div class="impact-row impact-header">
        <div>รายการ</div><div>ก่อนรวมกรมธรรม์</div><div>หลังรวมกรมธรรม์</div><div>ผลต่าง</div>
      </div>
      <div class="impact-row">
        <div>เงินที่คาดว่าจะมี</div>
        <div>${fmt(resBase.totalHave)}</div>
        <div class="val-better">${fmt(resWithPolicy.totalHave)}</div>
        <div class="val-delta">+${fmt(resWithPolicy.totalHave - resBase.totalHave)}</div>
      </div>
      <div class="impact-row">
        <div>ส่วนต่างที่ขาด</div>
        <div>${gapBeforeTxt}</div>
        <div class="val-better">${gapAfterTxt}</div>
        <div class="val-delta">${gapDelta > 0 ? '-' + fmt(gapDelta) : '—'}</div>
      </div>
      <div class="impact-row">
        <div>ออมเพิ่ม / เดือน</div>
        <div>${mBeforeTxt}</div>
        <div class="val-better">${mAfterTxt}</div>
        <div class="val-delta">${mDelta > 0 ? '-' + fmt(mDelta) + '/เดือน' : '—'}</div>
      </div>
    </table>
    <div class="impact-policy-detail">
      ${pTotals.totalCashValue > 0
        ? `<div class="impact-item">💰 มูลค่าเวนคืนรวม <strong>${fmt(pTotals.totalCashValue)}</strong> → นำมารวมเป็นเงินออมเริ่มต้น</div>` : ''}
      ${pTotals.totalPensionPerMonth > 0
        ? `<div class="impact-item">🏦 เงินบำนาญจากกรมธรรม์ <strong>${fmt(pTotals.totalPensionPerMonth)}/เดือน</strong> → นำมารวมเป็นรายได้หลังเกษียณ</div>` : ''}
    </div>`;
}

// ── Growth Chart ──────────────────────────────────────
function buildGrowthChart(opts, res, pTotals) {
  const { currentAge, retireAge, currentSavings, monthlySavings, returnRate } = opts;
  const years = retireAge - currentAge;
  const labels = [], haveData = [], needData = [];

  for (let y = 0; y <= years; y++) {
    const age = currentAge + y;
    labels.push(age + ' ปี');
    const r_a = returnRate / 100;
    const r_m = returnRate / 100 / 12;
    const sFV = currentSavings * Math.pow(1 + r_a, y);
    const mFV = y > 0 ? monthlySavings * ((Math.pow(1 + r_m, y*12) - 1) / r_m) : 0;
    haveData.push(sFV + mFV);
    needData.push((res.corpusNeeded / Math.max(years,1)) * y);
  }

  const ctx = document.getElementById('growthChart').getContext('2d');
  if (growthChartInst) growthChartInst.destroy();
  growthChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'เงินที่คาดว่าจะมี', data: haveData, borderColor: '#1a56db', backgroundColor: 'rgba(26,86,219,.1)', fill: true, tension: .4, pointRadius: 0, borderWidth: 3 },
        { label: 'เป้าหมายที่ต้องการ', data: needData, borderColor: '#f05252', borderDash: [6,4], fill: false, tension: 0, pointRadius: 0, borderWidth: 2 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', labels: { font: { family: 'Sarabun' }, boxWidth: 14 } },
        tooltip: { callbacks: { label: ctx => ' ' + ctx.dataset.label + ': ' + fmtShort(ctx.raw) + ' บาท' } }
      },
      scales: {
        x: { ticks: { font: { family: 'Sarabun', size: 11 }, maxTicksLimit: 8 } },
        y: { ticks: { font: { family: 'Sarabun', size: 11 }, callback: v => fmtShort(v) } }
      }
    }
  });
}

// ── Retirement Spending Chart ─────────────────────────
function buildRetirementChart(opts, res) {
  const { retireAge, lifeExpect, postRetireReturn, inflationRate } = opts;
  const years = lifeExpect - retireAge;
  const labels = [], balData = [], drawData = [];
  let balance = res.totalHave;
  const r_m = postRetireReturn / 100 / 12;
  const inf_m = inflationRate / 100 / 12;
  let monthlyDraw = res.retireGoalFV - res.pensionFV;

  for (let y = 0; y <= years; y++) {
    labels.push((retireAge + y) + ' ปี');
    balData.push(Math.max(0, balance));
    drawData.push(monthlyDraw * 12);
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + r_m) - monthlyDraw;
      monthlyDraw *= (1 + inf_m);
      if (balance < 0) { balance = 0; break; }
    }
  }

  const ctx = document.getElementById('retirementChart').getContext('2d');
  if (retirementChartInst) retirementChartInst.destroy();
  retirementChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'เงินคงเหลือ', data: balData, backgroundColor: 'rgba(14,159,110,.6)', borderColor: '#0e9f6e', borderWidth: 1, yAxisID: 'y', type: 'bar' },
        { label: 'รายจ่ายต่อปี', data: drawData, borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,.15)', fill: true, tension: .4, pointRadius: 0, borderWidth: 2, yAxisID: 'y', type: 'line' }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top', labels: { font: { family: 'Sarabun' }, boxWidth: 14 } },
        tooltip: { callbacks: { label: ctx => ' ' + ctx.dataset.label + ': ' + fmtShort(ctx.raw) + ' บาท' } }
      },
      scales: {
        x: { ticks: { font: { family: 'Sarabun', size: 11 }, maxTicksLimit: 8 } },
        y: { ticks: { font: { family: 'Sarabun', size: 11 }, callback: v => fmtShort(v) } }
      }
    }
  });
}

// ── Breakdown Donut Chart ─────────────────────────────
function buildBreakdownChart(res, pTotals) {
  const ctx = document.getElementById('breakdownChart').getContext('2d');
  if (breakdownChartInst) breakdownChartInst.destroy();

  const pt = pTotals || { totalCashValue: 0 };
  const labels = ['เงินออมที่มีอยู่ (FV)', 'เงินออมรายเดือน (FV)', 'บำนาญ/รายได้อื่น (approx)'];
  const colors  = ['#1a56db', '#0e9f6e', '#f59e0b'];
  const data    = [Math.max(0, res.savingsFV), Math.max(0, res.monthlyFV), Math.max(0, res.pensionFV * 12 * 20)];
  if (pt.totalCashValue > 0) {
    labels.push('มูลค่าเวนคืนกรมธรรม์');
    colors.push('#7e3af2');
    data.push(pt.totalCashValue);
  }

  breakdownChartInst = new Chart(ctx, {
    type: 'doughnut',
    data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 3, borderColor: '#fff', hoverOffset: 12 }] },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { font: { family: 'Sarabun', size: 12 }, boxWidth: 14, padding: 16 } },
        tooltip: { callbacks: { label: ctx => ' ' + ctx.label + ': ' + fmtShort(ctx.raw) + ' บาท' } }
      }
    }
  });
}

// ── Scenario Comparison ───────────────────────────────
function buildScenarios(opts) {
  const rates = [3, 5, 8];
  const ids   = ['low', 'mid', 'high'];
  rates.forEach((r, i) => {
    const res = calcRetirement({ ...opts, returnRate: r });
    const gapEl     = document.getElementById(`sc-${ids[i]}-gap`);
    const monthlyEl = document.getElementById(`sc-${ids[i]}-monthly`);
    if (res.gapPositive) {
      gapEl.textContent     = fmt(res.gap);     gapEl.className     = 'sc-gap';
      monthlyEl.textContent = '+' + fmt(res.additionalMonthly) + '/เดือน'; monthlyEl.className = 'sc-monthly';
    } else {
      gapEl.textContent     = '✅ เกิน ' + fmt(Math.abs(res.gap)); gapEl.className     = 'sc-gap sc-surplus';
      monthlyEl.textContent = 'ไม่ต้องออมเพิ่ม'; monthlyEl.className = 'sc-monthly sc-surplus';
    }
  });
}

// ── Chart tab switcher ────────────────────────────────
function switchTab(name, btn) {
  document.querySelectorAll('.chart-panel').forEach(c => c.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(name + 'Chart').classList.add('active');
  const activeBtn = btn || (typeof event !== 'undefined' ? event.target : null);
  if (activeBtn) activeBtn.classList.add('active');
  const inst = { growth: growthChartInst, retirement: retirementChartInst, breakdown: breakdownChartInst }[name];
  if (inst) { inst.resize(); inst.update('none'); }
}

// ── Auto-attach all input listeners ──────────────────
function attachListeners() {
  const ids = [
    'monthlyIncome','currentSavings','monthlySavings','monthlyDebt',
    'ssoMonthly','pvdBalance','pvdMonthly','otherPension',
    'retireMonthly','inflationRate','inflationRateNum',
    'postRetireReturn','postRetireReturnNum'
  ];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => { calculate(); if (typeof triggerAutoSave === 'function') triggerAutoSave(); });
  });
  document.querySelectorAll('input[type="range"]').forEach(sl => updateSliderColor(sl));
}

// ── Init ──────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('reportDate').value = today;
  attachListeners();
  calculate();
});
