/**
 * Cloudflare Worker for 战队荣耀榜 (pk.example.com)
 * - Serves static assets completely isolated from example.com personal site
 * - Provides strongly consistent Cloudflare D1 cloud persistence + rolling snapshots
 */

const MAX_BODY_BYTES = 2 * 1024 * 1024; // 2 MB generous safety cap
const SNAPSHOT_INTERVAL_MS = 10 * 60 * 1000; // auto snapshot at least every 10 min on activity
const MAX_SNAPSHOTS = 30;
const IMPORTANT_REASONS = new Set(['settle', 'week', 'new_task', 'reset', 'bonus', 'restore', 'manual']);

function jsonRes(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Robots-Tag': 'noindex, nofollow'
    }
  });
}

function summarizeState(state) {
  try {
    const cur = state.tasks?.find(t => t.id === state.currentTaskId) || state.tasks?.[0];
    const title = cur?.title || '未命名任务';
    const doneCount = Object.values(cur?.records || {}).filter(
      r => r && (r.status === 'perfect' || r.status === 'done')
    ).length;
    const ledgerCount = Array.isArray(state.ledger) ? state.ledger.length : 0;
    const weekCount = Array.isArray(state.weeks) ? state.weeks.length : 0;
    return `${title}（已打卡${doneCount}人 · 流水${ledgerCount}笔 · 周档${weekCount}期）`;
  } catch {
    return '云端自动存档';
  }
}

async function maybeCreateSnapshot(env, rev, reason, stateObj, stateJson, now) {
  const force = IMPORTANT_REASONS.has(reason);
  let shouldSave = force;
  if (!shouldSave) {
    const latest = await env.DB.prepare(
      'SELECT created_at FROM state_snapshots ORDER BY id DESC LIMIT 1'
    ).first();
    if (!latest || now - Number(latest.created_at) >= SNAPSHOT_INTERVAL_MS) {
      shouldSave = true;
    }
  }
  if (!shouldSave) return;

  const summary = summarizeState(stateObj);
  await env.DB.prepare(
    'INSERT INTO state_snapshots (rev, reason, summary, state_json, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(rev, reason || 'auto', summary, stateJson, now).run();

  // Keep only the latest MAX_SNAPSHOTS rows
  await env.DB.prepare(
    'DELETE FROM state_snapshots WHERE id NOT IN (SELECT id FROM state_snapshots ORDER BY id DESC LIMIT ?)'
  ).bind(MAX_SNAPSHOTS).run();
}

async function handleApi(request, env, url) {
  const path = url.pathname;

  // GET /api/state
  if (request.method === 'GET' && path === '/api/state') {
    const row = await env.DB.prepare(
      'SELECT state_json, rev, updated_at FROM app_state WHERE id = ?'
    ).bind('main').first();

    if (!row) {
      return jsonRes({ ok: true, rev: 0, updatedAt: 0, state: null });
    }
    return jsonRes({
      ok: true,
      rev: Number(row.rev),
      updatedAt: Number(row.updated_at),
      state: JSON.parse(row.state_json)
    });
  }

  // PUT /api/state
  if (request.method === 'PUT' && path === '/api/state') {
    const contentLength = Number(request.headers.get('content-length') || '0');
    if (contentLength > MAX_BODY_BYTES) {
      return jsonRes({ ok: false, error: 'Payload too large' }, 413);
    }

    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return jsonRes({ ok: false, error: 'Payload too large' }, 413);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonRes({ ok: false, error: 'Invalid JSON' }, 400);
    }

    const st = payload?.state;
    if (!st || !Array.isArray(st.teams) || st.teams.length === 0 || !Array.isArray(st.tasks) || st.tasks.length === 0) {
      return jsonRes({ ok: false, error: 'Invalid state shape' }, 400);
    }

    const reason = typeof payload.reason === 'string' ? payload.reason.slice(0, 32) : 'auto';
    const stateJson = JSON.stringify(st);
    const now = Date.now();

    const cur = await env.DB.prepare(
      'SELECT rev FROM app_state WHERE id = ?'
    ).bind('main').first();

    const nextRev = cur ? Number(cur.rev) + 1 : 1;

    await env.DB.prepare(
      `INSERT INTO app_state (id, state_json, rev, updated_at)
       VALUES ('main', ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         state_json = excluded.state_json,
         rev = excluded.rev,
         updated_at = excluded.updated_at`
    ).bind(stateJson, nextRev, now).run();

    await maybeCreateSnapshot(env, nextRev, reason, st, stateJson, now);

    console.log(JSON.stringify({ event: 'state_saved', rev: nextRev, reason, bytes: stateJson.length }));
    return jsonRes({ ok: true, rev: nextRev, updatedAt: now });
  }

  // GET /api/snapshots
  if (request.method === 'GET' && path === '/api/snapshots') {
    const { results } = await env.DB.prepare(
      'SELECT id, rev, reason, summary, created_at FROM state_snapshots ORDER BY id DESC LIMIT 20'
    ).all();
    return jsonRes({ ok: true, snapshots: results || [] });
  }

  // POST /api/snapshots/:id/restore
  const restoreMatch = path.match(/^\/api\/snapshots\/(\d+)\/restore$/);
  if (request.method === 'POST' && restoreMatch) {
    const snapId = Number(restoreMatch[1]);
    const snap = await env.DB.prepare(
      'SELECT id, rev, state_json FROM state_snapshots WHERE id = ?'
    ).bind(snapId).first();
    if (!snap) {
      return jsonRes({ ok: false, error: 'Snapshot not found' }, 404);
    }

    const now = Date.now();
    // Save current state as a safety snapshot before restoring
    const cur = await env.DB.prepare(
      'SELECT state_json, rev FROM app_state WHERE id = ?'
    ).bind('main').first();
    if (cur) {
      try {
        await maybeCreateSnapshot(env, Number(cur.rev), 'restore', JSON.parse(cur.state_json), cur.state_json, now);
      } catch {}
    }

    const nextRev = cur ? Number(cur.rev) + 1 : 1;
    await env.DB.prepare(
      `INSERT INTO app_state (id, state_json, rev, updated_at)
       VALUES ('main', ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         state_json = excluded.state_json,
         rev = excluded.rev,
         updated_at = excluded.updated_at`
    ).bind(snap.state_json, nextRev, now).run();

    console.log(JSON.stringify({ event: 'snapshot_restored', snapId, nextRev }));
    return jsonRes({ ok: true, rev: nextRev, updatedAt: now, state: JSON.parse(snap.state_json) });
  }

  return jsonRes({ ok: false, error: 'Not found' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) {
        return await handleApi(request, env, url);
      }

      const assetRes = await env.ASSETS.fetch(request);
      const headers = new Headers(assetRes.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      if (url.pathname === '/' || url.pathname.endsWith('.html')) {
        headers.set('Cache-Control', 'no-cache');
      }
      return new Response(assetRes.body, {
        status: assetRes.status,
        statusText: assetRes.statusText,
        headers
      });
    } catch (err) {
      console.error(JSON.stringify({
        event: 'worker_error',
        path: url.pathname,
        error: err instanceof Error ? err.message : String(err)
      }));
      return jsonRes({ ok: false, error: 'Internal server error' }, 500);
    }
  }
};
