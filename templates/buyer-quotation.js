/**
 * NICK CAMBODIA · VIP BUYER QUOTATION TEMPLATE
 * Single Source of Truth for both VIP Sales Desk and Telegram Bot.
 * Compatible with Node.js and Browser environments.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.renderBuyerQuotationHTML = factory().renderBuyerQuotationHTML;
  }
}(typeof self !== 'undefined' ? self : this, function () {

  function fUSD(n) {
    const num = Number(n) || 0;
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function renderBuyerQuotationHTML(project, unit, calculation, options = {}) {
    const lang = options.lang || 'en';
    const isJa = lang === 'ja';
    const clientName = options.clientName || (isJa ? 'お客様' : 'Valued Client');

    // Project metadata
    const projName = (project.name || project.projectName || 'Time Square 9').toUpperCase();
    const projLoc = project.location?.district 
      ? `PHNOM PENH, ${project.location.district.toUpperCase()}`
      : (project.location?.city ? `${project.location.city.toUpperCase()}` : 'PHNOM PENH, BKK1');

    // Unit specifications
    const unitCode = unit.unitCode || 'Unit';
    const grossVal = unit.grossAreaSqm || calculation.grossAreaSqm || (unit.grossSize ? parseInt(unit.grossSize, 10) : 130);
    const netVal = unit.netAreaSqm || (unit.netSize ? parseInt(unit.netSize, 10) : Math.round(grossVal * 0.7));
    const bedLabel = unit.bedrooms || (grossVal >= 60 ? '3 Bed' : '1 Bed');
    const typeLabel = unit.unitType ? `Type ${unit.unitType}` : (unit.column ? `Type ${unit.column}` : 'Type A');
    const floorLabel = unit.floor ? `Floor ${unit.floor}F` : 'Floor 39F';
    const oriLabel = unit.orientation ? unit.orientation : 'South-East';

    // Pricing
    const listPrice = unit.listPrice || calculation.listPrice || (calculation.netPrice ? Math.round(calculation.netPrice / 0.9) : 100000);
    const netPrice = calculation.netPrice || unit.price || listPrice;
    const discountAmt = calculation.discountAmount || (listPrice - netPrice);

    // Schedule
    const sched = calculation.schedule || {};
    const bookingDeposit = sched.bookingDeposit || 1000;
    const downPaymentTotal = sched.downPaymentTotal || Math.round(netPrice * 0.2);
    const downPaymentDue = sched.downPaymentDue || (downPaymentTotal - bookingDeposit);
    const downPaymentPct = calculation.downPaymentPercent || 20;

    const durationMonths = sched.durationMonths || 45;
    const monthlyInstallment = sched.monthlyInstallment || Math.round((netPrice * 0.45) / durationMonths);
    const totalInstallments = sched.totalInstallments || (monthlyInstallment * durationMonths);
    const monthlyPct = Math.round((totalInstallments / netPrice) * 100);

    const handoverBalance = sched.handoverBalance || (netPrice - bookingDeposit - downPaymentDue - totalInstallments);
    const handoverPct = 100 - downPaymentPct - monthlyPct;

    const today = options.issueDate || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    // Header labels
    const agencyName = isJa ? 'NICK | カンボジア不動産投資' : 'NICK | Cambodia Property Investment';
    const agencyTagline = isJa ? '買う前に、正しく比較しましょう' : 'Compare with real numbers before you buy';
    const docTitle = isJa ? 'お見積書 / Buyer Quotation' : 'Buyer Quotation';
    const prepForLabel = isJa ? 'ご提案先' : 'PREPARED FOR';

    return `<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700;800&family=Shippori+Mincho:wght@700&display=swap" rel="stylesheet">
<style>
@page {
  size: A4 portrait;
  margin: 14mm 14mm 12mm;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #ffffff;
  color: #073642;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
.lh {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #C09A59;
  padding-bottom: 12px;
  margin-bottom: 16px;
}
.banner {
  width: 100%;
  height: 110px;
  background: linear-gradient(135deg, #05232b, #073642);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 18px;
  position: relative;
  overflow: hidden;
}
.banner::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(45deg, rgba(200,164,90,0.06) 0, rgba(200,164,90,0.06) 1px, transparent 0, transparent 40px);
}
.banner-txt {
  font-family: 'Playfair Display', Georgia, serif;
  font-size: 26px;
  color: #ffffff;
  font-style: italic;
  position: relative;
  z-index: 2;
}
.proj-title {
  font-size: 22px;
  font-weight: 800;
  color: #073642;
  letter-spacing: 1px;
}
.proj-sub {
  font-size: 9.5px;
  letter-spacing: 3px;
  color: #64748b;
  text-transform: uppercase;
  margin: 4px 0 14px;
}
.badge-box {
  background: #FAF8F5;
  border: 1px solid #E2DDD2;
  border-radius: 8px;
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.unit-id {
  font-family: Georgia, serif;
  font-size: 26px;
  font-weight: 700;
  color: #8C4A28;
}
.pill {
  display: inline-block;
  background: #073642;
  color: #FAF8F5;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 3px 10px;
  border-radius: 20px;
  margin: 4px 0;
}
.unit-specs {
  font-size: 9px;
  color: #64748b;
  margin-top: 2px;
}
.prep-lbl {
  font-size: 8px;
  letter-spacing: 1.5px;
  color: #94a3b8;
  text-transform: uppercase;
}
.prep-val {
  font-weight: 700;
  color: #073642;
  font-size: 15px;
  margin-top: 2px;
}
.price-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 14px 0 18px;
}
.price-box {
  background: #FAF8F5;
  border: 1px solid #E2DDD2;
  border-radius: 8px;
  padding: 12px 10px;
  text-align: center;
}
.price-box-navy {
  background: #073642;
  border: 1px solid #073642;
  border-radius: 8px;
  padding: 12px 10px;
  text-align: center;
  box-shadow: 0 3px 10px rgba(7,54,66,0.15);
}
.price-lbl {
  font-size: 8px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: #8c8577;
  font-weight: 700;
  margin-bottom: 5px;
}
.price-lbl-gold {
  font-size: 8px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: rgba(250,248,245,0.7);
  font-weight: 700;
  margin-bottom: 5px;
}
.price-val-list {
  font-size: 17px;
  font-weight: 700;
  color: #64748b;
  text-decoration: line-through;
  text-decoration-color: rgba(14,30,53,0.35);
}
.price-val-save {
  font-size: 17px;
  font-weight: 700;
  color: #70A33A;
}
.price-val-final {
  font-size: 18px;
  font-weight: 800;
  color: #FAF8F5;
}
.sec-hdr {
  font-size: 9px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #C09A59;
  font-weight: 700;
  margin: 16px 0 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.sec-line {
  flex: 1;
  height: 1px;
  background: #E2DDD2;
}
.tbl {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #E2DDD2;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 20px;
}
.tbl th {
  background: #073642;
  color: #FAF8F5;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 8px 10px;
}
.tbl td {
  padding: 10px 10px;
  border-bottom: 1px solid #E2DDD2;
  vertical-align: middle;
}
.row-tot {
  background: #FAF8F5;
  border-top: 1.5px solid #C09A59;
}
.ftr {
  text-align: center;
  margin-top: 26px;
}
</style>
</head>
<body>
  <!-- Letterhead -->
  <div class="lh">
    <div style="display:flex;align-items:center;gap:12px;">
      <div style="width:38px;height:38px;border-radius:50%;overflow:hidden;flex-shrink:0;">
        <svg viewBox="0 0 1250 1250" xmlns="http://www.w3.org/2000/svg">
          <defs><clipPath id="lc_roundel"><circle cx="625" cy="625" r="612"/></clipPath></defs>
          <g clip-path="url(#lc_roundel)"><rect width="1250" height="1250" fill="#073642"/></g>
          <g transform="translate(0 105)">
            <g fill="none" stroke="#86BE3F" stroke-width="38" stroke-linecap="butt" stroke-linejoin="miter">
              <path d="M 362 652 A 315 315 0 1 1 925 582"/>
              <path d="M 912 636 A 315 315 0 0 1 418 718"/>
              <path d="M 452 488 L 628 312 L 804 488"/>
              <path d="M 480 505 L 480 648 L 362 648"/>
              <path d="M 776 505 L 776 648 L 912 648"/>
            </g>
            <g fill="#86BE3F">
              <path d="M 628 212 L 660 318 L 596 318 Z"/>
              <path d="M 404 520 Q 402 470 424 438 Q 440 470 452 488 L 470 505 L 418 540 Z"/>
              <path d="M 846 520 Q 848 470 826 438 Q 810 470 798 488 L 780 505 L 832 540 Z"/>
            </g>
          </g>
        </svg>
      </div>
      <div>
        <div style="font-family:'Shippori Mincho',Georgia,serif;font-size:15px;font-weight:700;color:#073642;letter-spacing:0.04em;">${agencyName}</div>
        <div style="font-size:9.5px;color:#64748b;letter-spacing:0.04em;margin-top:2px;">${agencyTagline}</div>
      </div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:8.5px;letter-spacing:1.5px;color:#94a3b8;font-weight:700;text-transform:uppercase;">ISSUE DATE</div>
      <div style="font-size:11px;color:#073642;font-weight:600;margin-top:2px;">${today}</div>
    </div>
  </div>

  <!-- Buyer Quotation Banner -->
  <div class="banner">
    <div class="banner-txt">${docTitle}</div>
  </div>

  <!-- Project Name & Location -->
  <div class="proj-title">${projName}</div>
  <div class="proj-sub">${projLoc}</div>

  <!-- Unit Badge Card -->
  <div class="badge-box">
    <div>
      <div class="unit-id">${unitCode}</div>
      <div><span class="pill">${bedLabel} · ${typeLabel}</span></div>
      <div class="unit-specs">${floorLabel} · High Zone · ${oriLabel} · Gross Size: ${grossVal}㎡ · Net Size: ${netVal}㎡</div>
    </div>
    <div style="text-align:right;">
      <div class="prep-lbl">${prepForLabel}</div>
      <div class="prep-val">${clientName}</div>
    </div>
  </div>

  <!-- 3-Box Price Summary -->
  <div class="price-grid">
    <div class="price-box">
      <div class="price-lbl">LIST PRICE</div>
      <div class="price-val-list">${fUSD(listPrice)}</div>
    </div>
    <div class="price-box">
      <div class="price-lbl">YOU SAVE</div>
      <div class="price-val-save">${fUSD(discountAmt)}</div>
    </div>
    <div class="price-box-navy">
      <div class="price-lbl-gold">FINAL PRICE</div>
      <div class="price-val-final">${fUSD(netPrice)}</div>
    </div>
  </div>

  <!-- Payment Schedule Section -->
  <div class="sec-hdr">
    <span>PAYMENT SCHEDULE</span>
    <span class="sec-line"></span>
  </div>

  <table class="tbl">
    <thead>
      <tr>
        <th style="width:35px;text-align:center;">#</th>
        <th style="text-align:left;">STAGE</th>
        <th style="width:70px;text-align:center;">%</th>
        <th style="width:130px;text-align:right;">AMOUNT (USD)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">1</td>
        <td>
          <div style="font-size:11px;font-weight:700;color:#073642;">Booking Fee</div>
          <div style="font-size:9px;color:#8c8577;margin-top:1px;">Upon reservation</div>
        </td>
        <td style="text-align:center;color:#8c8577;font-size:10.5px;">—</td>
        <td style="text-align:right;font-size:11.5px;font-weight:700;color:#073642;">${fUSD(bookingDeposit)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">2</td>
        <td>
          <div style="font-size:11px;font-weight:700;color:#073642;">SPA (Down Payment)</div>
          <div style="font-size:9px;color:#8c8577;margin-top:1px;">Less booking · Net ${fUSD(downPaymentDue)}</div>
        </td>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">${downPaymentPct}%</td>
        <td style="text-align:right;font-size:11.5px;font-weight:700;color:#073642;">${fUSD(downPaymentTotal)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">3</td>
        <td>
          <div style="font-size:11px;font-weight:700;color:#073642;">Monthly Instalments</div>
          <div style="font-size:9px;color:#8c8577;margin-top:1px;">${durationMonths} months × ${fUSD(monthlyInstallment)} / month</div>
        </td>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">${monthlyPct}%</td>
        <td style="text-align:right;font-size:11.5px;font-weight:700;color:#073642;">${fUSD(totalInstallments)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">4</td>
        <td>
          <div style="font-size:11px;font-weight:700;color:#073642;">Handover Payment</div>
          <div style="font-size:9px;color:#8c8577;margin-top:1px;">Upon key collection</div>
        </td>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">${handoverPct}%</td>
        <td style="text-align:right;font-size:11.5px;font-weight:700;color:#073642;">${fUSD(handoverBalance)}</td>
      </tr>
      <tr class="row-tot">
        <td></td>
        <td>
          <div style="font-size:11.5px;font-weight:800;color:#073642;">Total Purchase Price</div>
          <div style="font-size:9px;color:#8c8577;margin-top:1px;">100% full acquisition price</div>
        </td>
        <td style="text-align:center;font-weight:800;color:#073642;font-size:11px;">100%</td>
        <td style="text-align:right;font-size:13px;font-weight:800;color:#073642;">${fUSD(netPrice)}</td>
      </tr>
    </tbody>
  </table>

  <!-- Footer Sign-off -->
  <div class="ftr">
    <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:6px;">
      <span style="height:1px;width:32px;background:#C09A59;"></span>
      <span style="color:#C09A59;font-size:9px;">◆</span>
      <span style="height:1px;width:32px;background:#C09A59;"></span>
    </div>
    <div style="font-family:Georgia,serif;font-size:15px;font-weight:700;letter-spacing:3px;color:#073642;">N I C K</div>
    <div style="font-size:9.5px;color:#64748b;letter-spacing:0.5px;margin-top:2px;">Cambodia Property Advisor</div>
  </div>
</body>
</html>`;
  }

  return {
    renderBuyerQuotationHTML,
    fUSD
  };
}));
