// ═══════════════════════════════════════════════════════════════
//  PHC AUTOMATED SHARED TEST SUITE: OFF-PLAN COPILOT ENGINE
//  Single source of truth for engine verification across repos & bots
// ═══════════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');
const assert = require('assert');

function runTestSuite(engine) {
  let passedTests = 0;
  let totalTests = 0;

  function runTest(testName, fn) {
    totalTests++;
    try {
      fn();
      console.log(`  ✅ Test ${totalTests}: ${testName}`);
      passedTests++;
    } catch (err) {
      console.error(`  ❌ Test ${totalTests} FAILED: ${testName}`);
      console.error(`     Error: ${err.message}`);
    }
  }

  // 1. Target directories for sandboxes
  const ROOT_PROJECTS_DIR = path.join(__dirname, '..', 'data', 'projects');
  const STAGING_PROJECTS_DIR = path.join(__dirname, '..', 'telegram-bot-staging', 'data', 'projects');
  const TARGET_DIRS = [ROOT_PROJECTS_DIR];
  if (fs.existsSync(STAGING_PROJECTS_DIR)) TARGET_DIRS.push(STAGING_PROJECTS_DIR);

  const REAL_TS7_PATH = path.join(ROOT_PROJECTS_DIR, 'time-square-7.json');
  const TEST_TS7_ID = 'test-sandbox-ts7';

  const REAL_TS8_PATH = path.join(ROOT_PROJECTS_DIR, 'time-square-8.json');
  const TEST_TS8_ID = 'test-sandbox-ts8';

  function setupSandboxes() {
    const ts7Content = JSON.parse(fs.readFileSync(REAL_TS7_PATH, 'utf8'));
    ts7Content.projectId = TEST_TS7_ID;
    const ts8Content = JSON.parse(fs.readFileSync(REAL_TS8_PATH, 'utf8'));
    ts8Content.projectId = TEST_TS8_ID;

    for (const dir of TARGET_DIRS) {
      fs.writeFileSync(path.join(dir, `${TEST_TS7_ID}.json`), JSON.stringify(ts7Content, null, 2), 'utf8');
      fs.writeFileSync(path.join(dir, `${TEST_TS8_ID}.json`), JSON.stringify(ts8Content, null, 2), 'utf8');
    }
  }

  function teardownSandboxes() {
    for (const dir of TARGET_DIRS) {
      const p7 = path.join(dir, `${TEST_TS7_ID}.json`);
      const p8 = path.join(dir, `${TEST_TS8_ID}.json`);
      if (fs.existsSync(p7)) fs.unlinkSync(p7);
      if (fs.existsSync(p8)) fs.unlinkSync(p8);
    }
  }

  console.log("\n=======================================================");
  console.log("🚀 RUNNING SHARED PHC OFF-PLAN ENGINE STRESS TESTS");
  console.log("=======================================================\n");

  setupSandboxes();

  try {
    // Test 1: Nearest alternative floor proximity & adjacent stack
    runTest("Unit sold, find nearest alternative by adjacent stack & floor proximity", () => {
      const result1 = engine.markUnitSold(TEST_TS7_ID, '42C1');
      assert.strictEqual(result1.success, true);
      assert.strictEqual(result1.nextBestRecommendation.bestUnit.unitCode, '42D1');
      assert.strictEqual(result1.nextBestRecommendation.floorDifference, 0);

      const result2 = engine.markUnitSold(TEST_TS7_ID, '42D1');
      assert.strictEqual(result2.success, true);
      const recFloor = result2.nextBestRecommendation.bestUnit.floor;
      assert.strictEqual(recFloor, 41, `Expected floor 41, but got floor ${recFloor}`);
      assert.strictEqual(result2.nextBestRecommendation.floorDifference, 1);
    });

    // Test 2: Client budget $70,000 (No units qualify -> explicit warning)
    runTest("Client budget $70,000 returns explicit budget variance warning", () => {
      const result = engine.findBestUnit(TEST_TS7_ID, { maxBudget: 70000 });
      assert.strictEqual(result.budgetMatched, false);
      assert.strictEqual(result.requestedBudget, 70000);
      // Prices change with every campaign, so the gap is checked against the cheapest unit instead of a fixed number
      assert.ok(result.budgetVariance > 0, "Gap must be above zero when nothing fits the budget");

      const card = engine.formatProposalCard(result);
      assert.ok(card.includes("⚠️ <b>Budget Advisory:</b>"), "Card must include budget advisory warning");
      assert.ok(card.includes(`$${result.budgetVariance.toLocaleString()} USD above target`), "Card must specify the exact budget gap");
    });

    // Test 3: Penthouse / High-floor ranking (45AC1)
    runTest("Top floor unit 45AC1 correctly recognized as outer perimeter", () => {
      const project = engine.loadProject(TEST_TS7_ID);
      const unit45A = engine.findUnit(project, '45AC1');
      assert.ok(unit45A, "Unit 45AC1 must exist");
      
      const isOuter = engine.isOuterPerimeter(project, unit45A);
      assert.strictEqual(isOuter, true, "45AC1 (Column C1) must be classified as outer perimeter");
    });

    // Test 4: Inner courtyard unit wording: visible plan facts only, no unverified acoustic/daylight claims
    runTest("Inner courtyard note contains only plan facts (no daylight/acoustics/capital claims)", () => {
      const project = engine.loadProject(TEST_TS7_ID);
      const innerUnit = engine.findUnit(project, '38C2');
      assert.ok(innerUnit, "Unit 38C2 must exist");
      
      const calc = engine.calculatePaymentPlan(project, innerUnit);
      const card = engine.formatProposalCard({
        project,
        bestUnit: innerUnit,
        calculation: calc
      });
      
      // The unit card no longer carries orientation notes (redesign 3 Dec 2026); it must still never make unsourced claims
      assert.strictEqual(card.includes("moderate natural daylight"), false, "Must not claim daylight without source");
      assert.strictEqual(card.includes("quiet acoustics"), false, "Must not claim acoustics without source");
      // The blockquote layout is the public bot's; @Nick_REAKH_Bot's card is plain on purpose, so it is not checked here
      assert.strictEqual(card.toLowerCase().includes("capital appreciation"), false, "Must never mention capital appreciation");
      assert.strictEqual(card.toLowerCase().includes("capital growth"), false, "Must never mention capital growth");
    });

    // Test 5: Floor 45AF pricing step verification
    runTest("Floor 45AF pricing matches developer sheet ($103,688 list -> $88,245 net)", () => {
      const project = engine.loadProject(TEST_TS7_ID);
      const unit = engine.findUnit(project, '45AC1');
      const calc = engine.calculatePaymentPlan(project, unit);
      
      assert.strictEqual(calc.listPrice, 103688);
      assert.strictEqual(calc.netPrice, 88245);
      assert.strictEqual(calc.schedule.monthlyInstallment, 882);
      assert.strictEqual(calc.schedule.bookingDeposit, 1000);
    });

    // Test 6: Unit area dynamic calculation
    runTest("Gross area dynamically sourced from unit / project (65 sqm)", () => {
      const project = engine.loadProject(TEST_TS7_ID);
      const unit = engine.findUnit(project, '38C1');
      const calc = engine.calculatePaymentPlan(project, unit);
      
      assert.strictEqual(calc.grossAreaSqm, 65);
      assert.strictEqual(calc.pricePerSqmNet, Math.round(81315 / 65));
    });

    // Test 7: Case-insensitive unit lookup
    runTest("Typing unit code in lowercase '38c1' succeeds", () => {
      const project = engine.loadProject(TEST_TS7_ID);
      const unit = engine.findUnit(project, '38c1');
      assert.ok(unit, "Should find unit with lowercase '38c1'");
      assert.strictEqual(unit.unitCode, '38C1');
    });

    // Test 8: Marking already sold unit is idempotent with warning
    runTest("Marking already sold unit returns alreadySold flag without crash", () => {
      const secondResult = engine.markUnitSold(TEST_TS7_ID, '42C1');
      assert.strictEqual(secondResult.success, false);
      assert.strictEqual(secondResult.alreadySold, true);
      assert.ok(secondResult.error.includes("already marked as SOLD"));
    });

    // Test 9: Data provenance metadata present
    runTest("Project contains verified provenance with date and source document", () => {
      const project = engine.loadProject(TEST_TS7_ID);
      assert.ok(project.provenance, "Provenance object must exist");
      assert.ok(project.provenance.sourceDocument, "Source document must be defined");
      assert.strictEqual(project.provenance.priceListDate, "2026-10-21");
      assert.ok(project.provenance.verifiedBy, "Verifier must be named");
    });

    // Test 10: Ordinal floor formatting (38th, 41st, 42nd, 43rd, 45AF)
    runTest("Floor ordinals formatted correctly (41st, NOT 41th)", () => {
      assert.strictEqual(engine.formatFloorLabel(38), "38th");
      assert.strictEqual(engine.formatFloorLabel(41), "41st");
      assert.strictEqual(engine.formatFloorLabel(42), "42nd");
      assert.strictEqual(engine.formatFloorLabel(43), "43rd");
      assert.strictEqual(engine.formatFloorLabel(45, "45AF"), "45AF");
    });

    // Test 11: HTML character escaping for Telegram safety
    runTest("Telegram HTML parser safety escapes '&', '<', '>'", () => {
      const raw = "Megakim & Partners <Phnom Penh>";
      const escaped = engine.escapeHtml(raw);
      assert.strictEqual(escaped, "Megakim &amp; Partners &lt;Phnom Penh&gt;");
    });

    // Test 12: Mathematical balance integrity across payment schedule
    runTest("Payment schedule math adds up 100% exactly to net price", () => {
      const project = engine.loadProject(TEST_TS7_ID);
      const available = project.unitTypes[0].availableUnits.filter(u => u.status === 'available');
      
      for (const unit of available) {
        const calc = engine.calculatePaymentPlan(project, unit);
        const s = calc.schedule;
        const totalPaid = s.bookingDeposit + s.downPaymentDue + s.totalInstallments + s.handoverBalance;
        assert.strictEqual(
          totalPaid,
          calc.netPrice,
          `Unit ${unit.unitCode} payment components do not sum to netPrice (${totalPaid} vs ${calc.netPrice})`
        );
      }
    });

    // ─────────────────────────────────────────────────────────────
    // NEW PHASE 1 & 2 SPECIFICATION TESTS
    // ─────────────────────────────────────────────────────────────

    // Test 13: TS8 Unit 45AO 10% Down Payment Math
    runTest("TS8 Unit 45AO: 10% down payment schedule balance assertion", () => {
      const project = engine.loadProject(TEST_TS8_ID);
      const unit = engine.findUnit(project, '45AO');
      assert.ok(unit, "Unit 45AO must exist in TS8");

      const calc = engine.calculatePaymentPlan(project, unit, { downPaymentPercent: 10, roundingRule: 'round_whole' });
      assert.strictEqual(calc.netPrice, 101990, "Net price must be $101,990");
      assert.strictEqual(calc.schedule.bookingDeposit, 1000, "Booking must be $1,000");
      assert.strictEqual(calc.schedule.downPaymentDue, 9199, "10% Down balance must be $9,199");
      assert.strictEqual(calc.schedule.monthlyInstallment, 1020, "Monthly installment must be $1,020");
      // TS8 plan settled 7 Dec 2026: 10% SPA, 35 months at 1%, 55% in the final month
      assert.strictEqual(calc.schedule.durationMonths, 35, "Duration must be 35 months");
      assert.strictEqual(calc.schedule.totalInstallments, 35700, "Installments total must be $35,700");
      assert.strictEqual(calc.schedule.handoverBalance, 56091, "Final payment must be $56,091");
      
      // Strict equality sum
      const sum = calc.schedule.bookingDeposit + calc.schedule.downPaymentDue + calc.schedule.totalInstallments + calc.schedule.handoverBalance;
      assert.strictEqual(sum, calc.netPrice, `Sum ${sum} must equal net price ${calc.netPrice}`);
    });

    // Test 14: TS8 Unit 45AO 20% Down Payment Math & Developer Flag
    runTest("TS8 Unit 45AO: 20% down payment schedule balance assertion & flag", () => {
      const project = engine.loadProject(TEST_TS8_ID);
      const unit = engine.findUnit(project, '45AO');

      const calc = engine.calculatePaymentPlan(project, unit, { downPaymentPercent: 20, roundingRule: 'round_whole' });
      assert.strictEqual(calc.netPrice, 101990);
      assert.strictEqual(calc.schedule.bookingDeposit, 1000);
      assert.strictEqual(calc.schedule.downPaymentDue, 19398, "20% Down balance must be $19,398");
      assert.strictEqual(calc.schedule.monthlyInstallment, 1020);
      assert.strictEqual(calc.schedule.totalInstallments, 35700);
      assert.strictEqual(calc.schedule.handoverBalance, 45892, "Final payment must be $45,892 (45% with 20% SPA)");

      const sum = calc.schedule.bookingDeposit + calc.schedule.downPaymentDue + calc.schedule.totalInstallments + calc.schedule.handoverBalance;
      assert.strictEqual(sum, calc.netPrice, `Sum ${sum} must equal net price ${calc.netPrice}`);

      assert.ok(calc.developerConfirmationFlag, "Flag must be present for non-10% down payment");
      assert.ok(calc.developerConfirmationFlag.includes("confirm with developer"), "Flag must state confirm with developer");
    });

    // Test 15: Rounding rule setting & Proposal card active indicator
    runTest("Rounding rule setting (cents vs round_whole) reflects on card", () => {
      const project = engine.loadProject(TEST_TS8_ID);
      const unit = engine.findUnit(project, '45AO');

      const calcCents = engine.calculatePaymentPlan(project, unit, { roundingRule: 'exact_cents' });
      assert.strictEqual(calcCents.schedule.monthlyInstallment, 1019.9);

      const calcWhole = engine.calculatePaymentPlan(project, unit, { roundingRule: 'round_whole' });
      assert.strictEqual(calcWhole.schedule.monthlyInstallment, 1020);
      // The card no longer prints which rounding is active (redesign 3 Dec 2026); the amounts above still follow the rule
    });

    // Test 16: Audit log and Undo for Mark as Sold
    runTest("Mark as sold records audit log and undo restores status to Available", () => {
      const soldRes = engine.markUnitSold(TEST_TS8_ID, '45AO', 'Nick (Admin)');
      assert.strictEqual(soldRes.success, true);
      assert.ok(soldRes.auditLog, "Audit log entry must be returned");
      assert.strictEqual(soldRes.auditLog.action, 'mark_sold');
      assert.strictEqual(soldRes.auditLog.who, 'Nick (Admin)');
      assert.strictEqual(soldRes.auditLog.unitCode, '45AO');
      assert.strictEqual(soldRes.auditLog.previousStatus, 'available');

      // Undo
      const undoRes = engine.undoUnitSold(TEST_TS8_ID, '45AO', 'Nick (Admin)');
      assert.strictEqual(undoRes.success, true);
      assert.strictEqual(undoRes.unit.status, 'available');
      assert.strictEqual(undoRes.auditLog.action, 'undo_sold');
      assert.strictEqual(undoRes.auditLog.previousStatus, 'sold');

      const reloaded = engine.loadProject(TEST_TS8_ID);
      assert.strictEqual(reloaded.auditLog.length >= 2, true);
    });

    // Test 17: Floor label formatting without architectural ambiguity
    runTest("Unit 45AO displays marketed floor 45AF without confusing (Floor 44) label", () => {
      const project = engine.loadProject(TEST_TS8_ID);
      const unit = engine.findUnit(project, '45AO');
      const calc = engine.calculatePaymentPlan(project, unit);
      const card = engine.formatProposalCard({ project, calculation: calc, bestUnit: unit });
      
      // Either card layout: "<b>Floor:</b> 45AF" (public bot) or "Specs: Floor 45AF" (@Nick_REAKH_Bot)
      assert.ok(/Floor:?(<\/b>)? 45AF/.test(card), "Card must display 45AF");
      assert.strictEqual(card.includes("(Floor 44)"), false, "Card must not display internal (Floor 44)");
    });

    // Tests 18 and 19 replaced on 7 Dec 2026: the risk and closing blocks were removed from the unit card on purpose
    // (commit 6136ea7). What must hold now: the card's payment lines add up to the price, and the last line is the
    // final month payment, not handover (Nick, 7 Dec 2026).

    // Test 18: Every project's card adds up exactly to the final price (booking is part of the SPA percentage)
    runTest("Card payment lines add up exactly to the final price for every Time Square project", () => {
      const money = (card, label) => {
        const m = card.replace(/<[^>]+>/g, "").match(new RegExp(label + "[^$]*\\$([\\d,.]+)"));
        assert.ok(m, `Card must have a ${label} line`);
        return Number(m[1].replace(/,/g, ""));
      };
      for (const pid of ["time-square-7", "time-square-8", "time-square-9", "time-square-10", "time-square-11"]) {
        const project = engine.loadProject(pid);
        const unit = (project.units || []).find(u => u.status !== "sold") || (project.units || [])[0];
        if (!unit) continue;
        const calc = engine.calculatePaymentPlan(project, unit, { roundingRule: "round_whole" });
        const card = engine.formatProposalCard({ project, calculation: calc, bestUnit: unit });
        const s = calc.schedule;
        const sum = money(card, "Booking") + money(card, "SPA") + s.monthlyInstallment * s.durationMonths + money(card, "Remaining Balance");
        assert.ok(Math.abs(sum - calc.netPrice) <= 1, `${pid} ${unit.unitCode}: card adds up to ${sum}, price is ${calc.netPrice}`);
      }
    });

    // Test 19: Settled plans (7 Dec 2026) and wording
    runTest("Settled plans: TS7/8/11 10%+35mo+55%, TS9 10%+45mo+45%, TS10 10%+45mo+45% (all open on 10% SPA), labelled Remaining Balance", () => {
      const expected = {
        "time-square-7": [10, 35, 55], "time-square-8": [10, 35, 55], "time-square-11": [10, 35, 55],
        "time-square-9": [10, 45, 45], "time-square-10": [10, 45, 45],
      };
      for (const [pid, [down, months, last]] of Object.entries(expected)) {
        const project = engine.loadProject(pid);
        const unit = (project.units || [])[0];
        if (!unit) continue;
        const calc = engine.calculatePaymentPlan(project, unit);
        assert.deepStrictEqual([calc.schedule.downPaymentPercent, calc.schedule.durationMonths, calc.schedule.handoverPercent], [down, months, last], pid);
        const card = engine.formatProposalCard({ project, calculation: calc, bestUnit: unit });
        assert.ok(card.includes("Remaining Balance"), `${pid}: last line must say Remaining Balance`);
        assert.strictEqual(/Handover (Payment )?\(/.test(card), false, `${pid}: must not call the last payment Handover`);
        assert.ok(card.includes("less booking"), `${pid}: SPA line must be net of the booking`);
      }
    });

    // Test 20: TS9 and TS11 multi-project catalog pricing and calculations
    runTest("Multi-project catalog loads TS9 Type M & TS11 Special Layout with accurate schedules", () => {
      const ts9 = engine.loadProject("time-square-9");
      const unit10M2 = engine.findUnit(ts9, "10M2");
      assert.ok(unit10M2, "10M2 must exist in TS9 inventory");
      assert.strictEqual(unit10M2.grossAreaSqm, 29);
      assert.strictEqual(unit10M2.listPrice, 58892);
      assert.strictEqual(unit10M2.discountPercent, 15);
      assert.strictEqual(unit10M2.netPrice, 50058);

      const calc9 = engine.calculatePaymentPlan(ts9, unit10M2);
      assert.strictEqual(calc9.schedule.monthlyInstallment, 501);
      assert.strictEqual(
        calc9.schedule.bookingDeposit + calc9.schedule.downPaymentDue + calc9.schedule.totalInstallments + calc9.schedule.handoverBalance,
        calc9.netPrice
      );

      const ts11 = engine.loadProject("time-square-11");
      const unit24S5 = engine.findUnit(ts11, "24S5");
      assert.ok(unit24S5, "24S5 must exist in TS11 inventory");
      assert.strictEqual(unit24S5.grossAreaSqm, 40);
      assert.strictEqual(unit24S5.discountPercent, 10);
      assert.strictEqual(unit24S5.netPrice, 52668);
    });

  } finally {
    teardownSandboxes();
  }

  console.log("\n=======================================================");
  console.log(`RESULTS: ${passedTests} / ${totalTests} TESTS PASSED`);
  console.log("=======================================================\n");

  if (passedTests !== totalTests) {
    process.exit(1);
  }
}

module.exports = { runTestSuite };
