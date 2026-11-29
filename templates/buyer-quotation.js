/**
 * NICK CAMBODIA · VIP BUYER QUOTATION TEMPLATE
 * Exact visual match to Nick Cambodia VIP Sales Desk (nickcambodia.com/vip-desk)
 * Brand Font: Plus Jakarta Sans
 * Single Source of Truth for both Web Sales Desk and Telegram PDF Quotations.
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
    const rawProjId = (project.projectId || project.id || '').toLowerCase();
    const isTS9 = rawProjId === 'ts9' || rawProjId === 'time-square-9' || (project.name && project.name.includes('9'));
    const projName = (project.name || project.projectName || (isTS9 ? 'Time Square 9' : 'Time Square')).toUpperCase();
    const projLoc = isTS9 ? 'PHNOM PENH, BKK1' : (project.location?.district ? `PHNOM PENH, ${project.location.district.toUpperCase()}` : 'PHNOM PENH, BKK1');

    // Unit specifications
    const unitCode = unit.unitCode || '39A';
    const grossVal = unit.grossAreaSqm || calculation.grossAreaSqm || (unit.grossSize ? parseInt(unit.grossSize, 10) : 130);
    const netVal = unit.netAreaSqm || (unit.netSize ? parseInt(unit.netSize, 10) : (grossVal === 130 ? 90 : Math.round(grossVal * 0.7)));
    
    let bedLabel = unit.bedrooms ? `${unit.bedrooms} Bed` : (grossVal >= 120 ? '3 Bed' : '1 Bed');
    if (typeof unit.bedrooms === 'string' && unit.bedrooms.includes('Bed')) bedLabel = unit.bedrooms;

    const rawCol = unit.column || (unit.unitCode ? unit.unitCode.replace(/[0-9]/g, '') : 'A');
    const typeLabel = unit.unitType ? `Type ${unit.unitType}` : `Type ${rawCol || 'A'}`;
    const floorNum = parseInt(unit.floor, 10) || 39;
    const floorLabel = `Floor ${floorNum}F`;
    const zoneLabel = floorNum >= 35 ? 'High Zone' : (floorNum >= 20 ? 'Mid Zone' : 'Low Zone');

    let oriLabel = unit.orientation || '';
    if (!oriLabel) {
      if (isTS9 && rawCol === 'A') oriLabel = 'South-East (Street 51)';
      else if (isTS9 && rawCol === 'B') oriLabel = 'East Facing (Street 51)';
      else if (isTS9 && rawCol === 'C') oriLabel = 'North-East (Street 278 & 51)';
      else oriLabel = 'South-East';
    }

    // Pricing
    const listPrice = Number(unit.listPrice || calculation.listPrice || (calculation.netPrice ? Math.round(calculation.netPrice / 0.9) : 315000));
    const netPrice = Number(calculation.netPrice || unit.price || listPrice);
    const discountAmt = Number(calculation.discountAmount || (listPrice - netPrice));

    // Schedule: Nick's defined standard Time Square 9 schedule
    // ① Booking: $1,000
    // ② SPA (10%): $28,350 (Less booking: Net $27,350)
    // ③ Installments (40%): 40 months x $2,835 / month ($113,400)
    // ④ Handover (50%): $141,750
    const sched = calculation.schedule || {};
    const bookingDeposit = Number(sched.bookingDeposit || 1000);

    const downPaymentPct = Number(calculation.downPaymentPercent || sched.downPaymentPercent || 10);
    const downPaymentTotal = Math.round(netPrice * (downPaymentPct / 100));
    const downPaymentDue = downPaymentTotal - bookingDeposit;

    const durationMonths = Number(sched.durationMonths || 40);
    const monthlyPct = Number(sched.monthlyPercent ? (sched.monthlyPercent * durationMonths) : 40);
    const totalInstallments = Math.round(netPrice * (monthlyPct / 100));
    const monthlyInstallment = Math.round(totalInstallments / durationMonths);

    const handoverPct = 100 - downPaymentPct - monthlyPct;
    const handoverBalance = netPrice - downPaymentTotal - totalInstallments;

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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400;1,500;1,600&display=swap" rel="stylesheet">
<style>
@page {
  size: A4 portrait;
  margin: 10mm 12mm 10mm;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #ffffff;
  color: #073642;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
.lh {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 2px solid #9E8052;
  padding-bottom: 12px;
  margin-bottom: 16px;
}
.banner {
  width: 100%;
  height: 125px;
  background: linear-gradient(135deg, #04232B, #073642);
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
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 25px;
  font-weight: 500;
  color: #ffffff;
  font-style: italic;
  position: relative;
  z-index: 2;
  letter-spacing: 0.5px;
}
.proj-title {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 22px;
  font-weight: 500;
  color: #073642;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 3px;
}
.proj-sub {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 10.5px;
  letter-spacing: 2.5px;
  color: #8A9A9D;
  text-transform: uppercase;
  margin-bottom: 14px;
}
.badge-box {
  background: #FAF8F5;
  border: 1px solid #E2DDD2;
  border-left: 3px solid #9E8052;
  border-radius: 6px;
  padding: 12px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}
.unit-id {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 26px;
  font-weight: 700;
  color: #073642;
  line-height: 1.1;
}
.pill {
  display: inline-block;
  background: #073642;
  color: #FAF8F5;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 3px 10px;
  border-radius: 20px;
  margin: 4px 0 3px;
}
.unit-specs {
  font-size: 9.5px;
  color: #55686C;
  margin-top: 3px;
  line-height: 1.5;
}
.prep-lbl {
  font-size: 8px;
  letter-spacing: 1.5px;
  color: #8A9A9D;
  text-transform: uppercase;
  margin-bottom: 2px;
}
.prep-val {
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 700;
  color: #073642;
  font-size: 16px;
  line-height: 1.25;
}
.price-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin: 14px 0 16px;
}
.price-box {
  background: #FAF8F5;
  border: 1px solid #E2DDD2;
  border-radius: 8px;
  padding: 14px 12px;
  text-align: center;
}
.price-box-navy {
  background: #073642;
  border: 1px solid #073642;
  border-radius: 8px;
  padding: 14px 12px;
  text-align: center;
  box-shadow: none !important;
}
.price-lbl {
  font-size: 9px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: #8A9A9D;
  font-weight: 600;
  margin-bottom: 6px;
}
.price-lbl-gold {
  font-size: 9px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: rgba(250,248,245,0.7);
  font-weight: 600;
  margin-bottom: 6px;
}
.price-val-list {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 17px;
  font-weight: 700;
  color: #55686C;
  text-decoration: line-through;
  text-decoration-color: rgba(14,30,53,0.35);
}
.price-val-save {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 17px;
  font-weight: 700;
  color: #86BE3F;
}
.price-val-final {
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 18px;
  font-weight: 800;
  color: #FAF8F5;
}
.sec-hdr {
  font-size: 10px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #6E5530;
  font-weight: 700;
  margin: 18px 0 8px;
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
  margin-bottom: 18px;
}
.tbl th {
  background: #073642;
  color: #FAF8F5;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 8px 10px;
}
.tbl td {
  padding: 8px 10px;
  border-bottom: 1px solid #E2DDD2;
  vertical-align: middle;
}
.row-tot {
  background: #FAF8F5;
  border-top: 1.5px solid #9E8052;
}
.ftr {
  text-align: center;
  margin-top: 24px;
}
</style>
</head>
<body>
  <!-- Letterhead -->
  <div class="lh">
    <div style="display:flex;align-items:center;gap:12px;">
      <div style="width:40px;height:40px;border-radius:50%;overflow:hidden;flex-shrink:0;">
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
        <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:15px;font-weight:700;color:#073642;letter-spacing:0.02em;line-height:1.3;">${agencyName}</div>
        <div style="font-size:9.5px;color:#55686C;letter-spacing:0.04em;margin-top:2px;">${agencyTagline}</div>
      </div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:8.5px;letter-spacing:1.5px;color:#8A9A9D;font-weight:700;text-transform:uppercase;">ISSUE DATE</div>
      <div style="font-size:11.5px;color:#073642;font-weight:600;margin-top:2px;">${today}</div>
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
      <div class="unit-specs">${floorLabel} · ${zoneLabel} · ${oriLabel} · Gross Size: ${grossVal}㎡ · Net Size: ${netVal}㎡</div>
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
        <th style="width:36px;text-align:center;">#</th>
        <th style="text-align:left;">STAGE</th>
        <th style="width:70px;text-align:center;">%</th>
        <th style="width:130px;text-align:right;">AMOUNT (USD)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">1</td>
        <td>
          <div style="font-size:11px;font-weight:600;color:#073642;">Booking Fee</div>
          <div style="font-size:9px;color:#8A9A9D;margin-top:1px;">Upon reservation</div>
        </td>
        <td style="text-align:center;color:#8A9A9D;font-size:10.5px;">—</td>
        <td style="text-align:right;font-size:11.5px;font-weight:600;color:#073642;">${fUSD(bookingDeposit)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">2</td>
        <td>
          <div style="font-size:11px;font-weight:600;color:#073642;">SPA (${downPaymentPct}%)</div>
          <div style="font-size:9px;color:#8A9A9D;margin-top:1px;">Less booking: Net ${fUSD(downPaymentDue)}</div>
        </td>
        <td style="text-align:center;font-weight:600;color:#073642;font-size:10.5px;">${downPaymentPct}%</td>
        <td style="text-align:right;font-size:11.5px;font-weight:600;color:#073642;">${fUSD(downPaymentTotal)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">3</td>
        <td>
          <div style="font-size:11px;font-weight:600;color:#073642;">Installments (${monthlyPct}%)</div>
          <div style="font-size:9px;color:#8A9A9D;margin-top:1px;">${durationMonths} months x ${fUSD(monthlyInstallment)} / month</div>
        </td>
        <td style="text-align:center;font-weight:600;color:#073642;font-size:10.5px;">${monthlyPct}%</td>
        <td style="text-align:right;font-size:11.5px;font-weight:700;color:#073642;">${fUSD(totalInstallments)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">4</td>
        <td>
          <div style="font-size:11px;font-weight:600;color:#073642;">Handover (${handoverPct}%)</div>
          <div style="font-size:9px;color:#8A9A9D;margin-top:1px;">Upon key collection</div>
        </td>
        <td style="text-align:center;font-weight:600;color:#073642;font-size:10.5px;">${handoverPct}%</td>
        <td style="text-align:right;font-size:11.5px;font-weight:600;color:#073642;">${fUSD(handoverBalance)}</td>
      </tr>
      <tr class="row-tot">
        <td></td>
        <td>
          <div style="font-size:11.5px;font-weight:700;color:#073642;">Total Purchase Price</div>
          <div style="font-size:9px;color:#8A9A9D;margin-top:1px;">100% full acquisition price</div>
        </td>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:11px;">100%</td>
        <td style="text-align:right;font-size:13px;font-weight:800;color:#073642;">${fUSD(netPrice)}</td>
      </tr>
    </tbody>
  </table>

  <!-- Footer Sign-off -->
  <div class="ftr">
    <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:6px;">
      <span style="height:1px;width:32px;background:#9E8052;"></span>
      <span style="color:#9E8052;font-size:9px;">◆</span>
      <span style="height:1px;width:32px;background:#9E8052;"></span>
    </div>
    <div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:15px;font-weight:700;letter-spacing:3px;color:#073642;">N I C K</div>
    <div style="font-size:9.5px;color:#55686C;letter-spacing:0.5px;margin-top:2px;">Cambodia Property Advisor</div>
  </div>
</body>
</html>`;
  }

  return {
    renderBuyerQuotationHTML,
    fUSD
  };
}));
