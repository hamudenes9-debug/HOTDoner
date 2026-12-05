#!/usr/bin/env node
/**
 * HOT DÖNER — içerik doğrulayıcı (bağımlılıksız).
 * Kullanım: node tools/datavalidate.mjs
 * CI'da her PR'da çalışır. Başarısızsa exit code 1.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'design', 'data');

const errors = [];
const warnings = [];
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const readJson = (p) => {
  if (!existsSync(p)) { fail(`eksik dosya: ${p}`); return null; }
  try { return JSON.parse(readFileSync(p, 'utf8')); }
  catch (e) { fail(`JSON ayrıştırma hatası ${p}: ${e.message}`); return null; }
};

const CHANNELS = ['shadow', 'reflection', 'sound', 'touch', 'camera', 'sensor', 'rhythm'];
const CLASSES = ['basic', 'core', 'advanced', 'composite'];
const LOCALIZED = ['tr', 'en'];

export function validateAnomalies(doc) {
  const out = { errors: [], warnings: [] };
  const ids = new Set();
  for (const a of doc.anomalies ?? []) {
    const tag = `anomali ${a.id ?? '<id yok>'}`;
    if (!/^A-\d{2}$/.test(a.id ?? '')) out.errors.push(`${tag}: id biçimi A-XX olmalı`);
    if (ids.has(a.id)) out.errors.push(`${tag}: yinelenen id`);
    ids.add(a.id);

    for (const k of LOCALIZED) if (!a.name?.[k]) out.errors.push(`${tag}: name.${k} eksik`);
    if (!CLASSES.includes(a.class)) out.errors.push(`${tag}: geçersiz class`);
    if (!Array.isArray(a.shells) || a.shells.length === 0) out.errors.push(`${tag}: shells boş`);

    if (!Array.isArray(a.clues) || a.clues.length < 2) {
      out.errors.push(`${tag}: en az 2 ipucu gerekli (ADALET-1)`);
    } else {
      const channels = new Set();
      for (const c of a.clues) {
        if (!CHANNELS.includes(c.channel)) out.errors.push(`${tag}: geçersiz kanal ${c.channel}`);
        if (![1, 2, 3].includes(c.weight)) out.errors.push(`${tag}: ağırlık 1|2|3 olmalı`);
        channels.add(c.channel);
        if (!c.description?.tr || !c.description?.en) out.errors.push(`${tag}: ipucu açıklaması iki dilli olmalı`);
      }
      const strong = new Set(a.clues.filter(c => c.weight >= 2).map(c => c.channel));
      if (strong.size < 2) out.errors.push(`${tag}: en az 2 kanal >= W2 olmalı (ADALET-1)`);
      if (!a.clues.some(c => c.weight === 3 && c.readableInLight)) {
        out.errors.push(`${tag}: ışıkta okunabilir W3 kanıt yok (ADALET-2)`);
      }
    }

    const window_ = a.answerWindowMs ?? 0;
    const delay = a.attackDelayMs ?? 0;
    if (window_ < 4000) out.errors.push(`${tag}: cevap penceresi < 4 sn (ADALET-3)`);
    if (delay > 0 && window_ > 0 && delay > window_) {
      out.warnings.push(`${tag}: saldırı gecikmesi cevap penceresinden uzun — oyuncu boşuna bekleyebilir`);
    }
    if ((a.unlockShift ?? 0) < 1) out.errors.push(`${tag}: unlockShift >= 1 olmalı`);

    const weights = Object.values(a.spawnWeight ?? {});
    if (weights.length && weights.every(w => w === 0)) out.warnings.push(`${tag}: tüm spawn ağırlıkları 0`);

    if (!a.notebook?.page || !a.notebook?.quote?.tr) out.errors.push(`${tag}: Gece Defteri kaydı eksik`);
    if (!a.counter?.id) out.errors.push(`${tag}: sayaç (counter) tanımsız — anomalinin çözümü yok`);
  }
  if (!doc.anomalies?.length) out.errors.push('anomalies dizisi boş');
  return out;
}

export function validateShifts(doc, anomalyIds, unlockByld = new Map()) {
  const out = { errors: [], warnings: [] };
  for (const s of doc.shifts ?? []) {
    const tag = `gece ${s.shift}`;
    if (!(s.durationSec >= 480)) out.errors.push(`${tag}: durationSec >= 480 olmalı`);
    const phases = (s.phases ?? []).map(p => p.startSec);
    if (phases.some((v, i) => i > 0 && v <= phases[i - 1])) out.errors.push(`${tag}: fazlar artan sırada değil`);
    if (!s.phases?.some(p => p.id === 'threshold')) out.errors.push(`${tag}: 03:00 eşiği (threshold) yok`);
    for (const w of s.waves ?? []) {
      if (w.atSec > s.durationSec) out.errors.push(`${tag}: dalga ${w.atSec}s gece süresini aşıyor`);
      for (const p of w.pool ?? []) {
        if (!anomalyIds.has(p)) { out.errors.push(`${tag}: dalga havuzunda tanımsız anomali ${p}`); continue; }
        const unlock = unlockByld.get(p) ?? 1;
        if (unlock > s.shift) out.errors.push(`${tag}: ${p} henüz açılmamış (unlockShift=${unlock})`);
      }
      if ((w.entryPoints ?? []).includes('radio') && !(w.pool ?? []).includes('A-05')) {
        out.warnings.push(`${tag}: telsiz girişi var ama A-05 havuzda değil`);
      }
    }
    const waves = (s.waves ?? []).map(w => w.atSec).sort((a, b) => a - b);
    for (let i = 1; i < waves.length; i++) {
      const gap = waves[i] - waves[i - 1];
      if (gap < (s.tension?.minGapBetweenEventsSec ?? 0)) {
        out.warnings.push(`${tag}: ${waves[i]}s ve ${waves[i - 1]}s arası ${gap}s < minGap`);
      }
    }
    if ((s.tension?.jumpscareAllowance ?? 0) > 2) out.warnings.push(`${tag}: jumpscare bütçesi > 2 (tasarım kuralı)`);
    if (!(s.tension?.clueVisibility > 0 && s.tension?.clueVisibility <= 1)) {
      out.errors.push(`${tag}: clueVisibility 0..1 aralığında olmalı`);
    }
  }
  if (!doc.shifts?.length) out.errors.push('shifts dizisi boş');
  return out;
}

export function validateUpgrades(doc) {
  const out = { errors: [], warnings: [] };
  const ids = new Set((doc.upgrades ?? []).map(u => u.id));
  for (const u of doc.upgrades ?? []) {
    const tag = `yükseltme ${u.id}`;
    if (!(u.cost >= 0)) out.errors.push(`${tag}: cost geçersiz`);
    for (const r of u.requires ?? []) if (!ids.has(r)) out.errors.push(`${tag}: bilinmeyen önkoşul ${r}`);
    if (!u.effect || Object.keys(u.effect).length === 0) out.errors.push(`${tag}: effect yok`);
    if (!u.tradeoff || Object.keys(u.tradeoff).length === 0) {
      out.warnings.push(`${tag}: tradeoff yok — her yükseltme bir şeyi kötüleştirmeli (GDD §7.2)`);
    }
    if (u.requires?.includes(u.id)) out.errors.push(`${tag}: kendine bağımlı`);
  }
  return out;
}

function main() {
  const anomalies = readJson(join(DATA, 'anomalies.sample.json'));
  const shifts = readJson(join(DATA, 'shift.sample.json'));
  const upgrades = readJson(join(DATA, 'upgrades.sample.json'));

  const ids = new Set((anomalies?.anomalies ?? []).map(a => a.id));
  const unlocks = new Map((anomalies?.anomalies ?? []).map(a => [a.id, a.unlockShift ?? 1]));

  for (const r of [
    anomalies && validateAnomalies(anomalies),
    shifts && validateShifts(shifts, ids, unlocks),
    upgrades && validateUpgrades(upgrades),
  ].filter(Boolean)) {
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }

  // sürüm uyumu
  const versions = [anomalies?.contentVersion, shifts?.contentVersion, upgrades?.contentVersion].filter(Boolean);
  if (new Set(versions).size > 1) fail(`contentVersion dosyalar arasında farklı: ${versions.join(', ')}`);

  for (const w of warnings) console.warn(`UYARI  ${w}`);
  for (const e of errors) console.error(`HATA   ${e}`);
  console.log(`\n${errors.length} hata, ${warnings.length} uyarı, contentVersion=${versions[0] ?? '?'}`);
  process.exit(errors.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
