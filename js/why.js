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
function fixes(G, p, s, ok, F) {
  if (F && F.nofix) return false; // (a look whose menus have no Fix Spending)
  const H = JSON.parse(JSON.stringify(G)), q = H.players[p.id], FS = root.HO.rules(H).fixSpending; if (!FS) return false;
  for (let cur = -1, n = 0; n < 60; n++) { const r = FS.next(H, q, cur); if (r.text == null) break; cur = r.cur; }
  return ok(root.HO.rules(H).keyPm(q, s.id));
}
// (F.line false: the look's bars draw no least share, so the manual's passage about "a black line in the bar" isn't quoted: the Amiga's, Crossover 46)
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
    can: [...(kept > limit ? [] : [busy ? ['Drag its Ship bar down to nothing. Its other work gets the money instead.'] : loss ? (F.line ? ['Drag its bar down to the line, but not below it.'] : ['Give it %s, but no less.', F.money(loss)]) : ['Drag its bar down to nothing.'], ...(!busy && fixes(G, p, s, (v) => share(M, v) - loss + kept <= limit && share(M, v) >= loss, F) ? [fix] : [])]),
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
    if (left >= 0) return { say: [loss ? needs : pays, ['As things stand now, this warning won’t come back.']], can: [], over: true, tip: F.line === false ? null : 'colonyBar' };
    const lo = rs.minShare(G, p, s.id), say = [needs.slice(), ['You are giving it %s, so its people are leaving. When none are left, the colony is abandoned.', F.money(gave)]];
    if (!lo) { say[0] = ['%1$s needs %2$s a turn to survive, and that is more than all the money you have.', s.name, F.money(loss)]; return { say, can: [], tip: F.line === false ? null : 'colonyBar' }; }
    return { say, can: [(F.line ? ['Drag its bar up to the line, or past it.'] : ['Give it %s or more.', F.money(loss)]), ...(fixes(G, p, s, (v) => v >= lo, F) ? [fix] : [])], any: true, tip: F.line === false ? null : 'colonyBar' };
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
  const top = stars.length > 5 ? stars.slice(0, 4) : stars, more = stars.length - top.length, all = stars.every(s => fixes(G, p, s, (v) => v >= rs.minShare(G, p, s.id), F));
  return { say: [...top.map(each), ...(more ? [['And %s more.', String(more)]] : []), ['“%s” ends the turn with your spending as it is.', F.yes]], head: ['To save them, choose “%s”, and then:', F.no],
    can: [F.line ? ['Drag each one’s bar up to the line, or past it.'] : ['Give each one at least what it needs.'], ...(all ? [['Or choose %1$s in the %2$s menu.', F.tr('Fix Spending'), F.tr('Galaxy')]] : [])], any: true, tip: null };
}
// Mac 3.0.1 and 4.0.5 and Windows 4.0.5 (26 Dec 2026). Their money goes another way (js/rules-301.js, js/rules-405.js: DeductInterest @a0e32, MaintainAndKillStars, TerraformMineStars @a129a): the interest
// owed and then what the losing colonies need are paid before any bar gets a share, from the turn's money and then from Ship Savings, down to five times the income owed. No bar can save a colony there.
// What comes next turn is seen by playing those steps on a copy (rs.payNow).
function why30(G, p, m, F) {
  const t = String(m.text || ''), is = (re) => re.test(t), rs = root.HO.rules(G);
  const K = is(/^Your colony at .* is not receiving sufficient funds to support itself\.$/) ? 'starve' : is(/^Warning! +Ship money is being used to support .*\.$/) ? 'used' : is(/^Uh-oh! +Having to borrow more ship money/) ? 'borrow'
    : is(/^You don['’]t have enough money! +You['’]re neglecting your planets!/) ? 'warming' : is(/^Due to a lack of funds, one of your fleets can['’]t be maintained\./) ? 'fleet' : is(/^Warning: you are terraforming .*, a planet that will never become profitable\.$/) ? 'terra'
    : is(/^Warning! +After supporting your planets and paying your interest, you have no money to spend!$/) ? 'none' : is(/ has run out of metal\. +You should probably abandon it\.$/) ? 'metal' : is(/^You are not spending any money on technology research\.$/) ? 'tech' : null;
  if (!K) return null;
  const s = m.star != null ? G.stars[m.star] : null, here = K === 'starve' || K === 'used' || K === 'terra' || K === 'metal'; if (here && (!s || s.owner !== p.id)) return null;
  const mark = here && s.abandon301, over = ['As things stand now, this warning won’t come back.'], leave = ['Abandon it: %1$s in the %2$s menu.', F.tr('Abandon Planet'), F.tr('Galaxy')], leaveAny = ['Abandon colonies that lose money: %1$s in the %2$s menu.', F.tr('Abandon Planet'), F.tr('Galaxy')],
    ships = ['Buy no more ships until you have the money.'], save = ['Give Ship Savings a bigger share when there is money left over.'];
  if (K === 'metal') return { say: [grav30(s, p, F), ['Its metal was all it was good for.']], can: mark ? [] : [leave] };
  const H = JSON.parse(JSON.stringify(G)), q = H.players[p.id]; q.inbox = []; root.HO.rules(H).payNow(H, q);
  const same = (x) => String(x.text) === t, comes = q.inbox.some(same);
  const cols = root.HO.colonies(G, p.id).filter(c => !c.abandon301 && (c.oInc || 0) < 0), need = cols.reduce((a, c) => a - c.oInc, 0), I = q.oInterest || 0, most = Math.max(0, -(p.lim405 != null ? p.lim405 : -5 * Math.max(0, p.oInc || 0))), money = p.tm || 0;
  const first = ['Losing colonies and interest are paid before any of your bars get money.'], owe = I < 0 ? [['You owe %1$s, and a turn’s interest on that is %2$s.', F.money(-p.savings), F.money(-I)]] : [], debt = p.savings < 0 ? [save] : [];
  const now = [...owe, ...(need > 0 ? [[cols.length > 1 ? 'You have %1$s this turn. Your losing colonies need %2$s.' : 'You have %1$s this turn. Your losing colony needs %2$s.', F.money(money), F.money(need)]] : [['You have %s this turn.', F.money(money)]])];
  if (K === 'terra') {
    const say = [grav30(s, p, F)], [T, X] = rs.bars(s); if (!comes) return { say: [...say, over], can: [], over: true, tip: 'gravity' };
    return { say, can: [X >= 0 ? ['Move its slider from %1$s to %2$s.', F.tr('Terraform'), F.tr('Mine')] : ['Drag its bar down to nothing.'], leave], any: true, tip: 'gravity' };
  }
  if (K === 'starve' || K === 'used') {
    const say = [['%1$s loses money, so it needs %2$s a turn to survive.', s.name, F.money(Math.max(0, -(s.oInc || 0)))], first];
    if (!((s.oInc || 0) < 0)) say[0] = ['%s makes money, so it needs nothing from you to survive.', s.name];
    if (!comes) { const gone = !mark && !(H.stars[s.id].owner === p.id), other = q.inbox.some(x => x.star === s.id && /not receiving sufficient|Ship money is being used/.test(x.text)); return { say: [...say, ...(gone ? [...now, ['Next turn nobody will be left there.']] : other ? [...now, ['Next turn there will be another warning about it.']] : [over])], can: gone || other ? [ships, leaveAny] : [], over: true }; }
    if (K === 'used') return { say: [...say, ...now, ['Ship Savings pays the rest, and your bars get nothing.']], can: [leave, ships] };
    return { say: [...say, ...now, ['Ship Savings pays the rest, but you can’t owe more than five times your income, %s.', F.money(most)], ['That isn’t enough, so people are leaving. When none are left, the colony is abandoned.']], can: [leave, ships] };
  }
  if (K === 'borrow') return { say: [['The interest on your debt was more than your income, so you had to borrow the rest too.'], ...(comes ? [...owe, ['You have %s this turn.', F.money(money)]] : [over])], can: comes ? [ships, save] : [], over: !comes };
  if (K === 'warming' || K === 'fleet') {
    const say = [['The interest on your debt was more than your income and all you could still borrow.'], K === 'warming' ? ['When that happens, the temperature of every planet of yours moves away from what your people like.'] : ['When that happens, one of your fleets is picked at random. If it is at a planet, it is scrapped.']], again = q.inbox.some(x => /neglecting your planets/.test(x.text));
    return { say: [...say, ...(again ? [...owe, ['You have %1$s this turn, and you can’t owe more than five times your income, %2$s.', F.money(money), F.money(most)]] : [over])], can: again ? [ships, save, leaveAny] : [], over: !again };
  }
  if (K === 'none') {
    const short = money + I - need < 0; return { say: [first, ...now, ...(short ? [['That is more than you have, so your bars get nothing.']] : [over])], can: short ? [...(need > 0 ? [leaveAny] : []), ships, ...debt] : [], over: !short };
  }
  // (nothing for research: a bar at nothing says it all by itself; with a share there, the money was gone before)
  if (!(rs.keyPm(p, 'tech') > 0)) return null;
  const none = !rs.share20(q.tm || 0, rs.keyPm(p, 'tech'));
  return { say: [first, ...(!none ? [over] : [...now, ['Nothing is left for your bars, whatever they show.']])], can: none ? [...(need > 0 ? [leaveAny] : []), ships] : [], over: !none };
}
const grav30 = (s, p, F) => ['The gravity of %1$s is %2$s, and your people’s own is %3$s. With gravity this far off, a colony loses money even at the perfect temperature.', s.name, F.grav(s.g), F.grav(p.homeG)];
// 5.0.x, the Palm, iOS and Android (26 Dec 2026): js/rules-original.js interest505, colonySupport505, terraMine505, research505, income505 (each with its routine's address). As in 3.0.1 the interest and the losing colonies are paid
// before any bar; the reserve is Savings, a new colony costs $7,500 a turn until its people are enough, and Dip Into Savings makes part of the reserve money to spend, from the turn after this one (income505).
// F.evac and F.dip: [the menu item, its menu] where the look has them in a menu. rs.payNow plays the next turn's money on a copy, rs.growNow the people and the income after it.
// A fleet with empty Colony Ships (the patch's emptyColony; Jake, 30 Dec 2026): a stop at a colony of your own fills them, after the money is paid (colonizeExplore505); if the colony is given up for lack of money first, nobody is left to
// board, but one evacuated by hand boards its people (decolonize505), and lands them there again the same turn unless the fleet has orders to go; nobody left and nobody aboard is out of the game (gameEnd505). Whether the colony lives is played on a copy.
function whyEmpty(G, p, m, F, rs) {
  const s = m.star != null ? G.stars[m.star] : null, HO = root.HO; if (!s) return null;
  const crew = (f) => HO.fleetHas(G, f, 'colony') && f.owner === p.id, f = G.fleets.find(x => crew(x) && x.star === s.id && x.to == null && !(x.colonists > 0));
  const need = ['Without colonists, a Colony Ship can’t settle a planet.'], fills = ['Colony Ships fill up by themselves, 10 colonists a ship, when they start a turn at a colony of yours.'];
  if (!f) return { say: [need, ['There is no empty Colony Ship there any more.']], can: [], over: true };
  if (s.owner !== p.id) return { say: [need, fills], can: HO.colonies(G, p.id).length ? [['Send the fleet to one of your colonies.']] : [] };
  // (just arrived, it may not have the fuel to go anywhere: a colony fuels it with its next turn)
  const goes = G.stars.some(z => z.id !== s.id && !(z.nova > 209) && HO.canReach(G, f, z.id));
  if (s.abandon301) return { say: [need, ['%s is being evacuated: its people will come aboard, up to 10 a ship.', s.name], ...(f.dest == null && goes ? [['With no orders, the fleet will land them there again.']] : [])], can: f.dest == null && goes ? [['Then send the fleet to another planet, before you end the turn.']] : [], over: !(f.dest == null && goes) };
  const H = JSON.parse(JSON.stringify(G)), q = H.players[p.id]; q.inbox = []; rs.payNow(H, q);
  const leave = F.evac ? ['Evacuate it: %1$s in the %2$s menu.', F.tr(F.evac[0]), F.tr(F.evac[1])] : ['Evacuate it.'], go = ['Then send the fleet to another planet, before you end the turn.'], board = ['If you evacuate %s and send the fleet on in the same turn, its people come aboard first, up to 10 a ship.', s.name];
  const again = ['The fleet hasn’t the fuel to leave. If you evacuate %s, its people come aboard and land there again, so the colony lasts another turn.', s.name];
  if (H.stars[s.id].owner === p.id) return { say: [need, fills, ...(goes ? [board] : [])], can: [['Leave it at %s for a turn.', s.name]] };
  const last = HO.colonies(H, p.id).length === 0 && !G.fleets.some(x => crew(x) && x.colonists > 0);
  return { say: [need, ['There isn’t enough money to support %s, so next turn nobody will be left there to come aboard.', s.name], ...(last ? [['With no colony and no colonists aboard a ship, you are out of the game.']] : []), goes ? board : again], can: goes ? [leave, go] : [leave] };
}
function why50(G, p, m, F) {
  const t = String(m.text || '').replace(/\r/g, ''), /* (one of the apps' star names ends in a return: "Seti Alpha") */ is = (re) => re.test(t), rs = root.HO.rules(G);
  const K = is(/^Your colony at .* is not receiving sufficient funds to support itself\.$/) ? 'starve' : is(/^Warning! +Savings is being used to support .*\.$/) ? 'used' : is(/^Uh-oh! +Having to borrow more to pay all your interest!/) ? 'borrow'
    : is(/^You don['’]t have enough money! +You['’]re neglecting your planets!/) ? 'warming' : is(/^Due to a lack of funds, one of your fleets can['’]t be maintained\./) ? 'fleet' : is(/^Warning: you are terraforming .*, a planet that will never become profitable\.$/) ? 'terra'
    : is(/^Warning! +After supporting your planets and paying your interest, you have no money to spend!$/) ? 'none' : is(/ has run out of metal\. +You should probably evacuate it\.$/) ? 'metal' : is(/^You are not spending any money on technology research\.$/) ? 'tech' : null;
  if (is(/^There are no colonists aboard your fleet at /)) return whyEmpty(G, p, m, F, rs);
  if (!K) return null;
  const s = m.star != null ? G.stars[m.star] : null, here = K === 'starve' || K === 'used' || K === 'terra' || K === 'metal'; if (here && (!s || s.owner !== p.id)) return null;
  const at = (x) => [F.tr(x[0]), F.tr(x[1])], mark = here && s.abandon301, over = ['As things stand now, this warning won’t come back.'], leave = F.evac ? ['Evacuate it: %1$s in the %2$s menu.', ...at(F.evac)] : ['Evacuate it.'],
    leaveAny = F.evac ? ['Evacuate colonies that lose money: %1$s in the %2$s menu.', ...at(F.evac)] : ['Evacuate colonies that lose money.'], ships = ['Buy no more ships until you have the money.'], save = ['Give Savings a bigger share when there is money left over.'];
  if (K === 'metal') return { say: [grav30(s, p, F), ['Its metal was all it was good for.']], can: mark ? [] : [leave] };
  const copy = () => { const H = JSON.parse(JSON.stringify(G)), q = H.players[p.id]; q.inbox = []; return [H, q]; }, [H, q] = copy(); rs.payNow(H, q);
  const comes = q.inbox.some(x => String(x.text) === String(m.text) && (m.star == null || x.star === m.star)), I = p.oInterest || 0, money = (p.tm || 0) + Math.max(0, I), /* (interest earned is this turn's money too: interest505) */ most = Math.max(0, -rs.borrowLimit(G, p));
  const cols = root.HO.colonies(G, p.id).filter(c => !c.abandon301 && (c.oInc || 0) < 0), need = cols.reduce((a, c) => a - c.oInc, 0);
  const first = ['Losing colonies and interest are paid before any of your bars get money.'], owe = I < 0 ? [['You owe %1$s, and a turn’s interest on that is %2$s.', F.money(-p.savings), F.money(-I)]] : [], debt = p.savings < 0 ? [save] : [];
  const now = [...owe, ...(need > 0 ? [[cols.length > 1 ? 'You have %1$s this turn. Your losing colonies need %2$s.' : 'You have %1$s this turn. Your losing colony needs %2$s.', F.money(money), F.money(need)]] : [['You have %s this turn.', F.money(money)]])];
  // waiting: the money and the people played on with nothing changed, until a turn's money covers every colony (its dice are not the game's own, so "about"); not said if people would leave on the way
  const wait = () => {
    const [W, w] = copy(); if (W.die5 != null) W.die5 = (W.die5 + 1777) % 5000; W.rs = (W.rs ^ 0x5f3759df) >>> 0;
    for (let n = 1; n <= 40; n++) { w.inbox = []; rs.payNow(W, w); if (w.inbox.some(x => /not receiving sufficient|You have evacuated|neglecting your/.test(x.text))) return []; if (!w.inbox.some(x => /Savings is being used/.test(x.text)) && w.tm > 0) return n > 2 ? [['Or wait: colonies cost less as they grow. In about %s turns your money should cover them.', String(n - 1)]] : [['Or wait: colonies cost less as they grow. Your money should cover them soon.']]; rs.growNow(W, w); }
    return [];
  };
  const dip = q.savings > 100 && !(p.dip > 0) && root.HO.feature(G, 'dip') ? [F.dip ? ['Choose %1$s in the %2$s menu. From next turn on, part of your savings is then money to spend.', ...at(F.dip)] : ['Dip into your savings. From next turn on, part of them is then money to spend.']] : [];
  if (K === 'terra') {
    const say = [grav30(s, p, F)], X = rs.bars(s)[1]; if (!comes) return { say: [...say, over], can: [], over: true, tip: 'gravity' };
    return { say, can: [X >= 0 ? ['Move its slider from %1$s to %2$s.', F.tr('Terraform'), F.tr('Mine')] : ['Drag its bar down to nothing.'], leave], any: true, tip: 'gravity' };
  }
  if (K === 'starve' || K === 'used') {
    const say = [(s.oInc || 0) < 0 ? ['%1$s loses money, so it needs %2$s a turn to survive.', s.name, F.money(-s.oInc)] : ['%s makes money, so it needs nothing from you to survive.', s.name], first];
    if (!comes) { const gone = !mark && !(H.stars[s.id].owner === p.id), other = q.inbox.some(x => x.star === s.id && /not receiving sufficient|Savings is being used/.test(x.text)); return { say: [...say, ...(gone ? [...now, ['Next turn nobody will be left there.']] : other ? [...now, ['Next turn there will be another warning about it.']] : [over])], can: gone || other ? [ships, leaveAny] : [], over: true }; }
    if (K === 'used') return { say: [...say, ...now, ['Savings pays the rest, and your bars get nothing.']], can: [leave, ships, ...dip, ...wait()] };
    return { say: [...say, ...now, ['Savings pays the rest, but you can’t owe more than five times your income, %s.', F.money(most)], ['That isn’t enough, so people are leaving. When none are left, the colony is abandoned.']], can: [leave, ships] };
  }
  if (K === 'borrow') return { say: [['The interest on your debt was more than your income, so you had to borrow the rest too.'], ...(comes ? [...owe, ['You have %s this turn.', F.money(money)]] : [over])], can: comes ? [ships, save] : [], over: !comes };
  if (K === 'warming' || K === 'fleet') { // (with the patch only: interest505)
    const say = [['The interest on your debt was more than your income and all you could still borrow.'], K === 'warming' ? ['When that happens, the temperature of every planet of yours moves away from what your people like.'] : ['When that happens, one of your fleets is picked at random. If it is at a planet, it is scrapped.']], again = q.inbox.some(x => /neglecting your planets/.test(x.text));
    return { say: [...say, ...(again ? [...owe, ['You have %1$s this turn, and you can’t owe more than five times your income, %2$s.', F.money(money), F.money(most)]] : [over])], can: again ? [ships, save, leaveAny] : [], over: !again };
  }
  if (K === 'none') {
    const short = money + Math.min(0, I) - need < 0; return { say: [first, ...now, ...(short ? [['That is more than you have, so your bars get nothing.']] : [over])], can: short ? [...(need > 0 ? [leaveAny] : []), ships, ...debt, ...dip, ...wait()] : [], over: !short };
  }
  // (as in 3.0.1: a bar at nothing says it all by itself)
  if (!(rs.keyPm(p, 'tech') > 0)) return null;
  const none = !rs.share505(q.tm || 0, rs.keyPm(p, 'tech'));
  return { say: [first, ...(!none ? [over] : [...now, ['Nothing is left for your bars, whatever they show.']])], can: none ? [...(need > 0 ? [leaveAny] : []), ships, ...dip] : [], over: !none };
}
// The AI-made rules, Claude's and Gemini's (27 Dec 2026, Crossover 46): js/rules-claude.js economy, neglect; js/rules-gemini.js economy. Whether a warning comes back is asked of the rules' own economy, played on a copy.
// Claude's: every colony costs its upkeep, whatever it earns, and interest is counted in; what is missing comes out of the savings, and with none left all your colonies suffer. Gemini's: past five times your income the bank steps in.
function whyAI(G, p, m, F) {
  const t = String(m.text || ''), rs = root.HO.rules(G), is = (re) => re.test(t), over = ['As things stand now, this warning won’t come back.'], ships = ['Buy no more ships until you have the money.'],
    leaveAny = ['Evacuate colonies that lose money.'], save = ['Give Savings a bigger share when there is money left over.'];
  const next = (f) => { const H = JSON.parse(JSON.stringify(G)), q = H.players[p.id]; q.inbox = []; if (f) f(q, H); rs.economy(H, q); return [q.inbox.map(x => String(x.text)), q, H]; };
  const s = m.star != null ? G.stars[m.star] : null;
  const SHORT = /^After supporting your colonies you were .* short this turn\. It came out of savings\.$/, UNPAID = /^Your income doesn’t cover your colonies and your interest/, DEEP = /^You’re past your credit limit and your colonies are going unpaid\./;
  if (rs.id === 'gemini') {
    if (!is(/^BANKRUPTCY! /)) return null;
    const again = (f) => next(f)[0].some(x => /^BANKRUPTCY! /.test(x)), say = [['You owed more than five times what your colonies earn, so the bank stepped in: at least half your ships of every type, most of your metal, the research under way and three in ten of your people are gone.']];
    const lose = (c) => rs.planetIncome(G, p, c) < 0;
    if (!again()) return { say: [...say, over], can: [], over: true };
    // (its debt is set to four fifths of the limit, but the limit falls with the people: so it is over the limit again every turn, all to Savings or not, until the player is knocked out, unless Claude's patch is on, 'bankruptOnce'; node tools/why-check-ai.js gemini)
    return { say: [...say, ...(p.savings < 0 ? [['You owe %1$s, and a turn’s interest on that is %2$s.', F.money(-p.savings), F.money(-rs.projected(G, p).interest)]] : []), [root.HO.fixed(G, 'bankruptOnce') ? 'As things stand now, it will happen again next turn.' : 'Your people leave faster than the debt shrinks, so as things stand now, it will happen again next turn.']], can: [...(again((q, H) => { q.savings = 0; root.HO.colonies(H, p.id).filter(lose).forEach(c => root.HO.evacuate(H, p.id, c.id)); }) ? [] : [['Ask another player for money. Saving alone won’t end it.']]), ...(root.HO.colonies(G, p.id).some(lose) ? [leaveAny] : [])] };
  }
  const terra = is(/^You’re terraforming .*, which at .*G will never turn a profit, however nice the weather\./), spent = is(/ has no metal left, and it’ll never make a profit, either\. You could Evacuate it\.$/);
  if (terra || spent) {
    if (!s || s.owner !== p.id) return null;
    const z = Object.assign({}, s, { t: p.homeT, cel: null }); z.pop = rs.maxPop(G, p, z); if (rs.planetIncome(G, p, z) > 0) return null; // (Radical discoveries can make even such a planet pay: then the report is wrong, and nothing is said)
    if (spent) return { say: [grav30(s, p, F), ['Its metal was all it was good for.']], can: [['Evacuate it.']] };
    return { say: [grav30(s, p, F)], can: [...(s.metal > 0.5 && s.terra > 0 ? [['Move its slider from %1$s to %2$s.', F.tr('Terraform'), F.tr('Mine')]] : []), ['Evacuate it.']], any: s.metal > 0.5 && s.terra > 0 };
  }
  const walk = is(/^Your unpaid crews have walked off with a fleet of /), debt = is(/^Your debt has passed six million\./); if (!(SHORT.test(t) || UNPAID.test(t) || DEEP.test(t) || walk || debt)) return null;
  const [got, q] = next(), now = got.some(x => DEEP.test(x)) ? 'deep' : got.some(x => UNPAID.test(x)) ? 'unpaid' : got.some(x => SHORT.test(x)) ? 'short' : null, pr = rs.projected(G, p);
  const owe = p.savings < 0 ? [['You owe %1$s, and a turn’s interest on that is %2$s.', F.money(-p.savings), F.money(-pr.interest)]] : pr.interest >= 1 ? [['Interest on your savings adds %s.', F.money(pr.interest)]] : [];
  if (debt) return p.savings < 0 ? { say: owe, can: [ships, save] } : { say: [over], can: [], over: true };
  const say = [['Together your colonies earn %1$s a turn, and supporting them costs %2$s.', F.money(pr.gross), F.money(pr.upkeep)], ...owe], short = F.money(-pr.net);
  if (!now) return { say: [...say, over], can: [], over: true };
  if (now === 'short') say.push(['That leaves you %s short. It comes out of your savings, and your bars get nothing.', short]);
  else { say.push(['That leaves you %s short, and you have no savings to pay it with.', short], ['When that happens, people leave all your colonies, and their temperatures move away from what your people like.']); if (now === 'deep') say.push(['You owe more than five times what your colonies earn. Then even more people leave, and a fleet can walk off.']); }
  const can = [ships]; if (root.HO.colonies(G, p.id).some(c => rs.planetIncome(G, p, c) < 0)) can.push(leaveAny); if (p.savings < 0) can.push(save);
  if (now === 'short') { // waiting: its economy played on, nothing else changed
    const W = JSON.parse(JSON.stringify(G)), w = W.players[p.id]; let n = 0; for (; n < 40; n++) { w.inbox = []; if (rs.projected(W, w).net > 0) break; rs.economy(W, w); if (w.savings < 0) { n = 99; break; } }
    if (n < 40) can.push(n > 2 ? ['Or wait: colonies cost less as they grow. In about %s turns your money should cover them.', String(n)] : ['Or wait: colonies cost less as they grow. Your money should cover them soon.']);
  }
  return { say, can };
}
// 2.0 plays the same routines (js/rules-dos.js shipyard, terraMine20, economy20 are its own, which 1.2 takes; every turn of the kept saves of Mac 2.0.1, DOS and Windows 2.0 is exact), so the same words hold for the Mac 2.0.1's
// rules and for DOS's and Windows' ('dos'); node tools/why-check.js mac20 and dos (26 Dec 2026)
// (Mac 1.0, 10: its rules are 1.2's with the manual's differences, none in the warnings, js/rules-10.js; the Amiga 2.0 and 2.1: DOS 2.0's, every warning's routine
// read against Windows 2.0 line by line, TerraformMineStars and EndTurn among them, docs/coverage-amiga20.md; its Fix Spending's every slot at once is fixes()'s
// loop. 26 Dec 2026, Crossover 46)
const WHY = { 10: why12, 12: why12, mac20: why12, dos: why12, amiga: why12, amiga21: why12, 301: why30, mac405: why30, 405: why30, original: why50, palm: why50, ios: why50, android: why50, claude: whyAI, gemini: whyAI },
  ASK = { 10: ask12, 12: ask12, mac20: ask12, dos: ask12, amiga: ask12, amiga21: ask12 };
root.HOWHYASK = (G, p, stars, F) => { const f = G && ASK[root.HO.rules(G).id]; return f && stars && stars.length ? f(G, p, stars, F) : null; };
root.HOWHY = (G, p, m, F) => { const f = G && WHY[root.HO.rules(G).id]; return f ? f(G, p, m, F) : null; };
})(typeof window !== 'undefined' ? window : globalThis);
