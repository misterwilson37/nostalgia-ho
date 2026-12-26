// Spaceward Ho! web remake — "Why?" on a puzzling report (Jake, 26 Dec 2026): the remake's own, a modern convenience. No version had it.
//
// HOWHY(G, p, m, F) says why a report came, from the game's own numbers as they stand now, and what can be done about it, or null for a report with nothing to explain.
//   { say: [[words, ...fillings]], can: [[words, ...]], over: true when it won't come back as things stand, tip: a key of js/help.js's DOS 2.0 manual, quoted under it }
// F: { money(n), num(n), grav(g), tr(words) } write a number, and a menu's name, as the page does; line: the look draws a losing colony's least share as a line in its bar; anytime: its Fix Spending isn't dimmed while reports are unread. The words are rows of js/ui-text.js ("Why?").
// Begun with 1.2's spending warnings, then 2.0's (js/rules-dos.js economy20, terraMine20, shipyard; each routine's address is there). A version is in WHY only once its own rules have been read for it.
(function (root) {
'use strict';
const trunc = Math.trunc, share = (M, pm) => !(pm > 0) ? 0 : M < 2000000 ? trunc(M * pm / 1000) : trunc(M / 1000) * pm; // (share20)
// Fix Spending tried on a copy: does it end this colony's trouble? (It gives a colony money out of the Savings bar alone, slot by slot, so there may be none left when its turn comes.)
function fixes(G, p, s, ok) {
  const H = JSON.parse(JSON.stringify(G)), q = H.players[p.id], FS = root.HO.rules(H).fixSpending; if (!FS) return false;
  for (let cur = -1, n = 0; n < 60; n++) { const r = FS.next(H, q, cur); if (r.text == null) break; cur = r.cur; }
  return ok(root.HO.rules(H).keyPm(q, s.id));
}
function why12(G, p, m, F) {
  const s = m.star != null ? G.stars[m.star] : null; if (!s || s.owner !== p.id) return null;
  const rs = root.HO.rules(G), t = String(m.text || ''), M = Math.max(0, p.savings), pm = rs.keyPm(p, s.id), loss = Math.max(0, -(s.oInc || 0)), gave = share(M, pm), left = gave - loss;
  const [T, X, S] = rs.colonyBars3(G, p, s), q = (s.queue || []).filter(it => it.n > 0), kept = s.yard || 0, ship = left > 0 && S > 0 ? share(left, S) + kept : 0, // (kept: what was set aside for a ship since taken out of the queue; it comes back this turn, whatever the bars)
    limit = Math.max(500, trunc(M / 100));
  const needs = [F.line ? '%1$s loses money, so it needs %2$s a turn to survive. That is the black line in its bar.' : '%1$s loses money, so it needs %2$s a turn to survive.', s.name, F.money(loss)], pays = ['%s makes money, so it needs nothing from you to survive.', s.name];
  const fix = [F.anytime ? 'Choose %1$s in the %2$s menu.' : 'Choose %1$s in the %2$s menu, once you have read your reports.', F.tr('Fix Spending'), F.tr('Galaxy')];
  if (/^You are spending money on shipbuilding at .* but have no ships queued\.$/.test(t)) {
    if (q.length || ship <= limit || G.opts.overspendWarnings === false) return { say: [loss ? needs : pays, ['As things stand now, this warning won’t come back.']], can: [], over: true, tip: 'interest' };
    const busy = T > 0 || X > 0;
    return { say: [loss ? needs : pays, loss ? ['You are giving it %1$s, so %2$s is left over.', F.money(gave), F.money(left)] : ['You are giving it %s.', F.money(gave)],
      T === -1 && X === -1 ? ['Its terraforming and mining are finished, so shipbuilding is the only thing left to spend on, and no ships are queued there.'] : ['%s of that goes to shipbuilding, and no ships are queued there.', F.money(ship)],
      ['Money it can’t use isn’t lost: it goes back to your savings.']],
    can: [...(kept > limit ? [] : [busy ? ['Drag its Ship bar down to nothing. Its other work gets the money instead.'] : loss ? (F.line ? ['Drag its bar down to the line, but not below it.'] : ['Give it %s, but no less.', F.money(loss)]) : ['Drag its bar down to nothing.'], ...(!busy && fixes(G, p, s, (v) => share(M, v) - loss + kept <= limit && share(M, v) >= loss) ? [fix] : [])]),
      ['Queue some ships there.'], ['Turn off %1$s in the %2$s menu.', F.tr('Give Overspending Warnings'), F.tr('Options')]], any: true, tip: 'interest' };
  }
  if (/^You are spending money on shipbuilding at .* but have no metal available\.$/.test(t)) {
    const d = q.length ? root.HO.getDesign(G, p.id, q[0].did) : null; if (!d) return { say: [['As things stand now, this warning won’t come back.']], can: [], over: true };
    const c = root.HO.shipCostNow ? root.HO.shipCostNow(G, p, d) : null, set = s.yardMetal || 0;
    return { say: [['%s has ships queued, but there wasn’t enough metal to build them.', s.name], ...(c ? [['The next one needs %1$s metal. You have %2$s.', F.num(c.metal), F.num(Math.max(0, p.metal) + set)]] : []), ['Money it can’t use isn’t lost: it goes back to your savings.']],
      can: [['Mine more metal, at a planet of yours that still has some.'], ['Scrap ships you don’t need: some of their metal comes back to you.'], ['Give %s less money until you have the metal.', s.name]] };
  }
  if (/^You have ships queued at .* but have no money allocated for shipbuilding\.$/.test(t)) {
    if (!q.length || left >= 500 && S > 0) return { say: [['As things stand now, this warning won’t come back.']], can: [], over: true };
    const say = [], can = [];
    if (left < 500) { say.push(loss ? needs : pays, ['You are giving it %1$s. This warning comes when less than %2$s is left for its work.', F.money(gave), F.money(500)]); can.push(['Drag its bar up.']); }
    if (S <= 0) { say.push(['Its Ship bar is at nothing, so no money reaches its shipyard.']); can.push(['Drag its Ship bar up.']); }
    can.push(['Take the ships out of its queue.']); return { say, can, any: !(left < 500 && S <= 0), tip: loss ? 'colonyBar' : null };
  }
  if (/^Your colony at .* is not receiving sufficient funds to support itself\.$/.test(t)) {
    if (left >= 0) return { say: [loss ? needs : pays, ['As things stand now, this warning won’t come back.']], can: [], over: true, tip: 'colonyBar' };
    const lo = rs.minShare(G, p, s.id), say = [needs.slice(), ['You are giving it %s, so its people are leaving. When none are left, the colony is abandoned.', F.money(gave)]];
    if (!lo) { say[0] = ['%1$s needs %2$s a turn to survive, and that is more than all the money you have.', s.name, F.money(loss)]; return { say, can: [], tip: 'colonyBar' }; }
    return { say, can: [(F.line ? ['Drag its bar up to the line, or past it.'] : ['Give it %s or more.', F.money(loss)]), ...(fixes(G, p, s, (v) => v >= lo) ? [fix] : [])], any: true, tip: 'colonyBar' };
  }
  if (/^Warning: you are terraforming .*, a planet that will never become profitable\.$/.test(t)) {
    const say = [['The gravity of %1$s is %2$s, and your people’s own is %3$s. With gravity this far off, a colony loses money even at the perfect temperature.', s.name, F.grav(s.g), F.grav(p.homeG)]];
    if (s.cls20 !== 2 || !(share(left, T) > 50)) return { say: [...say, ['As things stand now, this warning won’t come back.']], can: [], over: true, tip: 'gravity' };
    // (with Terra its only bar, DOS's and Windows' one step a move leaves it full: rs.dragColonyBar on a copy; the Ship bar all the way up takes its place)
    const H = JSON.parse(JSON.stringify(G)), z = H.stars[s.id], stuck = rs.dragColonyBar && rs.dragColonyBar(H, H.players[p.id], z, 0, 0)[0] > 0;
    return { say, can: [...(stuck ? [['Drag its Ship bar all the way up.'], ...(q.length ? [] : [['Queue some ships there.']])] : [['Drag its Terra bar down to nothing.']]), ...(s.metal > 0 ? [['Mine its metal: it has %s left.', F.num(Math.floor(s.metal))]] : [])], tip: 'gravity' };
  }
  return null;
}
// The question at End Turn, "Do you really want to abandon them?" (1.2's ALRT 5060): stars, the colonies it is about; F.yes and F.no, its two buttons' words.
// (a colony short of what covers its loss keeps people x share / loss, less 100: KillUnsupportedStars, 1.2F @a0960; js/rules-dos.js economy20)
function ask12(G, p, stars, F) {
  const rs = root.HO.rules(G), M = Math.max(0, p.savings), fix32 = root.HO.fixed(G, 'starve32'), each = (s) => {
    const loss = Math.max(0, -(s.oInc || 0)), gave = share(M, rs.keyPm(p, s.id)), n = Math.round(s.pop * 1000), all = n * gave, u = gave >= loss ? n : Math.max(0, trunc((fix32 ? all : all | 0) / loss) - 100);
    // (those who stay have children the same turn, by dice: ComputeIncomeAndPopulation, js/rules-dos.js pass2_20; the middle of them, to the nearest hundred or thousand)
    const mx = trunc(root.HO.maxPop(G, p, s) * 1000), add = u >= mx ? mx / 1000 + mx / 20000 : -loss <= -7500 ? Math.min(mx / 1000, 2 * u) + 2 : Math.min(mx / 20 + mx / 200, 2 * u + 2), v = u + add, by = v >= 20000 ? 1000 : v >= 1000 ? 100 : 10;
    return u ? ['%1$s needs %2$s to survive and is getting %3$s. It has %5$s people. Next turn it will have about %4$s.', s.name, F.money(loss), F.money(gave), F.num(Math.max(1, Math.round(v / by)) * by), F.num(n)] : ['%1$s needs %2$s to survive and is getting %3$s. Next turn it will be abandoned.', s.name, F.money(loss), F.money(gave)]; };
  const top = stars.length > 5 ? stars.slice(0, 4) : stars, more = stars.length - top.length, all = stars.every(s => fixes(G, p, s, (v) => v >= rs.minShare(G, p, s.id)));
  return { say: [...top.map(each), ...(more ? [['And %s more.', String(more)]] : []), ['“%s” ends the turn with your spending as it is.', F.yes]], head: ['To save them, choose “%s”, and then:', F.no],
    can: [F.line ? ['Drag each one’s bar up to the line, or past it.'] : ['Give each one at least what it needs.'], ...(all ? [['Or choose %1$s in the %2$s menu.', F.tr('Fix Spending'), F.tr('Galaxy')]] : [])], any: true, tip: null };
}
// 2.0 plays the same routines (js/rules-dos.js shipyard, terraMine20, economy20 are its own, which 1.2 takes; every turn of the kept saves of Mac 2.0.1, DOS and Windows 2.0 is exact), so the same words hold for the Mac 2.0.1's
// rules and for DOS's and Windows' ('dos'); node tools/why-check.js mac20 and dos (26 Dec 2026)
const WHY = { 12: why12, mac20: why12, dos: why12 }, ASK = { 12: ask12, mac20: ask12, dos: ask12 };
root.HOWHYASK = (G, p, stars, F) => { const f = G && ASK[root.HO.rules(G).id]; return f && stars && stars.length ? f(G, p, stars, F) : null; };
root.HOWHY = (G, p, m, F) => { const f = G && WHY[root.HO.rules(G).id]; return f ? f(G, p, m, F) : null; };
})(typeof window !== 'undefined' ? window : globalThis);
