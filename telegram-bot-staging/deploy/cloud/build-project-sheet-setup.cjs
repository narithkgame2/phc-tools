/**
 * Builds PHC_Project_Tabs_Setup.gs from verified JSON databases in phc-tools/data/projects/.
 * Creates one Google Sheet tab per development (TS7..TS11, MVT2, MVT6), plus Overview & Leads tabs,
 * with Status dropdowns (Available / Reserved / Sold), conditional formatting, and onEdit timestamping.
 */

const fs = require('fs');
const path = require('path');

const PROJECTS_DIR = path.join(__dirname, '..', '..', '..', 'data', 'projects');
const OUT_FILE = path.join(__dirname, '..', '..', '..', 'data', 'exports', 'PHC_Project_Tabs_Setup.gs');

const PROJECT_TABS = [
  { file: 'time-square-7.json', code: 'TS7', tabName: 'TS7 - Time Square 7', label: 'Time Square 7 (Toul Kork)' },
  { file: 'time-square-8.json', code: 'TS8', tabName: 'TS8 - Time Square 8', label: 'Time Square 8 (TTP)' },
  { file: 'time-square-9.json', code: 'TS9', tabName: 'TS9 - Time Square 9', label: 'Time Square 9 (BKK1)' },
  { file: 'time-square-10.json', code: 'TS10', tabName: 'TS10 - Time Square 10', label: 'Time Square 10 (Beachfront)' },
  { file: 'time-square-11.json', code: 'TS11', tabName: 'TS11 - Time Square 11', label: 'Time Square 11 (BKK3)' },
  { file: 'mekong-view-2.json', code: 'MVT2', tabName: 'MVT2 - Mekong View 2', label: 'Mekong View 2 (Chroy Changvar)' },
  { file: 'mekong-view-6.json', code: 'MVT6', tabName: 'MVT6 - Mekong View 6', label: 'Mekong View 6 (Chroy Changvar)' }
];

function normalizeStatus(raw) {
  const s = String(raw || 'available').trim().toLowerCase();
  if (s.includes('sold')) return 'Sold';
  if (s.includes('reserv') || s.includes('hold')) return 'Reserved';
  return 'Available';
}

const dataset = [];
let grandTotalUnits = 0;

for (const proj of PROJECT_TABS) {
  const fullPath = path.join(PROJECTS_DIR, proj.file);
  const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  const rows = [];

  for (const ut of raw.unitTypes || []) {
    const units = ut.availableUnits || ut.units || [];
    for (const u of units) {
      const discountPct = Number(u.discountPercent || 0);
      const discDecimal = discountPct > 1 ? discountPct / 100 : discountPct;
      const gross = Number(u.grossAreaSqm || 0);
      const net = Number(u.netAreaSqm || '');
      const netPrice = Number(u.netPrice || 0);
      const ppsqm = Number(u.pricePerSqmNet || (gross > 0 ? Math.round(netPrice / gross) : 0));

      rows.push([
        String(u.unitCode || ''),
        String(u.floorLabel || (u.floor ? u.floor + 'F' : '')),
        u.bedrooms != null ? Number(u.bedrooms) : '',
        gross || '',
        net || '',
        Number(u.listPrice || 0),
        discDecimal,
        Number(u.cashRebateUsd || 0),
        netPrice,
        ppsqm,
        normalizeStatus(u.status),
        String(u.lastConfirmedWithDeveloper || ''),
        String(u.planNote || u.orientation || '')
      ]);
    }
  }

  grandTotalUnits += rows.length;
  dataset.push({
    code: proj.code,
    tabName: proj.tabName,
    label: proj.label,
    rows
  });
}

const gsContent = `/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  PHC PROJECT INVENTORY & BOT SYNC WORKBOOK (PER-PROJECT TABS)
 *  Auto-generated from phc-tools/data/projects/*.json (${grandTotalUnits} verified units)
 * ═══════════════════════════════════════════════════════════════════════════
 *  Tabs Created:
 *   1. Overview — Live counts (Available / Reserved / Sold) & starting prices
 *   2. Leads    — Auto-logged client inquiries from @Nick_REAKH_Bot
 *   3..9. One tab per project (TS7, TS8, TS9, TS10, TS11, MVT2, MVT6)
 *
 *  How Two-Way Sync Works:
 *   - Edit Status in any project tab (Available / Reserved / Sold) -> onEdit stamps
 *     "Updated At", Overview counts recalculate automatically, and the Telegram bot
 *     reflects the change within 60 seconds (or instantly via /sheetsync).
 *   - Or update from Telegram (Nick admin only):
 *     /sold TS9 5X1  |  /reserve TS9 5X1  |  /available TS9 5X1
 *     The bot updates that exact unit row in Google Sheets immediately.
 * ═══════════════════════════════════════════════════════════════════════════
 */

function onEdit(e) {
  if (!e || !e.range) return;
  const sheet = e.range.getSheet();
  const name = sheet.getName();
  // Column K (11) is Status in every project tab (skip Overview, Leads, and Visitors)
  if (name === 'Overview' || name === 'Leads' || name === 'Visitors') return;
  if (e.range.getColumn() === 11 && e.range.getRow() >= 2) {
    const stamp = Utilities.formatDate(new Date(), 'Asia/Phnom_Penh', 'yyyy-MM-dd HH:mm');
    const numRows = e.range.getNumRows();
    const startRow = e.range.getRow();
    const stamps = [];
    for (let i = 0; i < numRows; i++) {
      stamps.push([stamp]);
    }
    sheet.getRange(startRow, 12, numRows, 1).setValues(stamps);
  }
}

function setupAllProjectTabs() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Available', 'Reserved', 'Sold'], true)
    .setAllowInvalid(false)
    .build();

  // 1. Setup Leads CRM tab (11 columns with Stage & Assigned Agent delegation)
  let leadsTab = ss.getSheetByName('Leads');
  if (!leadsTab) {
    leadsTab = ss.insertSheet('Leads');
    const leadHeaders = [['Timestamp (PP)', 'Flow', 'Client / Handle', 'Telegram Link', 'Chat ID', 'Language', 'Details / Property', 'Requested / Timeline', 'Stage', 'Assigned Agent', 'Notes']];
    leadsTab.getRange(1, 1, 1, 11).setValues(leadHeaders)
      .setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
    leadsTab.setFrozenRows(1);
    const leadStageRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['New', 'Assigned', 'Contacted', 'Viewing', 'Closed'], true)
      .build();
    const leadAgentRule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Unassigned', 'Nick', 'Team Agent'], true)
      .build();
    leadsTab.getRange('I2:I1000').setDataValidation(leadStageRule);
    leadsTab.getRange('J2:J1000').setDataValidation(leadAgentRule);
    leadsTab.setColumnWidth(1, 140);
    leadsTab.setColumnWidth(2, 105);
    leadsTab.setColumnWidth(3, 155);
    leadsTab.setColumnWidth(4, 170);
    leadsTab.setColumnWidth(5, 100);
    leadsTab.setColumnWidth(6, 70);
    leadsTab.setColumnWidth(7, 240);
    leadsTab.setColumnWidth(8, 165);
    leadsTab.setColumnWidth(9, 110);
    leadsTab.setColumnWidth(10, 125);
    leadsTab.setColumnWidth(11, 220);
  }

  // 1B. Setup Visitors Analytics tab (10 columns, unique non-Nick bot visitors + demography/source)
  let visitorsTab = ss.getSheetByName('Visitors');
  if (!visitorsTab) {
    visitorsTab = ss.insertSheet('Visitors');
    const visHeaders = [['Chat ID', 'Client / Handle', 'Telegram Link', 'Menu Lang', 'App Lang', 'Source', 'First Seen (PP)', 'Last Active (PP)', 'Last Action', 'Total Taps']];
    visitorsTab.getRange(1, 1, 1, 10).setValues(visHeaders)
      .setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
    visitorsTab.setFrozenRows(1);
    visitorsTab.setColumnWidth(1, 105);
    visitorsTab.setColumnWidth(2, 160);
    visitorsTab.setColumnWidth(3, 175);
    visitorsTab.setColumnWidth(4, 80);
    visitorsTab.setColumnWidth(5, 85);
    visitorsTab.setColumnWidth(6, 115);
    visitorsTab.setColumnWidth(7, 140);
    visitorsTab.setColumnWidth(8, 140);
    visitorsTab.setColumnWidth(9, 210);
    visitorsTab.setColumnWidth(10, 85);
  }

  // 2. Setup Overview tab
  let overviewTab = ss.getSheetByName('Overview');
  if (!overviewTab) {
    overviewTab = ss.insertSheet('Overview', 0);
  } else {
    ss.setActiveSheet(overviewTab);
    ss.moveActiveSheet(1);
  }
  overviewTab.clear();

  const headers = [['Unit Code', 'Floor', 'Beds', 'Gross (sqm)', 'Net (sqm)', 'List Price ($)', 'Discount %', 'Rebate ($)', 'Net Price ($)', '$/sqm', 'Status', 'Updated At', 'Notes']];

  const projects = ${JSON.stringify(dataset)};

  const overviewRows = [
    ['PHC DEVELOPER INVENTORY · LIVE PORTFOLIO SUMMARY', '', '', '', '', '', '', ''],
    ['Code', 'Project Tab', 'Total Units', 'Available', 'Reserved', 'Sold', 'Lowest Available Net ($)', 'Last Tab Sync']
  ];

  for (let pIdx = 0; pIdx < projects.length; pIdx++) {
    const p = projects[pIdx];
    let tab = ss.getSheetByName(p.tabName);

    // Preserve any existing manual status edits if tab already exists
    const existingMap = {};
    if (tab && tab.getLastRow() >= 2) {
      const existingVals = tab.getRange(2, 1, tab.getLastRow() - 1, 12).getValues();
      for (let r = 0; r < existingVals.length; r++) {
        const uCode = String(existingVals[r][0] || '').trim();
        if (uCode) {
          existingMap[uCode] = {
            status: existingVals[r][10],
            updatedAt: existingVals[r][11]
          };
        }
      }
      tab.clear();
    } else if (!tab) {
      tab = ss.insertSheet(p.tabName);
    }

    tab.getRange(1, 1, 1, 13).setValues(headers)
      .setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
    tab.setFrozenRows(1);

    if (p.rows.length > 0) {
      const mergedRows = p.rows.map(function(row) {
        const prev = existingMap[String(row[0]).trim()];
        if (prev && prev.status) {
          row[10] = prev.status;
          if (prev.updatedAt) row[11] = prev.updatedAt;
        }
        return row;
      });

      tab.getRange(2, 1, mergedRows.length, 13).setValues(mergedRows);
      tab.getRange(2, 6, mergedRows.length, 1).setNumberFormat('$#,##0');
      tab.getRange(2, 7, mergedRows.length, 1).setNumberFormat('0%');
      tab.getRange(2, 8, mergedRows.length, 3).setNumberFormat('$#,##0');
      tab.getRange(2, 10, mergedRows.length, 1).setNumberFormat('$#,##0');
      tab.getRange(2, 11, mergedRows.length, 1).setDataValidation(statusRule);

      const statusRange = tab.getRange(2, 11, mergedRows.length, 1);
      const rules = [
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo('Available')
          .setBackground('#D9EAD3').setFontColor('#1F5641').setBold(true)
          .setRanges([statusRange]).build(),
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo('Reserved')
          .setBackground('#FFF2CC').setFontColor('#9A7322').setBold(true)
          .setRanges([statusRange]).build(),
        SpreadsheetApp.newConditionalFormatRule()
          .whenTextEqualTo('Sold')
          .setBackground('#F4CCCC').setFontColor('#990000').setBold(true)
          .setRanges([statusRange]).build()
      ];
      tab.setConditionalFormatRules(rules);

      tab.setColumnWidth(1, 95);
      tab.setColumnWidth(2, 65);
      tab.setColumnWidth(3, 55);
      tab.setColumnWidth(4, 90);
      tab.setColumnWidth(5, 85);
      tab.setColumnWidth(6, 105);
      tab.setColumnWidth(7, 85);
      tab.setColumnWidth(8, 90);
      tab.setColumnWidth(9, 105);
      tab.setColumnWidth(10, 80);
      tab.setColumnWidth(11, 100);
      tab.setColumnWidth(12, 130);
      tab.setColumnWidth(13, 300);
    }

    const ref = "'" + p.tabName + "'";
    overviewRows.push([
      p.code,
      p.tabName,
      '=COUNTA(' + ref + '!A2:A)',
      '=COUNTIF(' + ref + '!K2:K,"Available")',
      '=COUNTIF(' + ref + '!K2:K,"Reserved")',
      '=COUNTIF(' + ref + '!K2:K,"Sold")',
      '=IFERROR(MINIFS(' + ref + '!I2:I,' + ref + '!K2:K,"Available"),"Sold Out")',
      '=IFERROR(MAX(' + ref + '!L2:L),"")'
    ]);
  }

  overviewTab.getRange(1, 1, overviewRows.length, 8).setValues(overviewRows);
  overviewTab.getRange(1, 1, 1, 8).merge()
    .setBackground('#1F5641').setFontColor('#F6F3EC').setFontWeight('bold').setFontSize(12);
  overviewTab.getRange(2, 1, 1, 8)
    .setBackground('#9A7322').setFontColor('#FFFFFF').setFontWeight('bold');
  overviewTab.getRange(3, 3, projects.length, 4).setNumberFormat('#,##0');
  overviewTab.getRange(3, 7, projects.length, 1).setNumberFormat('$#,##0');
  overviewTab.setFrozenRows(2);
  overviewTab.autoResizeColumns(1, 8);

  // Remove blank default Sheet1 if present
  const sheet1 = ss.getSheetByName('Sheet1');
  if (sheet1 && ss.getSheets().length > 1) {
    try { ss.deleteSheet(sheet1); } catch (err) {}
  }

  Logger.log('Created/updated Overview, Leads, and ' + projects.length + ' project tabs.');
}
`;

fs.writeFileSync(OUT_FILE, gsContent, 'utf8');
console.log('✅ Built ' + OUT_FILE + ' (' + (gsContent.length / 1024).toFixed(1) + ' KB, ' + grandTotalUnits + ' units across ' + PROJECT_TABS.length + ' tabs)');
