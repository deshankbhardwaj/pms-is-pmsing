// M4 Method Mixer: traditional ↔ contemporary blend per role, shown as an audio-mixer board.
import * as UI from '../ui.js';
import { gauge } from '../charts.js';
import { EVIDENCE, NOVEL } from '../evidence.js';
const { esc, gsap, RM } = UI;
const srcLinks = (list) => list.map(([t, u]) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t))).join(' · ');
const DIM = { M: 'measurability', I: 'interdependence', S: 'standardisation', N: 'innovation', D: 'digital access', L: 'seniority', R: 'regulatory criticality', T: 'talent supply', K: 'company pace' };

const poolOf = (ctx, rid) => ctx.out.pools.find((p) => p.role_id === rid && p.homeCountry === 'IN') || ctx.out.pools.find((p) => p.role_id === rid);
const channels = (ctx) => {
  const ms = ctx.rules.methods.methods.filter((m) => !m.public_sector_only || ctx.out.org.sector === 'public');
  return [...ms.filter((m) => m.family === 'traditional'), ...ms.filter((m) => m.family === 'contemporary')];
};

// Methods in practice: one method at a time (research, who uses it, who moved away, PRISM's use), then what is new.
// Where the engine puts a method, read live from this run's blends; or why it is in none.
function whereUsed(ctx, id, m) {
  if (m.public_sector_only && ctx.out.org.sector !== 'public') return { on: false, text: 'Public-sector organisations only.' };
  const byRole = new Map();
  for (const p of ctx.out.pools) {
    const o = byRole.get(p.role_id) || { all: [], has: {} };
    o.all.push(p.homeCountry);
    const it = p.methods.items.find((x) => x.id === id);
    if (it) o.has[p.homeCountry] = it.pct;
    byRole.set(p.role_id, o);
  }
  const CN = { IN: 'India', CN: 'China', ALL: 'India + China' };
  const parts = [];
  for (const [rid, o] of byRole) {
    const got = Object.entries(o.has);
    if (!got.length) continue;
    const t = ctx.idx.role.get(rid)?.title || rid;
    const same = got.length === o.all.length && new Set(got.map(([, v]) => v)).size === 1;
    parts.push(same ? `${t} ${got[0][1]}%` : `${t} ${got.map(([c, v]) => `${v}% in ${CN[c]}`).join(', ')}${got.length < o.all.length ? ` (not in ${o.all.filter((c) => !(c in o.has)).map((c) => CN[c]).join(', ')})` : ''}`);
  }
  if (parts.length) return { on: true, text: parts.join(' · ') };
  // in no blend: its best fit, and where it ranked there
  let best = null;
  for (const p of ctx.out.pools) {
    const k = p.methods.all.findIndex((x) => x.id === id);
    if (k >= 0 && (!best || k < best.k || (k === best.k && p.methods.all[k].affinity > best.a))) best = { k, a: p.methods.all[k].affinity, role: p.role_id };
  }
  if (id === 'ranking') return { on: false, text: 'No pool passes the three ranking tests in this run, so no one is ranked.' };
  return { on: false, text: best ? `In no blend here. Its best fit is ${ctx.idx.role.get(best.role)?.title || best.role}, where it comes ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][best.k] || `#${best.k + 1}`} (the top ${ctx.rules.methods.top_n} are blended).` : 'In no blend here.' };
}
function practice(ctx, pool) {
  const all = ctx.rules.methods.methods.filter((m) => EVIDENCE[m.id]);
  const inBlend = Object.fromEntries(pool.methods.items.map((i) => [i.id, i.pct]));
  const want = ctx.state.sel.mixMethod ?? pool.methods.items[0]?.id;
  const roleT = esc(ctx.idx.role.get(ctx.state.sel.mixRole)?.title || 'this role');
  const fill = (t) => String(t).replace(/\{org\}/g, ctx.out.org.org_name || 'This organisation').replace(/\{pace\}/g, ctx.out.org.pace ?? '—').replace(/\{checkins\}/g, ctx.out.cadence?.checkins || 'regular');
  const list = (xs) => `<ul class="mip-list">${xs.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const row = (m) => {
    const ev = EVIDENCE[m.id], w = whereUsed(ctx, m.id, m), open = m.id === want;
    return `<div class="mj${inBlend[m.id] ? ' hit' : ''}${open ? ' open' : ''}" data-mj="${esc(m.id)}">
      <button class="mj-head" data-mip="${esc(m.id)}" aria-expanded="${open}" aria-controls="mjd-${esc(m.id)}">
        <span class="mj-name"><b>${esc(m.name)}</b><span class="tag ${m.family === 'traditional' ? 'warn' : 'info'}">${esc(m.family)}</span>${inBlend[m.id] ? `<span class="tag purple">${inBlend[m.id]}% of ${roleT}</span>` : ''}</span>
        <span class="mj-cell"><span class="lab">Who uses it</span>${esc(ev.usedBy)}</span>
        <span class="mj-cell"><span class="lab">Who moved away, or its limit</span>${esc(ev.notBy)}</span>
        <span class="mj-cell mj-why"><span class="lab">Why PRISM uses it</span>${esc(fill(ev.why))}</span>
        <span class="mj-where${w.on ? '' : ' off'}"><span class="lab">Where in PRISM now</span>${esc(w.text)}</span>
        <span class="mj-more" aria-hidden="true">${open ? 'Hide the evidence ▴' : 'The research and sources ▾'}</span>
      </button>
      ${open ? `<div class="mj-detail" id="mjd-${esc(m.id)}"><div class="mip-cols"><div><h3>What the research says</h3>${list(ev.research)}</div><div><h3>Who uses it</h3>${list(ev.uses)}</div><div><h3>Who moved away, or its limits</h3>${list(ev.away)}</div></div>
        <p class="small muted mt mip-src">Sources: ${srcLinks(ev.sources)}</p></div>` : ''}</div>`;
  };
  return `
    <div class="card mt" id="mipCard"><div class="row between"><h2 class="h4" style="margin:0">Why each method: who uses it, who moved away, and why PRISM uses it</h2><span class="small muted">Highlighted: in ${roleT}'s blend. Click a method for the research and sources.</span></div>
      <p class="why mt">Every example is a documented case. "Where in PRISM now" is read from this run, so it changes when you change a rule, a role or the Strategy DNA.</p>
      <div class="mj-list mt"><div class="mj-fam">Traditional</div>${all.filter((m) => m.family === 'traditional').map(row).join('')}<div class="mj-fam">Contemporary</div>${all.filter((m) => m.family === 'contemporary').map(row).join('')}</div>
      <p class="why mt">Also in the textbooks, and folded into the methods above: the graphic rating scale (the 1–5 scale under every method), the essay (the review notes), paired comparison (inside Ranking), competency assessment (360° and BARS) and people analytics (the engine itself).</p></div>
    <div class="card mt" id="novelCard"><h2 class="h4">What is new in PRISM, and why we chose it</h2>
      <p class="why">No company is documented as doing these exactly as PRISM does. Each one starts from a real practice or finding, named below, and the reason we changed it.</p>
      <div class="novel mt">${NOVEL.map((n) => `<div class="nv"><div class="row between"><b>${esc(n.what)}</b><span class="tag purple">New in PRISM</span></div><p><span class="lab">Real-world basis</span>${esc(n.real)}</p><p><span class="lab">Why we chose it</span>${esc(n.why)}</p><p class="small muted">${srcLinks(n.sources)}</p></div>`).join('')}</div></div>`;
}

export default {
  dark: true,
  nextNote: 'Should anyone be ranked against anyone?',
  render(ctx) {
    const rows = ctx.roles().map((r) => ({ id: r.role_id, role: r, p: poolOf(ctx, r.role_id) })).filter((r) => r.p);
    const pref = ctx.sel('mixRole', 'ASM');
    const rid = rows.some((r) => r.id === pref) ? pref : rows[0]?.id;
    if (!rid) return `${UI.pageHead({ eyebrow: 'M4 · Method Mixer', title: 'No roles with people yet', sub: 'Load an organisation with employees in the Data Hub to see each role\'s appraisal blend.' })}`;
    ctx.state.sel.mixRole = rid;
    const pool = poolOf(ctx, rid);
    const ch = channels(ctx);
    const nT = ch.filter((m) => m.family === 'traditional').length;
    const maxAff = Math.max(...pool.methods.all.map((x) => x.affinity), 1);
    return `
      ${UI.pageHead({ eyebrow: 'M4 · Method Mixer', title: 'Traditional or contemporary? <em>It depends on the job.</em>', sub: 'Each role is scored on eight job traits plus the company\'s pace. Every appraisal method has an affinity for those traits; the top three are blended. No method wins everywhere.' })}
      <div class="chips mb" id="mixRoles" role="group" aria-label="Choose a role">${rows.map((r) => `<button class="chipbtn${r.id === rid ? ' on' : ''}" data-role="${esc(r.id)}" aria-pressed="${r.id === rid}">${esc(r.role.title)}</button>`).join('')}</div>
      <div class="board">
        <div class="mixer-scroll">
          <div class="channels" id="channels" style="--n:${ch.length};--nt:${nT};--cols:${Math.max(nT, ch.length - nT, 1)}" role="img" aria-label="${esc(`Method blend for ${ctx.idx.role.get(rid).title}: ${pool.methods.items.map((i) => `${i.name} ${i.pct}%`).join(', ')}`)}">
            ${ch.map((m) => `<div class="ch ${m.family}" data-id="${esc(m.id)}" style="--cc:${m.family === 'traditional' ? '#ff9f43' : '#48dbfb'}"><div class="val">0%</div><div class="track"><div class="fill"></div><div class="knob"></div></div><div class="name">${esc(m.name)}</div></div>`).join('')}
            <div class="grp t" style="--gc:#ff9f43;grid-column:span ${nT}">Traditional</div><div class="grp c" style="--gc:#48dbfb;grid-column:span ${ch.length - nT}">Contemporary</div>
          </div>
          <div class="mix-legend"><span><i style="background:#ff9f43"></i>Traditional</span><span><i style="background:#48dbfb"></i>Contemporary</span></div>
        </div>
        <div class="gauge-box">${gauge(pool.methods.contemporaryPct)}<div class="pct" id="mixPct">${pool.methods.contemporaryPct}% contemporary</div><div class="tag mt" style="font-size:12px">${esc(pool.methods.label)}</div></div>
      </div>
      <div class="grid g2 mt">
        <div class="card"><h2 class="h4">Why this blend for ${esc(ctx.idx.role.get(rid).title)}</h2>
          ${pool.methods.items.map((i) => `<div class="mt"><div class="row between"><b>${esc(i.name)}</b><span class="tag ${i.family === 'traditional' ? 'warn' : 'info'}">${i.pct}%</span></div><p class="why">${esc(i.why)} <span style="opacity:.75">Driven by ${i.drivers.map((d) => `${esc(DIM[d.dim])} (${d.effect >= 0 ? '+' : ''}${UI.fmt(d.effect, 1)})`).join(' and ')}.</span></p></div>`).join('')}
          ${pool.verdict === 'absolute' ? '<p class="why mt">Ranking is not on the board: the Ranking Engine gave this role absolute standards, so ranking methods are switched off.</p>' : ''}</div>
        <div class="card"><h2 class="h4">Affinity scores (all methods)</h2>
          ${pool.methods.all.map((a) => `<div class="hbar aff"><span class="lab">${esc(a.name)}</span>${UI.bar((Math.max(0, a.affinity) / maxAff) * 100, a.family === 'traditional' ? '#ff9f43' : '#48dbfb')}<span class="val">${UI.fmt(a.affinity, 1)}</span></div>`).join('')}
          <p class="why mt">Affinity = bias + Σ coefficient × (trait − 3). Pace enters as (pace − 5.5) / 2.25, so a cutthroat company leans towards fast, frequent methods.</p></div>
      </div>
      <div class="card mt"><h2 class="h4">Every role at a glance</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Role</th><th scope="col">Blend</th><th scope="col">Top three</th><th scope="col" style="width:30%">Traditional ↔ contemporary</th></tr></thead><tbody>
        ${rows.map((r) => `<tr class="click" data-role="${esc(r.id)}"><td><b>${esc(r.role.title)}</b></td><td><span class="tag ${r.p.methods.label === 'Contemporary' ? 'info' : r.p.methods.label === 'Hybrid' ? 'purple' : 'warn'}">${esc(r.p.methods.label)}</span></td><td class="small">${r.p.methods.items.map((i) => `${esc(i.name)} ${i.pct}`).join(' · ')}</td><td><div class="tc-bar" role="img" aria-label="${r.p.methods.traditionalPct}% traditional"><i style="width:${r.p.methods.traditionalPct}%"></i></div></td></tr>`).join('')}
      </tbody></table></div></div>
      ${practice(ctx, pool)}`;
  },
  mount(root, ctx) {
    const rid = ctx.state.sel.mixRole;
    if (!rid || !root.querySelector('#channels')) return;
    root.querySelectorAll('[data-role]').forEach((b) => b.addEventListener('click', () => ctx.setSel('mixRole', b.dataset.role)));
    root.querySelectorAll('[data-mip]').forEach((b) => b.addEventListener('click', () => ctx.setSel('mixMethod', ctx.state.sel.mixMethod === b.dataset.mip ? '' : b.dataset.mip)));
    const pool = poolOf(ctx, rid);
    const pct = Object.fromEntries(pool.methods.items.map((i) => [i.id, i.pct]));
    const prev = ctx.state.mixPrev || {};
    const tweens = [];
    root.querySelectorAll('.ch').forEach((el, i) => {
      const to = pct[el.dataset.id] || 0, from = prev[el.dataset.id] || 0, o = { v: from };
      el.style.setProperty('--v', from);
      el.classList.toggle('live', to > 0);
      tweens.push(gsap.to(el, { '--v': to, duration: RM ? 0 : 1.1, ease: 'elastic.out(1,0.55)', delay: RM ? 0 : 0.2 + i * 0.04 }));
      tweens.push(gsap.to(o, { v: to, duration: RM ? 0 : 0.8, delay: RM ? 0 : 0.2 + i * 0.04, onUpdate: () => { el.querySelector('.val').textContent = `${Math.round(o.v)}%`; } }));
    });
    ctx.onCleanup(() => tweens.forEach((t) => t.kill()));
    ctx.state.mixPrev = pct;
  },
};
