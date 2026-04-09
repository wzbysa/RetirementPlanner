/* ============================
   RetireSmart - features.js
   New Features Module
   ============================ */

// ────────────────────────────
// MODULE NAVIGATION
// ────────────────────────────
function switchModule(name) {
  document.querySelectorAll('.module-section').forEach(s => s.style.display = 'none');
  document.querySelectorAll('.modnav-btn').forEach(b => b.classList.remove('active'));
  const section = document.getElementById('module-' + name);
  if (section) section.style.display = 'block';
  document.querySelectorAll('.modnav-btn').forEach(b => {
    if (b.dataset.module === name) b.classList.add('active');
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ────────────────────────────
// GROUP 1: INSURANCE NEEDS
// ────────────────────────────

// 1a. Life Needs Analysis
function calcLifeNeeds() {
  const income   = parseFloat(document.getElementById('ln-income').value)   || 0;
  const years    = parseInt(document.getElementById('ln-years').value)       || 10;
  const debt     = parseFloat(document.getElementById('ln-debt').value)      || 0;
  const edu      = parseFloat(document.getElementById('ln-education').value) || 0;
  const existing = parseFloat(document.getElementById('ln-existing').value)  || 0;

  const incomeReplacement = income * 12 * years;
  const totalNeed = incomeReplacement + debt + edu;
  const gap = totalNeed - existing;
  const gapPositive = gap > 0;

  document.getElementById('ln-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi">
        <div class="feat-kpi-label">ทดแทนรายได้ (${years} ปี)</div>
        <div class="feat-kpi-value">${fmt(incomeReplacement)}</div>
      </div>
      <div class="feat-kpi">
        <div class="feat-kpi-label">หนี้สิน + ทุนการศึกษา</div>
        <div class="feat-kpi-value">${fmt(debt + edu)}</div>
      </div>
      <div class="feat-kpi feat-kpi-need">
        <div class="feat-kpi-label">ทุนประกันชีวิตที่ควรมี</div>
        <div class="feat-kpi-value">${fmt(totalNeed)}</div>
      </div>
      <div class="feat-kpi ${gapPositive ? 'feat-kpi-gap' : 'feat-kpi-ok'}">
        <div class="feat-kpi-label">${gapPositive ? 'ขาดอีก' : 'เพียงพอ (เกิน)'}</div>
        <div class="feat-kpi-value">${fmt(Math.abs(gap))}</div>
      </div>
    </div>
    <div class="feat-formula">
      <strong>สูตร:</strong> รายได้ × 12 × ปีที่ต้องการทดแทน + หนี้ + ทุนการศึกษา − ความคุ้มครองที่มีอยู่
    </div>
    ${gapPositive
      ? `<div class="feat-alert">⚠️ แนะนำเพิ่มทุนประกันชีวิตอีก <strong>${fmt(gap)}</strong></div>`
      : `<div class="feat-success">✅ ความคุ้มครองชีวิตเพียงพอแล้ว</div>`}
  `;
}

// 1b. Income Protection (Disability)
function calcIncomeProtection() {
  const income       = parseFloat(document.getElementById('ip-income').value)        || 0;
  const protectPct   = parseFloat(document.getElementById('ip-protect-pct').value)   || 70;
  const benefitYears = parseInt(document.getElementById('ip-benefit-period').value)   || 2;
  const currentAge   = parseInt(document.getElementById('ip-current-age').value)      || 35;
  const retireAge    = parseInt(document.getElementById('ip-retire-age').value)       || 60;

  const monthlyBenefit   = income * protectPct / 100;
  const yearsToRetire    = Math.max(0, retireAge - currentAge);
  const totalIncomeRisk  = income * 12 * yearsToRetire;

  document.getElementById('ip-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi">
        <div class="feat-kpi-label">รายได้ที่ต้องปกป้อง</div>
        <div class="feat-kpi-value">${fmt(income)}/เดือน</div>
      </div>
      <div class="feat-kpi feat-kpi-need">
        <div class="feat-kpi-label">ผลประโยชน์ที่ควรได้ (${protectPct}%)</div>
        <div class="feat-kpi-value">${fmt(monthlyBenefit)}/เดือน</div>
      </div>
      <div class="feat-kpi">
        <div class="feat-kpi-label">ระยะเวลารับผลประโยชน์</div>
        <div class="feat-kpi-value">${benefitYears} ปี</div>
      </div>
      <div class="feat-kpi feat-kpi-gap">
        <div class="feat-kpi-label">รายได้รวมที่เสี่ยงจนถึงเกษียณ</div>
        <div class="feat-kpi-value">${fmt(totalIncomeRisk)}</div>
      </div>
    </div>
    <div class="feat-formula">
      💡 แนะนำประกันทุพพลภาพที่คุ้มครอง <strong>${fmt(monthlyBenefit)}/เดือน</strong><br>
      ระยะเวลาคุ้มครอง: จนถึงอายุ ${retireAge} ปี (อีก ${yearsToRetire} ปี)<br>
      หรือแบบที่จ่ายผลประโยชน์ ${benefitYears} ปีต่อครั้งที่ทุพพลภาพ
    </div>
  `;
}

// 1c. CI (Critical Illness) Needs
function calcCINeeds() {
  const income   = parseFloat(document.getElementById('ci-income').value)   || 0;
  const age      = parseInt(document.getElementById('ci-age').value)         || 35;
  const existing = parseFloat(document.getElementById('ci-existing').value)  || 0;

  // Multiplier based on age: younger = more years of income at risk
  const multiplier = age < 40 ? 5 : age < 50 ? 4 : 3;
  const recommended = income * 12 * multiplier;
  const gap = Math.max(0, recommended - existing);
  const gapPositive = gap > 0;

  document.getElementById('ci-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi">
        <div class="feat-kpi-label">รายได้ต่อปี</div>
        <div class="feat-kpi-value">${fmt(income * 12)}</div>
      </div>
      <div class="feat-kpi">
        <div class="feat-kpi-label">ตัวคูณตามอายุ (${age} ปี)</div>
        <div class="feat-kpi-value">${multiplier} เท่า</div>
      </div>
      <div class="feat-kpi feat-kpi-need">
        <div class="feat-kpi-label">วงเงิน CI ที่แนะนำ</div>
        <div class="feat-kpi-value">${fmt(recommended)}</div>
      </div>
      <div class="feat-kpi ${gapPositive ? 'feat-kpi-gap' : 'feat-kpi-ok'}">
        <div class="feat-kpi-label">${gapPositive ? 'ขาดอีก' : 'เพียงพอแล้ว'}</div>
        <div class="feat-kpi-value">${fmt(Math.abs(gap))}</div>
      </div>
    </div>
    <div class="feat-formula">
      <strong>หลักการ:</strong> อายุ &lt;40 = 5×รายได้ปี | 40-49 = 4× | 50+ = 3×<br>
      วงเงิน CI ควรครอบคลุมค่ารักษา ค่าดูแลระหว่างพักฟื้น และรายได้ที่ขาดหาย
    </div>
    ${gapPositive
      ? `<div class="feat-alert">⚠️ แนะนำเพิ่มวงเงิน CI อีก <strong>${fmt(gap)}</strong></div>`
      : `<div class="feat-success">✅ ความคุ้มครอง CI เพียงพอแล้ว</div>`}
  `;
}

// ────────────────────────────
// GROUP 2: GOAL-BASED PLANNING
// ────────────────────────────

// 2a. Child Education Savings
function calcEducationSavings() {
  const childAge    = parseInt(document.getElementById('ed-child-age').value)   || 5;
  const univAge     = parseInt(document.getElementById('ed-univ-age').value)     || 18;
  const targetToday = parseFloat(document.getElementById('ed-target').value)     || 1000000;
  const edInf       = parseFloat(document.getElementById('ed-inflation').value)  || 5;
  const ret         = parseFloat(document.getElementById('ed-return').value)     || 5;
  const curSavings  = parseFloat(document.getElementById('ed-current').value)    || 0;

  const yearsToUniv = Math.max(0, univAge - childAge);
  const r_m = ret / 100 / 12;
  const fvTarget  = targetToday * Math.pow(1 + edInf / 100, yearsToUniv);
  const fvCurrent = curSavings * Math.pow(1 + ret / 100, yearsToUniv);
  const gap = Math.max(0, fvTarget - fvCurrent);

  let monthlyNeeded = 0;
  if (gap > 0 && yearsToUniv > 0) {
    monthlyNeeded = gap * r_m / (Math.pow(1 + r_m, yearsToUniv * 12) - 1);
  }

  document.getElementById('ed-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi">
        <div class="feat-kpi-label">อีกกี่ปีจนเข้ามหาลัย</div>
        <div class="feat-kpi-value">${yearsToUniv} ปี</div>
      </div>
      <div class="feat-kpi feat-kpi-need">
        <div class="feat-kpi-label">ค่าเล่าเรียน (มูลค่าอนาคต)</div>
        <div class="feat-kpi-value">${fmt(fvTarget)}</div>
      </div>
      <div class="feat-kpi feat-kpi-have">
        <div class="feat-kpi-label">เงินออมปัจจุบัน (มูลค่าอนาคต)</div>
        <div class="feat-kpi-value">${fmt(fvCurrent)}</div>
      </div>
      <div class="feat-kpi feat-kpi-monthly">
        <div class="feat-kpi-label">ออมเพิ่มต่อเดือน</div>
        <div class="feat-kpi-value">${monthlyNeeded > 0 ? fmt(monthlyNeeded) + '/เดือน' : '✅ เพียงพอ'}</div>
      </div>
    </div>
    ${gap > 0
      ? `<div class="feat-alert">💡 ออมเพิ่มเดือนละ <strong>${fmt(monthlyNeeded)}</strong> เพื่อให้เพียงพอกับค่าเล่าเรียน</div>`
      : `<div class="feat-success">✅ เงินออมปัจจุบันเพียงพอกับเป้าหมายการศึกษาแล้ว</div>`}
  `;
}

// 2b. Goal FV Calculator (House / Car / อื่นๆ)
function calcGoalFV() {
  const goalName   = document.getElementById('gf-name').value.trim() || 'เป้าหมาย';
  const target     = parseFloat(document.getElementById('gf-target').value)   || 0;
  const years      = parseInt(document.getElementById('gf-years').value)       || 5;
  const inflation  = parseFloat(document.getElementById('gf-inflation').value) || 3;
  const ret        = parseFloat(document.getElementById('gf-return').value)    || 5;
  const curSavings = parseFloat(document.getElementById('gf-current').value)   || 0;

  const r_m = ret / 100 / 12;
  const fvTarget  = target * Math.pow(1 + inflation / 100, years);
  const fvCurrent = curSavings * Math.pow(1 + ret / 100, years);
  const gap = Math.max(0, fvTarget - fvCurrent);

  let monthlyNeeded = 0;
  if (gap > 0 && years > 0) {
    monthlyNeeded = gap * r_m / (Math.pow(1 + r_m, years * 12) - 1);
  }

  document.getElementById('gf-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi feat-kpi-need">
        <div class="feat-kpi-label">${goalName} (มูลค่าอนาคต)</div>
        <div class="feat-kpi-value">${fmt(fvTarget)}</div>
      </div>
      <div class="feat-kpi feat-kpi-have">
        <div class="feat-kpi-label">เงินออมปัจจุบัน (มูลค่าอนาคต)</div>
        <div class="feat-kpi-value">${fmt(fvCurrent)}</div>
      </div>
      <div class="feat-kpi ${gap > 0 ? 'feat-kpi-gap' : 'feat-kpi-ok'}">
        <div class="feat-kpi-label">ส่วนต่างที่ขาด</div>
        <div class="feat-kpi-value">${gap > 0 ? fmt(gap) : '✅ เพียงพอ'}</div>
      </div>
      <div class="feat-kpi feat-kpi-monthly">
        <div class="feat-kpi-label">ออมต่อเดือน</div>
        <div class="feat-kpi-value">${monthlyNeeded > 0 ? fmt(monthlyNeeded) + '/เดือน' : '✅ ไม่ต้องออมเพิ่ม'}</div>
      </div>
    </div>
    ${gap > 0
      ? `<div class="feat-alert">💡 ออมเพิ่ม <strong>${fmt(monthlyNeeded)}/เดือน</strong> เป็นเวลา ${years} ปี เพื่อบรรลุเป้าหมาย</div>`
      : `<div class="feat-success">✅ เงินออมปัจจุบันเพียงพอกับเป้าหมายนี้แล้ว</div>`}
  `;
}

// 2c. Emergency Fund Calculator
function calcEmergencyFund() {
  const monthlyExp  = parseFloat(document.getElementById('ef-expenses').value)  || 0;
  const targetMonths = parseInt(document.getElementById('ef-months').value)     || 6;
  const currentFund  = parseFloat(document.getElementById('ef-current').value)  || 0;

  const required = monthlyExp * targetMonths;
  const gap = required - currentFund;
  const coverageMonths = monthlyExp > 0 ? (currentFund / monthlyExp).toFixed(1) : 0;

  let status, statusClass;
  if (currentFund >= required)            { status = '✅ เพียงพอมาก — กองทุนฉุกเฉินสมบูรณ์'; statusClass = 'feat-success'; }
  else if (currentFund >= monthlyExp * 3) { status = '⚠️ พอขั้นต่ำ — แนะนำเพิ่มให้ครบ ' + targetMonths + ' เดือน'; statusClass = 'feat-warning'; }
  else                                    { status = '🚨 ไม่เพียงพอ — ต้องเร่งสะสมกองทุนฉุกเฉิน'; statusClass = 'feat-alert'; }

  document.getElementById('ef-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi">
        <div class="feat-kpi-label">ค่าใช้จ่ายต่อเดือน</div>
        <div class="feat-kpi-value">${fmt(monthlyExp)}</div>
      </div>
      <div class="feat-kpi feat-kpi-need">
        <div class="feat-kpi-label">ต้องมี (${targetMonths} เดือน)</div>
        <div class="feat-kpi-value">${fmt(required)}</div>
      </div>
      <div class="feat-kpi feat-kpi-have">
        <div class="feat-kpi-label">มีอยู่แล้ว</div>
        <div class="feat-kpi-value">${fmt(currentFund)}</div>
      </div>
      <div class="feat-kpi ${gap > 0 ? 'feat-kpi-gap' : 'feat-kpi-ok'}">
        <div class="feat-kpi-label">${gap > 0 ? 'ขาดอีก' : 'ส่วนเกิน'}</div>
        <div class="feat-kpi-value">${fmt(Math.abs(gap))}</div>
      </div>
    </div>
    <div class="${statusClass}">${status}<br>คุณมีเงินสำรองใช้ได้ <strong>${coverageMonths} เดือน</strong></div>
  `;
}

// ────────────────────────────
// GROUP 3: FINANCIAL HEALTH
// ────────────────────────────

// 3a. Net Worth Calculator
function calcNetWorth() {
  const cash      = parseFloat(document.getElementById('nw-cash').value)        || 0;
  const invest    = parseFloat(document.getElementById('nw-invest').value)      || 0;
  const property  = parseFloat(document.getElementById('nw-property').value)    || 0;
  const vehicle   = parseFloat(document.getElementById('nw-vehicle').value)     || 0;
  const otherA    = parseFloat(document.getElementById('nw-other-assets').value)|| 0;

  const mortgage  = parseFloat(document.getElementById('nw-mortgage').value)    || 0;
  const carLoan   = parseFloat(document.getElementById('nw-carloan').value)     || 0;
  const personal  = parseFloat(document.getElementById('nw-personal').value)    || 0;
  const cc        = parseFloat(document.getElementById('nw-cc').value)          || 0;
  const otherD    = parseFloat(document.getElementById('nw-other-debt').value)  || 0;

  const totalAssets      = cash + invest + property + vehicle + otherA;
  const totalLiabilities = mortgage + carLoan + personal + cc + otherD;
  const netWorth         = totalAssets - totalLiabilities;
  const debtRatio        = totalAssets > 0 ? (totalLiabilities / totalAssets * 100).toFixed(1) : 0;

  let status, statusClass;
  if (netWorth > 0 && debtRatio < 30)      { status = '✅ สุขภาพการเงินดีมาก'; statusClass = 'feat-success'; }
  else if (netWorth > 0 && debtRatio < 50) { status = '⚠️ ดี แต่หนี้ยังสูงอยู่ ควรลดลง'; statusClass = 'feat-warning'; }
  else if (netWorth > 0)                   { status = '⚠️ หนี้สูงมาก — ควรเร่งชำระ'; statusClass = 'feat-warning'; }
  else                                     { status = '🚨 สินทรัพย์สุทธิติดลบ — ต้องปรับแผนการเงิน'; statusClass = 'feat-alert'; }

  document.getElementById('nw-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi feat-kpi-have">
        <div class="feat-kpi-label">สินทรัพย์รวม</div>
        <div class="feat-kpi-value">${fmt(totalAssets)}</div>
      </div>
      <div class="feat-kpi feat-kpi-gap">
        <div class="feat-kpi-label">หนี้สินรวม</div>
        <div class="feat-kpi-value">${fmt(totalLiabilities)}</div>
      </div>
      <div class="feat-kpi ${netWorth >= 0 ? 'feat-kpi-ok' : 'feat-kpi-gap'}">
        <div class="feat-kpi-label">สินทรัพย์สุทธิ (Net Worth)</div>
        <div class="feat-kpi-value">${fmt(netWorth)}</div>
      </div>
      <div class="feat-kpi">
        <div class="feat-kpi-label">อัตราหนี้ต่อสินทรัพย์</div>
        <div class="feat-kpi-value">${debtRatio}%</div>
      </div>
    </div>
    <div class="${statusClass}">${status}</div>
  `;
}

// 3b. Cash Flow Analysis
function calcCashFlow() {
  const salary  = parseFloat(document.getElementById('cf-salary').value)        || 0;
  const bonus   = parseFloat(document.getElementById('cf-bonus').value)         || 0;
  const otherI  = parseFloat(document.getElementById('cf-other-inc').value)     || 0;

  const housing = parseFloat(document.getElementById('cf-housing').value)       || 0;
  const food    = parseFloat(document.getElementById('cf-food').value)          || 0;
  const trans   = parseFloat(document.getElementById('cf-transport').value)     || 0;
  const utils   = parseFloat(document.getElementById('cf-utilities').value)     || 0;
  const insur   = parseFloat(document.getElementById('cf-insurance').value)     || 0;
  const entert  = parseFloat(document.getElementById('cf-entertainment').value) || 0;
  const otherE  = parseFloat(document.getElementById('cf-other-exp').value)     || 0;

  const totalIncome   = salary + (bonus / 12) + otherI;
  const totalExpenses = housing + food + trans + utils + insur + entert + otherE;
  const surplus       = totalIncome - totalExpenses;
  const savingsRate   = totalIncome > 0 ? (surplus / totalIncome * 100).toFixed(1) : 0;

  let srStatus, srClass;
  if (savingsRate >= 20)    { srStatus = '✅ ออมดีมาก (≥20%) — ยอดเยี่ยม!'; srClass = 'feat-success'; }
  else if (savingsRate >= 10){ srStatus = '⚠️ ออมพอสมควร (10-20%) — แนะนำเพิ่มขึ้น'; srClass = 'feat-warning'; }
  else if (savingsRate > 0) { srStatus = '⚠️ ออมน้อยเกินไป (<10%) — ต้องตัดค่าใช้จ่าย'; srClass = 'feat-warning'; }
  else                      { srStatus = '🚨 รายจ่ายเกินรายรับ — ต้องจัดการทันที!'; srClass = 'feat-alert'; }

  document.getElementById('cf-result').innerHTML = `
    <div class="feat-result-grid">
      <div class="feat-kpi feat-kpi-have">
        <div class="feat-kpi-label">รายรับรวม/เดือน</div>
        <div class="feat-kpi-value">${fmt(totalIncome)}</div>
      </div>
      <div class="feat-kpi feat-kpi-gap">
        <div class="feat-kpi-label">รายจ่ายรวม/เดือน</div>
        <div class="feat-kpi-value">${fmt(totalExpenses)}</div>
      </div>
      <div class="feat-kpi ${surplus >= 0 ? 'feat-kpi-ok' : 'feat-kpi-gap'}">
        <div class="feat-kpi-label">${surplus >= 0 ? 'เงินเหลือออม/ลงทุน' : 'ขาดดุล'}/เดือน</div>
        <div class="feat-kpi-value">${fmt(Math.abs(surplus))}</div>
      </div>
      <div class="feat-kpi feat-kpi-monthly">
        <div class="feat-kpi-label">อัตราการออม</div>
        <div class="feat-kpi-value">${savingsRate}%</div>
      </div>
    </div>
    <div class="${srClass}">${srStatus}</div>
  `;
}

// 3c. Financial Health Score
function calcHealthScore() {
  const monthlyIncome  = parseFloat(document.getElementById('monthlyIncome')?.value)  || 0;
  const monthlyDebt    = parseFloat(document.getElementById('monthlyDebt')?.value)    || 0;
  const monthlySavings = parseFloat(document.getElementById('monthlySavings')?.value) || 0;
  const currentSavings = parseFloat(document.getElementById('currentSavings')?.value) || 0;
  const currentAge     = parseInt(document.getElementById('currentAge')?.value)        || 35;
  const retireAge      = parseInt(document.getElementById('retireAge')?.value)         || 60;

  // Emergency Fund Score (0-25)
  const monthlyExp = parseFloat(document.getElementById('ef-expenses')?.value) || monthlyIncome * 0.7;
  const currentEF  = parseFloat(document.getElementById('ef-current')?.value)  || 0;
  const efMonths   = monthlyExp > 0 ? currentEF / monthlyExp : 0;
  const efScore    = efMonths >= 6 ? 25 : efMonths >= 3 ? 15 : efMonths >= 1 ? 8 : 0;

  // Debt-to-Income Score (0-20)
  const dti     = monthlyIncome > 0 ? monthlyDebt / monthlyIncome : 0;
  const diScore = dti <= 0.15 ? 20 : dti <= 0.28 ? 15 : dti <= 0.36 ? 10 : dti <= 0.50 ? 5 : 0;

  // Savings Rate Score (0-20)
  const sr      = monthlyIncome > 0 ? monthlySavings / monthlyIncome : 0;
  const srScore = sr >= 0.20 ? 20 : sr >= 0.15 ? 15 : sr >= 0.10 ? 10 : sr >= 0.05 ? 5 : 0;

  // Insurance Coverage Score (0-20)
  const pTotals = (typeof getPolicyTotals === 'function')
    ? getPolicyTotals()
    : { totalLifeCover: 0, hasHealthCover: false, hasCICover: false };
  const annualIncome = monthlyIncome * 12;
  let insScore = 0;
  if (pTotals.totalLifeCover >= annualIncome * 5) insScore += 8;
  else if (pTotals.totalLifeCover >= annualIncome * 2) insScore += 4;
  if (pTotals.hasHealthCover) insScore += 6;
  if (pTotals.hasCICover) insScore += 6;
  insScore = Math.min(20, insScore);

  // Retirement Readiness Score (0-15)
  const yearsToRetire = Math.max(0, retireAge - currentAge);
  const r_m = 0.05 / 12;
  const projSavings = currentSavings * Math.pow(1.05, yearsToRetire)
    + (monthlySavings > 0 ? monthlySavings * ((Math.pow(1 + r_m, yearsToRetire * 12) - 1) / r_m) : 0);
  const retireTarget = annualIncome * 12;
  const retireRatio  = retireTarget > 0 ? projSavings / retireTarget : 0;
  const retireScore  = retireRatio >= 1 ? 15 : retireRatio >= 0.7 ? 10 : retireRatio >= 0.4 ? 6 : retireRatio >= 0.2 ? 3 : 0;

  const total = efScore + diScore + srScore + insScore + retireScore;

  let grade, gradeClass, description;
  if (total >= 85)      { grade = 'A'; gradeClass = 'grade-a'; description = 'สุขภาพการเงินดีเยี่ยม'; }
  else if (total >= 70) { grade = 'B'; gradeClass = 'grade-b'; description = 'สุขภาพการเงินดี'; }
  else if (total >= 55) { grade = 'C'; gradeClass = 'grade-c'; description = 'สุขภาพการเงินพอใช้'; }
  else if (total >= 40) { grade = 'D'; gradeClass = 'grade-d'; description = 'ต้องปรับปรุง'; }
  else                  { grade = 'F'; gradeClass = 'grade-f'; description = 'ต้องการความช่วยเหลือเร่งด่วน'; }

  const barItem = (label, score, max) => `
    <div class="hb-item">
      <span class="hb-label">${label}</span>
      <div class="hb-bar"><div class="hb-fill" style="width:${(score / max * 100).toFixed(0)}%"></div></div>
      <span class="hb-score">${score}/${max}</span>
    </div>`;

  document.getElementById('hs-result').innerHTML = `
    <div class="health-score-display">
      <div class="health-grade ${gradeClass}">${grade}</div>
      <div class="health-score-num">${total}<span>/100</span></div>
      <div class="health-score-desc">${description}</div>
    </div>
    <div class="health-breakdown">
      ${barItem('กองทุนฉุกเฉิน', efScore, 25)}
      ${barItem('อัตราหนี้ต่อรายได้', diScore, 20)}
      ${barItem('อัตราการออม', srScore, 20)}
      ${barItem('ความคุ้มครองประกัน', insScore, 20)}
      ${barItem('ความพร้อมเกษียณ', retireScore, 15)}
    </div>
    <div class="hs-tips">
      ${efScore < 15   ? '<div class="hs-tip">💡 เพิ่มกองทุนฉุกเฉินให้ครบ 3-6 เดือนก่อนเป็นอันดับแรก</div>' : ''}
      ${diScore < 10   ? '<div class="hs-tip">💡 อัตราหนี้สูงเกินไป — พิจารณาแผนชำระหนี้เร็วขึ้น</div>' : ''}
      ${srScore < 10   ? '<div class="hs-tip">💡 เพิ่มอัตราการออมให้ถึง 15-20% ของรายได้</div>' : ''}
      ${insScore < 10  ? '<div class="hs-tip">💡 ยังขาดความคุ้มครองประกัน — เพิ่มทุนชีวิต/สุขภาพ/CI</div>' : ''}
      ${retireScore < 6? '<div class="hs-tip">💡 เงินออมเกษียณยังน้อย — เพิ่มเงินออมหรือลงทุนผลตอบแทนสูงขึ้น</div>' : ''}
    </div>
  `;
}

// ────────────────────────────
// 3d. DEBT PAYOFF PLANNER
// ────────────────────────────
let debtList = [];

function addDebt() {
  const name    = document.getElementById('dp-name').value.trim();
  const balance = parseFloat(document.getElementById('dp-balance').value) || 0;
  const rate    = parseFloat(document.getElementById('dp-rate').value)    || 0;
  const minPay  = parseFloat(document.getElementById('dp-min').value)     || 0;

  if (!name || balance <= 0) {
    alert('กรุณากรอกชื่อหนี้และยอดหนี้คงเหลือ');
    return;
  }
  debtList.push({ id: Date.now(), name, balance, rate, minPay });
  ['dp-name','dp-balance','dp-rate','dp-min'].forEach(id => document.getElementById(id).value = '');
  renderDebtList();
}

function removeDebt(id) {
  debtList = debtList.filter(d => d.id !== id);
  renderDebtList();
  document.getElementById('dp-result').innerHTML = '';
}

function renderDebtList() {
  const container = document.getElementById('dp-debt-list');
  if (debtList.length === 0) {
    container.innerHTML = '<div class="dp-empty">ยังไม่มีหนี้ที่บันทึกไว้</div>';
    return;
  }
  container.innerHTML = debtList.map(d => `
    <div class="dp-debt-item">
      <div class="dp-debt-info">
        <strong>${d.name}</strong>
        <span>ยอด: ${fmt(d.balance)} | ดอกเบี้ย: ${d.rate}%/ปี | ขั้นต่ำ: ${fmt(d.minPay)}/เดือน</span>
      </div>
      <button class="dp-remove-btn" onclick="removeDebt(${d.id})">✕</button>
    </div>
  `).join('');
}

function simulateDebtPayoff(debts, extra) {
  const ds = debts.map(d => ({ ...d, cur: d.balance }));
  let months = 0, totalInterest = 0;
  while (ds.some(d => d.cur > 0.01) && months < 600) {
    months++;
    let extraLeft = extra;
    // Apply extra to first active debt in order
    let extraApplied = false;
    for (let i = 0; i < ds.length; i++) {
      if (ds[i].cur <= 0.01) continue;
      const interest = ds[i].cur * (ds[i].rate / 100 / 12);
      totalInterest += interest;
      let payment = ds[i].minPay;
      if (!extraApplied) { payment += extraLeft; extraApplied = true; }
      payment = Math.min(payment, ds[i].cur + interest);
      ds[i].cur = Math.max(0, ds[i].cur + interest - payment);
    }
  }
  return { months, totalInterest, order: debts };
}

function calcDebtPayoff() {
  if (debtList.length === 0) {
    alert('กรุณาเพิ่มหนี้อย่างน้อย 1 รายการ');
    return;
  }
  const extra = parseFloat(document.getElementById('dp-extra').value) || 0;

  const snowball  = simulateDebtPayoff([...debtList].sort((a,b) => a.balance - b.balance), extra);
  const avalanche = simulateDebtPayoff([...debtList].sort((a,b) => b.rate - a.rate), extra);
  const minOnly   = simulateDebtPayoff([...debtList].sort((a,b) => a.balance - b.balance), 0);

  const savedVsMin = minOnly.totalInterest - avalanche.totalInterest;

  document.getElementById('dp-result').innerHTML = `
    <div class="dp-comparison">
      <div class="dp-strategy">
        <div class="dp-strategy-title">❄️ Snowball</div>
        <div class="dp-strategy-sub">ยอดน้อยก่อน</div>
        <div class="dp-strategy-months">${snowball.months} เดือน</div>
        <div class="dp-strategy-interest">ดอกเบี้ยรวม ${fmt(snowball.totalInterest)}</div>
        <div class="dp-order">ลำดับ: ${snowball.order.map(d => d.name).join(' → ')}</div>
      </div>
      <div class="dp-strategy dp-strategy-best">
        <div class="dp-strategy-title">🌊 Avalanche</div>
        <div class="dp-strategy-sub">ดอกเบี้ยสูงก่อน ⭐ ประหยัดที่สุด</div>
        <div class="dp-strategy-months">${avalanche.months} เดือน</div>
        <div class="dp-strategy-interest">ดอกเบี้ยรวม ${fmt(avalanche.totalInterest)}</div>
        <div class="dp-order">ลำดับ: ${avalanche.order.map(d => d.name).join(' → ')}</div>
      </div>
    </div>
    <div class="feat-success">
      💰 Avalanche ประหยัดดอกเบี้ยได้ <strong>${fmt(Math.max(0, snowball.totalInterest - avalanche.totalInterest))}</strong> เทียบกับ Snowball<br>
      🚀 เทียบกับจ่ายขั้นต่ำอย่างเดียว ประหยัดดอกเบี้ยได้ <strong>${fmt(Math.max(0, savedVsMin))}</strong>
    </div>
  `;
}

// ────────────────────────────
// GROUP 4: RETIREMENT EXTENSIONS
// ────────────────────────────

// 4a. Monte Carlo Simulation
let monteCarloChart = null;

function normalRandom(mean, std) {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  return mean + std * z;
}

function runMonteCarlo() {
  const btn = document.getElementById('mc-run-btn');
  btn.textContent = '⏳ กำลังจำลอง 1,000 สถานการณ์...';
  btn.disabled = true;

  // Defer to allow UI update
  setTimeout(() => {
    const N           = 1000;
    const currentAge  = parseInt(document.getElementById('currentAge').value)    || 35;
    const retireAge   = parseInt(document.getElementById('retireAge').value)     || 60;
    const lifeExpect  = parseInt(document.getElementById('lifeExpect').value)    || 85;
    const returnRate  = parseFloat(document.getElementById('returnRate').value)  || 5;
    const inflRate    = parseFloat(document.getElementById('inflationRate').value)|| 3;
    const postRet     = parseFloat(document.getElementById('postRetireReturn').value)||3;
    const stdDev      = parseFloat(document.getElementById('mc-stddev').value)   || 3;
    const monthlyInc  = parseFloat(document.getElementById('monthlyIncome').value)|| 0;
    const curSavings  = parseFloat(document.getElementById('currentSavings').value)||0;
    const monSavings  = parseFloat(document.getElementById('monthlySavings').value)||0;
    const monthDebt   = parseFloat(document.getElementById('monthlyDebt').value) || 0;
    const pvdBal      = parseFloat(document.getElementById('pvdBalance').value)  || 0;
    const pvdMon      = parseFloat(document.getElementById('pvdMonthly').value)  || 0;
    const ssoMon      = parseFloat(document.getElementById('ssoMonthly').value)  || 0;
    const othPension  = parseFloat(document.getElementById('otherPension').value)|| 0;

    const pTotals = (typeof getPolicyTotals === 'function') ? getPolicyTotals() : { totalCashValue: 0, totalPensionPerMonth: 0 };
    const totalCurSavings = curSavings + pvdBal + pTotals.totalCashValue;
    const totalMonSavings = Math.max(0, monSavings - monthDebt) + pvdMon;
    const pensionIncome   = ssoMon + othPension + pTotals.totalPensionPerMonth;

    const goalType = document.querySelector('input[name="goalType"]:checked')?.value || 'percent';
    let retireGoal;
    if (goalType === 'percent') {
      retireGoal = monthlyInc * (parseFloat(document.getElementById('incomePercent').value) || 70) / 100;
    } else {
      retireGoal = parseFloat(document.getElementById('retireMonthly').value) || 0;
    }

    const yearsToRetire = Math.max(0, retireAge - currentAge);
    const yearsInRetire = Math.max(0, lifeExpect - retireAge);
    const totalYears    = yearsToRetire + yearsInRetire + 1;

    let successes = 0;
    const allPaths = [];

    for (let sim = 0; sim < N; sim++) {
      let bal = totalCurSavings;
      const path = [bal];

      // Accumulation
      for (let y = 0; y < yearsToRetire; y++) {
        const r = Math.max(-0.5, normalRandom(returnRate / 100, stdDev / 100));
        bal = bal * (1 + r) + totalMonSavings * 12;
        path.push(bal);
      }

      // Drawdown
      let monthDraw = Math.max(0, retireGoal - pensionIncome);
      const postStd = stdDev * 0.5;
      for (let y = 0; y < yearsInRetire; y++) {
        const r = Math.max(-0.5, normalRandom(postRet / 100, postStd / 100));
        bal = bal * (1 + r) - monthDraw * 12;
        monthDraw *= (1 + inflRate / 100);
        if (bal < 0) bal = 0;
        path.push(bal);
      }

      if (bal >= 0) successes++;
      allPaths.push(path);
    }

    const successRate = (successes / N * 100).toFixed(1);

    // Percentile lines
    const p10 = [], p50 = [], p90 = [];
    for (let y = 0; y < totalYears; y++) {
      const vals = allPaths.map(p => p[y] ?? 0).sort((a, b) => a - b);
      p10.push(vals[Math.floor(N * 0.10)]);
      p50.push(vals[Math.floor(N * 0.50)]);
      p90.push(vals[Math.floor(N * 0.90)]);
    }
    const labels = Array.from({ length: totalYears }, (_, i) => (currentAge + i) + ' ปี');

    let statusMsg, statusClass;
    const sr = parseFloat(successRate);
    if (sr >= 90)      { statusMsg = '✅ แผนมั่นคงมาก — โอกาสสำเร็จสูงกว่า 90%'; statusClass = 'feat-success'; }
    else if (sr >= 75) { statusMsg = '⚠️ แผนค่อนข้างดี — แนะนำออมเพิ่มเพื่อความมั่นคง'; statusClass = 'feat-warning'; }
    else if (sr >= 50) { statusMsg = '⚠️ มีความเสี่ยงปานกลาง — ควรปรับเพิ่มเงินออม'; statusClass = 'feat-warning'; }
    else               { statusMsg = '🚨 ความเสี่ยงสูงมาก — ต้องปรับแผนอย่างเร่งด่วน'; statusClass = 'feat-alert'; }

    document.getElementById('mc-result').innerHTML = `
      <div class="mc-success-display">
        <div class="mc-rate ${sr >= 75 ? 'mc-rate-good' : 'mc-rate-bad'}">${successRate}%</div>
        <div class="mc-rate-label">โอกาสที่แผนเกษียณจะสำเร็จ</div>
        <div class="mc-sim-count">จำลอง ${N.toLocaleString()} สถานการณ์ | ส่วนเบี่ยงเบน ±${stdDev}% ต่อปี</div>
      </div>
      <div class="${statusClass}" style="margin-bottom:12px">${statusMsg}</div>
      <div style="position:relative;height:240px"><canvas id="mcChart"></canvas></div>
    `;

    const ctx = document.getElementById('mcChart').getContext('2d');
    if (monteCarloChart) monteCarloChart.destroy();
    monteCarloChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          { label: 'กรณีดี (90th %ile)',  data: p90, borderColor: '#0e9f6e', backgroundColor: 'rgba(14,159,110,.1)',  fill: false, tension: .4, pointRadius: 0, borderWidth: 2 },
          { label: 'กรณีกลาง (50th %ile)', data: p50, borderColor: '#1a56db', backgroundColor: 'rgba(26,86,219,.15)', fill: true,  tension: .4, pointRadius: 0, borderWidth: 3 },
          { label: 'กรณีแย่ (10th %ile)',  data: p10, borderColor: '#f05252', backgroundColor: 'rgba(240,82,82,.1)',  fill: false, tension: .4, pointRadius: 0, borderWidth: 2 },
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { font: { family: 'Sarabun' }, boxWidth: 14 } },
          tooltip: { callbacks: { label: c => ' ' + c.dataset.label + ': ' + fmtShort(c.raw) + ' บาท' } }
        },
        scales: {
          x: { ticks: { font: { family: 'Sarabun', size: 11 }, maxTicksLimit: 10 } },
          y: { ticks: { font: { family: 'Sarabun', size: 11 }, callback: v => fmtShort(v) } }
        }
      }
    });

    btn.textContent = '🎲 จำลองใหม่';
    btn.disabled = false;
  }, 50);
}

// 4b. Inflation Stress Test
function runInflationStressTest() {
  const currentAge  = parseInt(document.getElementById('currentAge').value)     || 35;
  const retireAge   = parseInt(document.getElementById('retireAge').value)      || 60;
  const lifeExpect  = parseInt(document.getElementById('lifeExpect').value)     || 85;
  const monthlyInc  = parseFloat(document.getElementById('monthlyIncome').value)|| 0;
  const returnRate  = parseFloat(document.getElementById('returnRate').value)   || 5;
  const postRet     = parseFloat(document.getElementById('postRetireReturn').value)||3;
  const curSavings  = parseFloat(document.getElementById('currentSavings').value)||0;
  const monSavings  = parseFloat(document.getElementById('monthlySavings').value)||0;
  const monthDebt   = parseFloat(document.getElementById('monthlyDebt').value)  || 0;
  const pvdBal      = parseFloat(document.getElementById('pvdBalance').value)   || 0;
  const pvdMon      = parseFloat(document.getElementById('pvdMonthly').value)   || 0;
  const ssoMon      = parseFloat(document.getElementById('ssoMonthly').value)   || 0;
  const othPension  = parseFloat(document.getElementById('otherPension').value) || 0;

  const pTotals = (typeof getPolicyTotals === 'function') ? getPolicyTotals() : { totalCashValue: 0, totalPensionPerMonth: 0 };
  const totalCurSavings = curSavings + pvdBal + pTotals.totalCashValue;
  const totalMonSavings = Math.max(0, monSavings - monthDebt) + pvdMon;
  const pensionIncome   = ssoMon + othPension + pTotals.totalPensionPerMonth;

  const goalType = document.querySelector('input[name="goalType"]:checked')?.value || 'percent';
  let retireGoal;
  if (goalType === 'percent') {
    retireGoal = monthlyInc * (parseFloat(document.getElementById('incomePercent').value) || 70) / 100;
  } else {
    retireGoal = parseFloat(document.getElementById('retireMonthly').value) || 0;
  }

  const baseOpts = {
    currentAge, retireAge, lifeExpect, monthlyIncome: monthlyInc,
    currentSavings: totalCurSavings, monthlySavings: totalMonSavings,
    pensionIncome, retireMonthlyGoal: retireGoal, returnRate, postRetireReturn: postRet
  };

  const scenarios = [
    { label: '🌤️ เงินเฟ้อต่ำ',     inf: 2, cls: 'scenario-high' },
    { label: '📊 เงินเฟ้อปานกลาง', inf: 3, cls: 'scenario-mid'  },
    { label: '🌡️ เงินเฟ้อสูง',      inf: 5, cls: 'scenario-low'  },
    { label: '🔥 เงินเฟ้อสูงมาก',   inf: 7, cls: 'scenario-low'  },
  ];

  document.getElementById('ist-result').innerHTML = `
    <div class="ist-grid">
      ${scenarios.map(s => {
        const r = calcRetirement({ ...baseOpts, inflationRate: s.inf });
        return `
          <div class="scenario ${s.cls}">
            <div class="sc-title">${s.label}</div>
            <div class="sc-return">เงินเฟ้อ: ${s.inf}% ต่อปี</div>
            <div class="sc-gap ${r.gapPositive ? '' : 'sc-surplus'}">${r.gapPositive ? fmt(r.gap) : '✅ เกิน ' + fmt(Math.abs(r.gap))}</div>
            <div class="sc-label">ส่วนต่าง</div>
            <div class="sc-monthly ${r.gapPositive ? '' : 'sc-surplus'}">${r.gapPositive ? '+' + fmt(r.additionalMonthly) + '/เดือน' : 'ไม่ต้องออมเพิ่ม'}</div>
            <div class="sc-label">ออมเพิ่ม/เดือน</div>
          </div>`;
      }).join('')}
    </div>
  `;
}

// 4c. SSO Section 33 Calculator
function calcSSO33() {
  const contribYears = parseFloat(document.getElementById('sso33-years').value) || 0;
  const avgWage      = parseFloat(document.getElementById('sso33-wage').value)  || 15000;
  const currentAge   = parseInt(document.getElementById('sso33-age').value)     || 35;

  const cappedWage    = Math.min(avgWage, 15000);
  const contribMonths = Math.round(contribYears * 12);
  const res           = document.getElementById('sso33-result');

  if (contribYears <= 0) {
    res.innerHTML = '<p class="tax-placeholder">กรอกข้อมูลเพื่อดูผลการคำนวณ</p>';
    return;
  }

  if (contribYears >= 15) {
    const additionalPct = Math.min(30, (contribYears - 15) * 1.5);
    const totalPct      = Math.min(50, 20 + additionalPct);
    const monthlyPension = cappedWage * totalPct / 100;
    const annualPension  = monthlyPension * 12;
    const totalContrib   = cappedWage * 0.05 * contribMonths * 2; // employee + employer

    res.innerHTML = `
      <div class="feat-result-grid">
        <div class="feat-kpi">
          <div class="feat-kpi-label">ฐานเงินเดือน (สูงสุด 15,000)</div>
          <div class="feat-kpi-value">${fmt(cappedWage)}</div>
        </div>
        <div class="feat-kpi">
          <div class="feat-kpi-label">อัตราบำนาญ (20% + ${additionalPct.toFixed(1)}%)</div>
          <div class="feat-kpi-value">${totalPct.toFixed(1)}%</div>
        </div>
        <div class="feat-kpi feat-kpi-have">
          <div class="feat-kpi-label">บำนาญต่อเดือน</div>
          <div class="feat-kpi-value">${fmt(monthlyPension)}</div>
        </div>
        <div class="feat-kpi feat-kpi-monthly">
          <div class="feat-kpi-label">บำนาญต่อปี</div>
          <div class="feat-kpi-value">${fmt(annualPension)}</div>
        </div>
      </div>
      <div class="feat-formula">
        <strong>สูตร:</strong> บำนาญ = (20% + ${additionalPct.toFixed(1)}%) × ${fmt(cappedWage)} = ${fmt(monthlyPension)}/เดือน<br>
        <strong>หมายเหตุ:</strong> 20% ฐานสำหรับ 15 ปีแรก + 1.5% ทุกปีที่เกิน 15 ปี (สูงสุด 50%)<br>
        เงินสมทบรวมโดยประมาณ: ${fmt(totalContrib)} บาท (ลูกจ้าง + นายจ้าง ไม่รวมรัฐบาล 2.75%)
      </div>
      <div class="feat-success">✅ มีสิทธิ์รับบำนาญ — กรุณายื่นสิทธิ์กับ สำนักงานประกันสังคม</div>
    `;
  } else {
    const monthsNeeded  = Math.max(0, 180 - contribMonths);
    const yearsNeeded   = Math.ceil(monthsNeeded / 12);
    const lumpSumEst    = cappedWage * 0.05 * contribMonths * 1.3; // est. with yield

    res.innerHTML = `
      <div class="feat-result-grid">
        <div class="feat-kpi">
          <div class="feat-kpi-label">เดือนที่สมทบแล้ว</div>
          <div class="feat-kpi-value">${contribMonths} เดือน (${contribYears} ปี)</div>
        </div>
        <div class="feat-kpi feat-kpi-gap">
          <div class="feat-kpi-label">ขาดอีก</div>
          <div class="feat-kpi-value">${monthsNeeded} เดือน (${yearsNeeded} ปี)</div>
        </div>
        <div class="feat-kpi feat-kpi-have">
          <div class="feat-kpi-label">คืนเงินสมทบ (ประมาณการ)</div>
          <div class="feat-kpi-value">${fmt(lumpSumEst)}</div>
        </div>
        <div class="feat-kpi">
          <div class="feat-kpi-label">ควรสมทบถึงอายุ</div>
          <div class="feat-kpi-value">${currentAge + yearsNeeded} ปี</div>
        </div>
      </div>
      <div class="feat-alert">
        ⚠️ ยังไม่มีสิทธิ์รับบำนาญ (ต้องสมทบครบ 180 เดือน)<br>
        ต้องสมทบอีก <strong>${yearsNeeded} ปี</strong> จึงจะได้สิทธิ์<br>
        หากออกจากงานก่อน: ได้รับเงินคืนส่วนของลูกจ้าง + ผลตอบแทนกองทุน
      </div>
    `;
  }
}

// ────────────────────────────
// CSV / PAID-UP VALUE ESTIMATOR
// ────────────────────────────

function toggleCsvCalc() {
  const box = document.getElementById('csvCalcBox');
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

function estimateCsvRpu() {
  const pType      = document.getElementById('pType')?.value || 'whole-life';
  const sa         = parseFloat(document.getElementById('pSumInsured')?.value) || 0;
  const premium    = parseFloat(document.getElementById('pPremium')?.value)    || 0;
  const yearsPaid  = parseFloat(document.getElementById('csv-years-paid')?.value) || 0;
  const payTerm    = parseFloat(document.getElementById('csv-pay-term')?.value)   || 0;
  const policyTerm = parseFloat(document.getElementById('csv-policy-term')?.value)|| payTerm;

  const result = document.getElementById('csvEstResult');

  // Validate — show specific missing field message
  const missing = [];
  if (!sa)        missing.push('ทุนประกัน / วงเงินคุ้มครอง (ช่องด้านบน)');
  if (!yearsPaid) missing.push('จ่ายเบี้ยมาแล้ว (ปี)');
  if (!payTerm)   missing.push('ระยะเวลาชำระเบี้ยทั้งหมด (ปี)');
  if (missing.length) {
    result.innerHTML = `<div class="csv-missing">⚠️ กรุณากรอก: <strong>${missing.join(', ')}</strong></div>`;
    return;
  }

  const ratio = Math.min(1, yearsPaid / payTerm);
  let csv = 0, rpu = 0;

  // ── สูตรประมาณการตามประเภทกรมธรรม์ ──
  if (pType === 'whole-life') {
    // ประกันชีวิตตลอดชีพ: เวนคืน = SA × ratio × 0.8 (หักค่าใช้จ่าย ~20%)
    // ปีแรกไม่มีมูลค่า, ปีที่ 2+ เริ่มสะสม
    csv = yearsPaid < 2 ? 0 : sa * Math.pow(ratio, 1.3) * 0.80;
    // มูลค่าใช้เงินสำเร็จ = SA × สัดส่วนปีที่ชำระ
    rpu = sa * ratio * 0.95;

  } else if (pType === 'endowment') {
    // ประกันสะสมทรัพย์: เวนคืน ≈ เบี้ยสะสม × factor
    const totalPremium = premium * 12 * yearsPaid;
    const termRatio    = policyTerm > 0 ? Math.min(1, yearsPaid / policyTerm) : ratio;
    csv = yearsPaid < 2 ? 0 : totalPremium * 0.85 + (sa * termRatio * 0.10);
    rpu = sa * termRatio * 0.95;

  } else if (pType === 'annuity') {
    // ประกันบำนาญ: ส่วนใหญ่เป็นเงินออม เวนคืนสูง
    const totalPremium = premium * 12 * yearsPaid;
    csv = yearsPaid < 2 ? totalPremium * 0.5 : totalPremium * 0.90;
    rpu = sa * ratio; // ลดบำนาญตามสัดส่วน

  } else if (pType === 'ulip') {
    // ULIP: มูลค่าบัญชีลงทุน ≈ เบี้ยสะสม × (1 + 5%/ปี) - ค่าใช้จ่าย
    const totalPremium = premium * 12 * yearsPaid;
    csv = yearsPaid < 3 ? totalPremium * 0.6
        : totalPremium * Math.pow(1.05, yearsPaid) * 0.85;
    rpu = 0; // ULIP ไม่มี paid-up แบบดั้งเดิม

  } else {
    // สุขภาพ, CI, อุบัติเหตุ: ไม่มีมูลค่าเวนคืน
    result.innerHTML = `
      <div class="csv-no-value">
        ℹ️ ประกันประเภทนี้ (${pType}) ไม่มีมูลค่าเวนคืนหรือมูลค่าใช้เงินสำเร็จ
      </div>`;
    return;
  }

  csv = Math.max(0, csv);
  rpu = Math.max(0, Math.min(sa, rpu));

  result.innerHTML = `
    <div class="csv-result-grid">
      <div class="csv-kpi">
        <div class="csv-kpi-label">📊 มูลค่าเวนคืน (CSV) ประมาณการ</div>
        <div class="csv-kpi-value">${fmt(csv)}</div>
        <div class="csv-kpi-sub">ถ้าเวนคืนกรมธรรม์ตอนนี้</div>
        <button class="csv-use-btn" onclick="useCsvValue(${Math.round(csv)})">← ใช้ค่านี้</button>
      </div>
      <div class="csv-kpi">
        <div class="csv-kpi-label">💤 มูลค่าใช้เงินสำเร็จ (RPU) ประมาณการ</div>
        <div class="csv-kpi-value">${pType === 'annuity' ? fmt(rpu) + '/เดือน' : fmt(rpu)}</div>
        <div class="csv-kpi-sub">ถ้าหยุดจ่ายเบี้ยแต่ยังคุ้มครองต่อ</div>
      </div>
    </div>
    <div style="font-size:.8rem;color:var(--text-muted);margin-top:8px">
      <strong>สูตร (${pType}):</strong>
      ${pType === 'whole-life'  ? `CSV ≈ SA × (${yearsPaid}/${payTerm})^1.3 × 80% | RPU ≈ SA × ${ratio.toFixed(2)} × 95%` : ''}
      ${pType === 'endowment'   ? `CSV ≈ เบี้ยสะสม × 85% + SA × (${yearsPaid}/${policyTerm}) × 10% | RPU ≈ SA × (${yearsPaid}/${policyTerm}) × 95%` : ''}
      ${pType === 'annuity'     ? `CSV ≈ เบี้ยสะสม × 90% | RPU ≈ SA × ${ratio.toFixed(2)}` : ''}
      ${pType === 'ulip'        ? `CSV ≈ เบี้ยสะสม × (1+5%)^${yearsPaid} × 85%` : ''}
    </div>
  `;
}

function useCsvValue(value) {
  const field = document.getElementById('pCashValue');
  if (field) field.value = value;
  document.getElementById('csvCalcBox').style.display = 'none';
}

// ────────────────────────────
// CSV TABLE MODAL
// ────────────────────────────
function openCsvTableModal() {
  const pType      = document.getElementById('pType')?.value        || 'whole-life';
  const sa         = parseFloat(document.getElementById('pSumInsured')?.value)    || 0;
  const premium    = parseFloat(document.getElementById('pPremium')?.value)       || 0;
  const payTerm    = parseFloat(document.getElementById('csv-pay-term')?.value)   || 0;
  const policyTerm = parseFloat(document.getElementById('csv-policy-term')?.value)|| payTerm;
  const entryAge   = parseInt(document.getElementById('currentAge')?.value)       || 30;

  if (!sa || !payTerm) {
    alert('กรุณากรอก ทุนประกัน และ ระยะเวลาชำระเบี้ย ก่อนดูตาราง');
    return;
  }

  const typeLabels = {
    'whole-life': 'ประกันชีวิตตลอดชีพ',
    'endowment':  'ประกันสะสมทรัพย์',
    'annuity':    'ประกันบำนาญ',
    'ulip':       'ประกันชีวิตควบลงทุน (ULIP)',
    'health':     'ประกันสุขภาพ',
    'ci':         'ประกันโรคร้ายแรง',
    'accident':   'ประกันอุบัติเหตุ',
  };

  // Types with no surrender value
  if (['health','ci','accident'].includes(pType)) {
    alert('ประกันประเภทนี้ไม่มีมูลค่าเวนคืน');
    return;
  }

  const displayTerm = Math.max(payTerm, policyTerm);
  const annualPremium = premium * 12;

  // Build rows
  const rows = [];
  for (let yr = 1; yr <= displayTerm; yr++) {
    const age = entryAge + yr;
    const cumPremium = annualPremium * Math.min(yr, payTerm);
    const ratio = Math.min(1, yr / payTerm);
    const termRatio = policyTerm > 0 ? Math.min(1, yr / policyTerm) : ratio;

    let csv = 0, rpu = 0, rpuLabel = '';

    if (pType === 'whole-life') {
      csv = yr < 2 ? 0 : sa * Math.pow(ratio, 1.3) * 0.80;
      rpu = sa * ratio * 0.95;
      rpuLabel = fmt(rpu);

    } else if (pType === 'endowment') {
      csv = yr < 2 ? 0 : cumPremium * 0.85 + sa * termRatio * 0.10;
      rpu = sa * termRatio * 0.95;
      rpuLabel = fmt(rpu);

    } else if (pType === 'annuity') {
      csv = yr < 2 ? cumPremium * 0.50 : cumPremium * 0.90;
      // RPU for annuity = reduced monthly pension
      const basePension = sa; // sa = monthly pension target
      rpu = basePension * ratio;
      rpuLabel = fmt(rpu) + '/เดือน';

    } else if (pType === 'ulip') {
      csv = yr < 3
        ? cumPremium * 0.60
        : cumPremium * Math.pow(1.05, yr) * 0.85;
      rpu = 0;
      rpuLabel = '—';
    }

    csv = Math.max(0, csv);
    rpu = Math.max(0, rpu);

    const csvRatio = sa > 0 ? (csv / sa * 100).toFixed(1) : '—';

    rows.push({ yr, age, cumPremium, csv, csvRatio, rpu, rpuLabel,
                isPaidUpYear: yr === payTerm, isMidpoint: yr === Math.round(payTerm / 2) });
  }

  // Render modal header
  const policyName = document.getElementById('pName')?.value || '';
  const company    = document.getElementById('pCompany')?.value || '';
  document.getElementById('csvModalTitle').textContent =
    `ตารางมูลค่าเวนคืน & มูลค่าใช้เงินสำเร็จ`;
  document.getElementById('csvModalSub').textContent =
    [typeLabels[pType], policyName, company].filter(Boolean).join(' · ');

  // Summary bar
  const lastRow = rows[rows.length - 1];
  document.getElementById('csvModalSummary').innerHTML = `
    <div class="csv-sum-item">
      <div class="csv-sum-label">ทุนประกัน</div>
      <div class="csv-sum-value">${fmt(sa)}</div>
    </div>
    <div class="csv-sum-item">
      <div class="csv-sum-label">เบี้ยรายปี</div>
      <div class="csv-sum-value">${fmt(annualPremium)}</div>
    </div>
    <div class="csv-sum-item">
      <div class="csv-sum-label">ระยะชำระเบี้ย</div>
      <div class="csv-sum-value">${payTerm} ปี</div>
    </div>
    <div class="csv-sum-item">
      <div class="csv-sum-label">เบี้ยรวมตลอดสัญญา</div>
      <div class="csv-sum-value">${fmt(annualPremium * payTerm)}</div>
    </div>
    <div class="csv-sum-item">
      <div class="csv-sum-label">มูลค่าเวนคืนปีสุดท้าย</div>
      <div class="csv-sum-value text-green">${fmt(lastRow.csv)}</div>
    </div>
    <div class="csv-sum-item">
      <div class="csv-sum-label">% ของทุนประกัน</div>
      <div class="csv-sum-value">${lastRow.csvRatio}%</div>
    </div>
  `;

  // Table head
  const showRpu = pType !== 'ulip';
  document.getElementById('csvTableHead').innerHTML = `
    <tr>
      <th>ปีที่</th>
      <th>อายุ</th>
      <th>เบี้ยสะสม</th>
      <th>มูลค่าเวนคืน (CSV)</th>
      <th>% ของทุน</th>
      ${showRpu ? `<th>มูลค่าใช้เงินสำเร็จ (RPU)</th>` : ''}
      <th>กำไร/ขาดทุน</th>
    </tr>
  `;

  // Table body
  document.getElementById('csvTableBody').innerHTML = rows.map(r => {
    const profitLoss = r.csv - r.cumPremium;
    const profitClass = profitLoss >= 0 ? 'profit-pos' : 'profit-neg';
    const profitSign  = profitLoss >= 0 ? '+' : '';
    const rowClass = r.isPaidUpYear ? 'row-paid-up' : r.isMidpoint ? 'row-midpoint' : '';
    return `
      <tr class="${rowClass}">
        <td class="td-yr">${r.yr}${r.isPaidUpYear ? ' ★' : ''}</td>
        <td class="td-age">${r.age}</td>
        <td class="td-num">${fmt(r.cumPremium)}</td>
        <td class="td-num td-csv">${fmt(r.csv)}</td>
        <td class="td-pct">${r.csvRatio}%</td>
        ${showRpu ? `<td class="td-num td-rpu">${r.rpuLabel}</td>` : ''}
        <td class="td-num ${profitClass}">${profitSign}${fmt(profitLoss)}</td>
      </tr>`;
  }).join('');

  // Notes
  const noteMap = {
    'whole-life': 'มูลค่าเวนคืน ≈ SA × (ปีที่/ปีชำระเบี้ย)^1.3 × 80% | RPU ≈ SA × สัดส่วนปี × 95%',
    'endowment':  'มูลค่าเวนคืน ≈ เบี้ยสะสม × 85% + SA × (ปีที่/ระยะสัญญา) × 10%',
    'annuity':    'มูลค่าเวนคืน ≈ เบี้ยสะสม × 90% | RPU = เงินบำนาญที่ลดลงตามสัดส่วน',
    'ulip':       'มูลค่าบัญชี ≈ เบี้ยสะสม × (1+5%)^ปี × 85% (ประมาณการ ขึ้นกับผลตอบแทนจริง)',
  };
  document.getElementById('csvModalNote').innerHTML = `
    <strong>★</strong> = ปีครบกำหนดชำระเบี้ย &nbsp;|&nbsp;
    <strong>สูตรประมาณการ:</strong> ${noteMap[pType] || ''}<br>
    <span style="color:var(--orange)">⚠️ ตัวเลขเป็นการประมาณการ — กรุณาตรวจสอบตารางมูลค่าเวนคืนจากกรมธรรม์จริงทุกครั้ง</span>
  `;

  document.getElementById('csvTableModal').style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeCsvTableModal(e) {
  if (e && e.target !== document.getElementById('csvTableModal')) return;
  document.getElementById('csvTableModal').style.display = 'none';
  document.body.style.overflow = '';
}

function printCsvTable() {
  const modal   = document.getElementById('csvTableModal');
  const content = modal.querySelector('.csv-modal').innerHTML;
  const win = window.open('', '_blank', 'width=900,height=700');
  win.document.write(`
    <!DOCTYPE html><html lang="th"><head>
    <meta charset="UTF-8">
    <title>ตารางมูลค่าเวนคืน</title>
    <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;600;700;800&display=swap" rel="stylesheet"/>
    <style>
      body { font-family: Sarabun, sans-serif; font-size: 13px; color: #1e293b; padding: 20px; }
      .csv-modal-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; }
      .csv-modal-title { font-size: 1.2rem; font-weight: 800; }
      .csv-modal-sub   { font-size: .85rem; color: #64748b; }
      .csv-modal-actions { display: none; }
      .csv-modal-summary { display: flex; flex-wrap: wrap; gap: 10px; background: #f1f5f9; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
      .csv-sum-item { min-width: 120px; }
      .csv-sum-label { font-size: .72rem; color: #64748b; font-weight: 600; }
      .csv-sum-value { font-size: .95rem; font-weight: 800; }
      .text-green { color: #0e9f6e; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th { background: #1e293b; color: #fff; padding: 7px 10px; text-align: left; }
      td { padding: 6px 10px; border-bottom: 1px solid #e2e8f0; }
      .row-paid-up { background: #fef9c3; font-weight: 700; }
      .row-midpoint { background: #f0f7ff; }
      .td-num { text-align: right; font-weight: 600; }
      .td-pct { text-align: center; color: #1a56db; font-weight: 600; }
      .td-yr  { font-weight: 700; color: #1a56db; }
      .td-csv { color: #0e9f6e; }
      .td-rpu { color: #7e3af2; }
      .profit-pos { color: #0e9f6e; text-align: right; }
      .profit-neg { color: #f05252; text-align: right; }
      .csv-modal-note { font-size: .78rem; color: #64748b; margin-top: 12px; line-height: 1.7; }
    </style></head><body>
    <div class="csv-modal">${content}</div>
    <script>window.onload=()=>window.print();<\/script>
    </body></html>
  `);
  win.document.close();
}

// Init on load
window.addEventListener('DOMContentLoaded', () => {
  renderDebtList();
});
