'use strict';

// The API owns the rules. Saved checks keep their original requirements and bonuses.
const NormModel = (() => {
  const keys = ['reports', 'minutes', 'events', 'reactions'];
  const kinds = {completed:'good', partial:'partial', failed:'fail', overcompleted:'extra'};
  const whole = value => Math.round(Number(value) || 0);
  const esc = v => String(v ?? '').replace(/[&<>'"]/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;'}[c]));

  function row(admin, i, data) {
    const {norm, check:saved} = admin;
    const reduced = Boolean(norm.dynamic_discount?.applied);
    const partial = data.partial_norm || {};
    const limits = keys.slice(0,2).map(key => {
      const field = key + '_deficit';
      const normal = partial[field] ?? 30;
      const half = partial['reduced_' + field] ?? normal * (partial.reduced_factor ?? .5);
      return whole(norm['partial_' + field] ?? (reduced ? half : normal));
    });
    return {
      admin, i, id:admin.telegram_id, name:esc(admin.nickname),
      role:esc(saved?.category_title || norm.title), reduced, limits, saved,
      locked:admin.locked ? esc(admin.absence_type || 'Освобождение') : '',
      norm:keys.map(key => whole(saved?.['required_' + key] ?? norm[key])),
      v:keys.map(key => saved ? String(whole(saved['actual_' + key])) : ''),
      warn:saved?.discipline_decision === 'yes' ? true : saved?.discipline_decision === 'no' ? false : null,
      discount:whole(norm.green_zone?.discount_percent ?? 50),
      multiplier:whole(norm.green_zone?.multiplier_percent ?? 100),
      threshold:whole(saved?.over_norm_threshold ?? norm.green_zone?.threshold ?? data.over_norm?.threshold_reports ?? 200),
      bonus:whole(saved?.over_norm_bonus_reports ?? (saved ? null : norm.green_zone?.bonus) ?? data.over_norm?.bonus_reports ?? 200),
      start:whole(saved?.extra_event_start ?? data.event_bonus?.starts_after ?? 2),
      perEvent:whole(saved?.extra_event_bonus_reports ?? data.event_bonus?.reports_per_event ?? 50)
    };
  }

  function state(a) {
    const done = a.v.every(v => v !== '' && Number.isFinite(+v) && +v >= 0 && +v <= 100000);
    const values = a.v.map(whole);
    const r = values[0];
    const mp = Math.max(0, values[2] - a.start) * a.perEvent;
    const complete = values.every((v,i) => v >= a.norm[i]);
    const partial = values.every((v,i) => v + (a.limits[i] ?? 0) >= a.norm[i]);
    const preview = complete ? (r >= a.threshold ? 'extra' : 'good') : partial ? 'partial' : 'fail';
    const k = a.saved ? kinds[a.saved.result] : done ? preview : a.v.some(Boolean) ? 'draft' : 'wait';
    const ratios = a.norm.map((n,i) => n > 0 ? values[i]/n : 1);
    const pct = whole(a.saved?.score_percent ?? Math.min(1, ...ratios)*100);
    const send = done && !a.saved && !a.locked && (k !== 'fail' || typeof a.warn === 'boolean');
    return {k, pct, done, send, r, mp, over:k === 'extra' ? a.bonus : 0};
  }

  function submission(a, day) {
    if (!state(a).send) throw new Error('Проверьте показатели и решение о предупреждении.');
    a.operationId ||= globalThis.crypto?.randomUUID?.() ||
      'norm_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    return {
      action:'submit_daily', operation_id:a.operationId, check_date:day, telegram_id:a.id,
      ...Object.fromEntries(keys.map((key,i) => [key,whole(a.v[i])])),
      issue_warning:a.warn
    };
  }
  return {row, state, submission, esc, whole, keys};
})();
if (typeof module !== 'undefined') module.exports = NormModel;
