// Connects @Nick_Cambodia_Bot to the NICK Cambodia Apps Script hub (Google Sheet "NICK Cambodia — Master Inventory & Leads"
// and Google Calendar). All network calls degrade gracefully to null/no-op when NICK_HUB_URL or NICK_INVENTORY_URL is unset.

const PROJECT_SLUGS = [
  ['time square 7', 'ts7'], ['ts7', 'ts7'],
  ['time square 8', 'ts8'], ['ts8', 'ts8'],
  ['time square 9', 'ts9'], ['ts9', 'ts9'],
  ['time square 10', 'ts10'], ['ts10', 'ts10'],
  ['time square 11', 'ts11'], ['ts11', 'ts11'],
  ['mvt2', 'mvt2'], ['mekong view 2', 'mvt2'],
  ['mvt6', 'mvt6'], ['mekong view 6', 'mvt6'],
];

function slugForListing(l) {
  const id = String((l && l.id) || '').toLowerCase();
  const name = String((l && l.name) || '').toLowerCase();
  for (const [needle, slug] of PROJECT_SLUGS) {
    if (id.startsWith(slug + '-') || id === slug || name.includes(needle)) return slug;
  }
  return '';
}

function unitCodeForListing(l) {
  const raw = String((l && (l.unit || l.id)) || '').trim().toUpperCase();
  if (!raw) return '';
  const m = raw.match(/^(?:TS\d+|MVT\d+)[-_ ]([A-Z0-9]+)$/i);
  return m ? m[1].toUpperCase() : raw;
}

// Filters out units marked Sold or Reserved in the live Google Sheet inventory JSON.
function applyInventoryStatus(listings, inventoryJson) {
  if (!Array.isArray(listings)) return [];
  const projects = inventoryJson && inventoryJson.projects;
  if (!projects || typeof projects !== 'object') return listings;
  return listings.filter((l) => {
    const slug = slugForListing(l);
    const code = unitCodeForListing(l);
    const statusMap = slug && projects[slug];
    if (!statusMap || !code) return true;
    const st = String(statusMap[code] || statusMap[String(l.id || '').toUpperCase()] || '').trim().toLowerCase();
    return st !== 'sold' && st !== 'reserved';
  });
}

function createNickHub({ url, key, inventoryUrl, fetchImpl, onError, ttlMs, clock } = {}) {
  const f = fetchImpl || ((...a) => fetch(...a));
  const now = clock || (() => Date.now());
  const cacheTtl = ttlMs || 60000;
  let invCache = null;
  let invAt = 0;
  let slotsCache = null;
  let slotsAt = 0;

  async function postHub(payload) {
    if (!url || !key) return null;
    try {
      const r = await f(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        redirect: 'follow',
        body: JSON.stringify(Object.assign({ hubKey: key }, payload)),
      });
      const j = await r.json().catch(() => null);
      if (!j || j.ok === false) {
        if (onError) onError(new Error('NickHub ' + payload.hubAction + ': ' + ((j && j.error) || 'HTTP ' + r.status)));
        return j;
      }
      return j;
    } catch (e) {
      if (onError) onError(e);
      return null;
    }
  }

  async function loadInventory() {
    if (!inventoryUrl) return null;
    if (invCache && now() - invAt < cacheTtl) return invCache;
    try {
      const sep = inventoryUrl.includes('?') ? '&' : '?';
      const target = /action=inventory/i.test(inventoryUrl) ? inventoryUrl : (inventoryUrl + sep + 'action=inventory');
      const r = await f(target, { redirect: 'follow' });
      const j = r && r.ok ? await r.json().catch(() => null) : null;
      if (j && j.ok && j.projects) { invCache = j; invAt = now(); }
    } catch (e) {
      if (onError) onError(e);
    }
    return invCache;
  }

  return {
    enabled: !!(url && key),
    hasInventorySync: !!inventoryUrl,
    trackVisitor: (info) => postHub(Object.assign({ hubAction: 'visitor' }, info || {})),
    getTourAvailability: async () => {
      if (slotsCache && now() - slotsAt < Math.max(cacheTtl, 120000)) return slotsCache;
      const res = await postHub({ hubAction: 'tour_slots' });
      if (res && res.ok) { slotsCache = res; slotsAt = now(); }
      return res;
    },
    bookTourHold: async (info) => {
      slotsCache = null; // invalidate slots cache on booking attempt
      return postHub(Object.assign({ hubAction: 'book_tour' }, info || {}));
    },
    // Nick confirmed the tour, or asked the client for another time: rename or delete the calendar event
    tourConfirm: (eventId) => postHub({ hubAction: 'tour_confirm', eventId: String(eventId || '') }),
    tourCancel: (eventId) => postHub({ hubAction: 'tour_cancel', eventId: String(eventId || '') }),
    getStats: () => postHub({ hubAction: 'stats' }),
    getProjectsSummary: () => postHub({ hubAction: 'projects_summary' }),
    syncSheets: () => postHub({ hubAction: 'sheet_sync' }),
    lookupUnit: (code, slug) => postHub({ hubAction: 'unit_lookup', code: String(code || ''), slug: slug ? String(slug) : '' }),
    setUnitStatus: ({ chatId, slug, unitCode, status }) => postHub({ hubAction: 'unit_status', chatId, slug, unitCode, status }),
    filterListings: async (listings) => applyInventoryStatus(listings, await loadInventory()),
  };
}

module.exports = { createNickHub, applyInventoryStatus, slugForListing, unitCodeForListing };
