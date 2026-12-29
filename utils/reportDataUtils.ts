import { DashboardData, PlayerData, MatchDetails, CharacterData } from '../types';
import { findTeamLogo } from './teamUtils';
import { findDimImg } from './skillImages';
import { isSameTeam } from './characterUtils';

export interface LoadoutSnapshot {
  hab1: string;
  hab1Img?: string;
  hab2: string;
  hab2Img?: string;
  hab3: string;
  hab3Img?: string;
  hab4: string;
  hab4Img?: string;
  pet: string;
  petImg?: string;
  item: string;
  itemImg?: string;
}

export interface IndicatorDef {
  key: string;
  label: string;
  shortLabel: string;
  unit: string;
  color: string;
  decimals?: number;
  isPercent?: boolean;
  isInverted?: boolean;
  isAverageMetric?: boolean;
}

export interface IndicatorPoint {
  matchLabel: string;
  shortLabel: string;
  idx: number;
  map: string;
  rd: string;
  q: string;
  value: number;
}

export interface PlayerMatchReportRow {
  idx: number;
  key: string;
  matchLabel: string;
  shortLabel: string;
  rd: string;
  rdNum: number;
  q: string;
  qNum: number;
  confronto: string;
  map: string;
  team: string;
  kills: number;
  damage: number;
  hs: number;
  hsPct: number;
  knocks: number;
  assists: number;
  gelos: number;
  gelosDestruidos: number;
  reviveu: number;
  aliadosRevividos: number;
  mvp: number;
  teamPos?: number;
  teamPts?: number;
  teamBooyah?: boolean;
  loadout: LoadoutSnapshot | null;
}

export interface PlayerCharStatRow {
  name: string;
  img?: string;
  uses: number;
  matches: number;
  usagePct: number;
  kills: number;
  avgKills: number;
  damage: number;
  avgDamage: number;
  hs: number;
  hsPct: number;
  knocks: number;
  assists: number;
  gelos: number;
  gelosDestruidos: number;
  reviveu: number;
  aliadosRevividos: number;
  mvp: number;
  comboParts?: LoadoutSnapshot;
}

export interface PlayerMapReportBlock {
  map: string;
  matchesCount: number;
  kills: number;
  avgKills: number;
  damage: number;
  avgDamage: number;
  hs: number;
  hsPct: number;
  knocks: number;
  avgKnocks: number;
  assists: number;
  avgAssists: number;
  gelos: number;
  avgGelos: number;
  gelosDestruidos: number;
  reviveu: number;
  aliadosRevividos: number;
  mvp: number;
  teamBooyahs: number;
  actives: PlayerCharStatRow[];
  passives: PlayerCharStatRow[];
  pets: PlayerCharStatRow[];
  items: PlayerCharStatRow[];
  matches: PlayerMatchReportRow[];
}

export interface PlayerReportData {
  kind: 'player';
  name: string;
  team: string;
  img?: string;
  teamImg?: string;
  funcao: string;
  rank: number;
  totalPlayers: number;
  summary: {
    matches: number;
    kills: number;
    avgKills: number;
    maxKills: number;
    damage: number;
    avgDamage: number;
    maxDamage: number;
    hs: number;
    hsPct: number;
    knocks: number;
    avgKnocks: number;
    assists: number;
    avgAssists: number;
    gelos: number;
    avgGelos: number;
    gelosDestruidos: number;
    avgGelosDestruidos: number;
    reviveu: number;
    aliadosRevividos: number;
    mvp: number;
    zeroKillMatches: number;
    zeroKillPct: number;
    teamKillShare: number;
    teamTotalKills: number;
  };
  characters: {
    totalLoadoutMatches: number;
    actives: PlayerCharStatRow[];
    passives: PlayerCharStatRow[];
    pets: PlayerCharStatRow[];
    items: PlayerCharStatRow[];
    combos: PlayerCharStatRow[];
  };
  maps: PlayerMapReportBlock[];
  matches: PlayerMatchReportRow[];
  indicators: IndicatorDef[];
  availableRounds: string[];
  availableMaps: string[];
}

export interface TeamMatchPlayerLine {
  name: string;
  img?: string;
  kills: number;
  damage: number;
  hs: number;
  knocks: number;
  assists: number;
  gelos: number;
  loadout: LoadoutSnapshot | null;
}

export interface TeamMatchReportRow {
  idx: number;
  key: string;
  matchLabel: string;
  shortLabel: string;
  rd: string;
  rdNum: number;
  q: string;
  qNum: number;
  confronto: string;
  map: string;
  pos: number;
  pts: number;
  ptsc: number;
  abts: number;
  booyah: number;
  ondeFechou: string;
  damage: number;
  hs: number;
  hsPct: number;
  knocks: number;
  assists: number;
  gelos: number;
  gelosDestruidos: number;
  reviveu: number;
  aliadosRevividos: number;
  mvp: number;
  players: TeamMatchPlayerLine[];
}

export interface TeamCharStatRow {
  name: string;
  img?: string;
  uses: number;
  matches: number;
  usagePct: number;
  pts: number;
  avgPts: number;
  ptsc: number;
  avgPtsc: number;
  abts: number;
  avgAbts: number;
  booyahs: number;
  avgPos: number;
  playerKills: number;
  playerDamage: number;
  topUsers: Array<{ name: string; count: number }>;
}

export interface TeamRosterRow {
  name: string;
  img?: string;
  funcao: string;
  matches: number;
  kills: number;
  avgKills: number;
  killShare: number;
  damage: number;
  avgDamage: number;
  hs: number;
  hsPct: number;
  knocks: number;
  assists: number;
  gelos: number;
  gelosDestruidos: number;
  reviveu: number;
  aliadosRevividos: number;
  mvp: number;
  topActive?: { name: string; img?: string; pct: number };
}

export interface TeamMapReportBlock {
  map: string;
  matchesCount: number;
  pts: number;
  avgPts: number;
  ptsc: number;
  avgPtsc: number;
  abts: number;
  avgAbts: number;
  booyahs: number;
  booyahPct: number;
  avgPos: number;
  bestPos: number;
  damage: number;
  avgDamage: number;
  hs: number;
  hsPct: number;
  knocks: number;
  assists: number;
  gelos: number;
  gelosDestruidos: number;
  reviveu: number;
  aliadosRevividos: number;
  actives: TeamCharStatRow[];
  passives: TeamCharStatRow[];
  pets: TeamCharStatRow[];
  items: TeamCharStatRow[];
  matches: TeamMatchReportRow[];
}

export interface TeamReportData {
  kind: 'team';
  name: string;
  img?: string;
  grupo?: string;
  rank: number;
  totalTeams: number;
  summary: {
    matches: number;
    pts: number;
    avgPts: number;
    maxPts: number;
    ptsc: number;
    avgPtsc: number;
    abts: number;
    avgAbts: number;
    maxAbts: number;
    booyahs: number;
    booyahPct: number;
    top3: number;
    top3Pct: number;
    top5: number;
    top5Pct: number;
    avgPos: number;
    percentPos: number;
    percentAbts: number;
    zeroPtsMatches: number;
    zeroPtsPct: number;
    damage: number;
    avgDamage: number;
    hs: number;
    hsPct: number;
    knocks: number;
    assists: number;
    gelos: number;
    gelosDestruidos: number;
    reviveu: number;
    aliadosRevividos: number;
    mvp: number;
  };
  roster: TeamRosterRow[];
  characters: {
    totalLoadoutEntries: number;
    totalLoadoutMatches: number;
    actives: TeamCharStatRow[];
    passives: TeamCharStatRow[];
    pets: TeamCharStatRow[];
    items: TeamCharStatRow[];
  };
  maps: TeamMapReportBlock[];
  matches: TeamMatchReportRow[];
  indicators: IndicatorDef[];
  availableRounds: string[];
  availableMaps: string[];
}

export const normText = (val: unknown): string => {
  if (!val) return '';
  return String(val)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
};

export const cleanDigits = (val: unknown): string => {
  if (val === undefined || val === null) return '';
  return String(val).replace(/\D/g, '');
};

export const parseStatNum = (val: unknown): number => {
  if (val === undefined || val === null || val === '') return 0;
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  let str = String(val).trim();
  if (!str) return 0;
  if (/^-?\d{1,3}([.,]\d{3})+$/.test(str)) {
    str = str.replace(/[.,]/g, '');
  } else {
    str = str.replace(',', '.');
  }
  str = str.replace(/[^0-9.-]/g, '');
  const num = parseFloat(str);
  return Number.isFinite(num) ? num : 0;
};

const round1 = (n: number): number => Math.round(n * 10) / 10;
const round2 = (n: number): number => Math.round(n * 100) / 100;

export const formatIndicatorValue = (value: number, def: IndicatorDef): string => {
  if (!Number.isFinite(value)) return '0';
  if (def.isPercent) return `${round1(value).toFixed(1)}%`;
  if (def.decimals && def.decimals > 0) return value.toFixed(def.decimals);
  if (Math.abs(value) >= 1000) return Math.round(value).toLocaleString('pt-BR');
  return Number.isInteger(value) ? String(value) : round1(value).toFixed(1);
};

export const PLAYER_INDICATORS: IndicatorDef[] = [
  { key: 'kills', label: 'Abates por Partida', shortLabel: 'Abates', unit: 'abates', color: '#f97316' },
  { key: 'damage', label: 'Dano Causado por Partida', shortLabel: 'Dano', unit: 'dano', color: '#eab308' },
  { key: 'hs', label: 'Headshots (HS) por Partida', shortLabel: 'HS', unit: 'HS', color: '#ef4444' },
  { key: 'hsPct', label: 'Taxa de Headshot (%) por Partida', shortLabel: '% HS', unit: '%', color: '#fb7185', isPercent: true, decimals: 1, isAverageMetric: true },
  { key: 'knocks', label: 'Deitados (Knocks) por Partida', shortLabel: 'Deitados', unit: 'deitados', color: '#a855f7' },
  { key: 'assists', label: 'Assistências por Partida', shortLabel: 'Assistências', unit: 'assist.', color: '#38bdf8' },
  { key: 'gelos', label: 'Gelos Usados por Partida', shortLabel: 'Gelos Usados', unit: 'gelos', color: '#06b6d4' },
  { key: 'gelosDestruidos', label: 'Gelos Destruídos por Partida', shortLabel: 'Gelos Destr.', unit: 'gelos', color: '#14b8a6' },
  { key: 'reviveu', label: 'Reviveu por Partida', shortLabel: 'Reviveu', unit: 'rev.', color: '#22c55e' },
  { key: 'aliadosRevividos', label: 'Aliados Revividos por Partida', shortLabel: 'Aliados Rev.', unit: 'aliados', color: '#84cc16' },
  { key: 'mvp', label: 'MVPs por Partida', shortLabel: 'MVP', unit: 'MVP', color: '#f59e0b' },
];

export const TEAM_INDICATORS: IndicatorDef[] = [
  { key: 'pts', label: 'Pontos Totais (PTS) por Partida', shortLabel: 'PTS Total', unit: 'pts', color: '#eab308' },
  { key: 'ptsc', label: 'Pontos de Posição (PTSC) por Partida', shortLabel: 'PTSC', unit: 'ptsc', color: '#38bdf8' },
  { key: 'abts', label: 'Abates da Equipe (ABTS) por Partida', shortLabel: 'Abates', unit: 'abates', color: '#f97316' },
  { key: 'pos', label: 'Posição Final (POS) por Partida', shortLabel: 'Posição', unit: 'º', color: '#22c55e', isInverted: true, isAverageMetric: true },
  { key: 'damage', label: 'Dano Total do Elenco por Partida', shortLabel: 'Dano', unit: 'dano', color: '#fbbf24' },
  { key: 'hs', label: 'Headshots (HS) do Elenco por Partida', shortLabel: 'HS', unit: 'HS', color: '#ef4444' },
  { key: 'hsPct', label: 'Taxa de HS (%) do Elenco por Partida', shortLabel: '% HS', unit: '%', color: '#fb7185', isPercent: true, decimals: 1, isAverageMetric: true },
  { key: 'knocks', label: 'Deitados (Knocks) por Partida', shortLabel: 'Deitados', unit: 'deitados', color: '#a855f7' },
  { key: 'assists', label: 'Assistências do Elenco por Partida', shortLabel: 'Assistências', unit: 'assist.', color: '#60a5fa' },
  { key: 'gelos', label: 'Gelos Usados pelo Elenco', shortLabel: 'Gelos Usados', unit: 'gelos', color: '#06b6d4' },
  { key: 'gelosDestruidos', label: 'Gelos Destruídos pelo Elenco', shortLabel: 'Gelos Destr.', unit: 'gelos', color: '#14b8a6' },
  { key: 'reviveu', label: 'Reviveu (Elenco) por Partida', shortLabel: 'Reviveu', unit: 'rev.', color: '#10b981' },
  { key: 'aliadosRevividos', label: 'Aliados Revividos por Partida', shortLabel: 'Aliados Rev.', unit: 'aliados', color: '#84cc16' },
];

const buildLoadoutSnapshot = (c: CharacterData, data: DashboardData): LoadoutSnapshot => {
  const passiveDims = [...(data.hab2 || []), ...(data.hab3 || []), ...(data.hab4 || [])];
  return {
    hab1: (c.Hab1 || '').trim(),
    hab1Img: c.Hab1 ? findDimImg(data.hab1, c.Hab1) : undefined,
    hab2: (c.Hab2 || '').trim(),
    hab2Img: c.Hab2 ? findDimImg(passiveDims, c.Hab2) : undefined,
    hab3: (c.Hab3 || '').trim(),
    hab3Img: c.Hab3 ? findDimImg(passiveDims, c.Hab3) : undefined,
    hab4: (c.Hab4 || '').trim(),
    hab4Img: c.Hab4 ? findDimImg(passiveDims, c.Hab4) : undefined,
    pet: (c.Pet || '').trim(),
    petImg: c.Pet ? findDimImg(data.pets, c.Pet) : undefined,
    item: (c.Item || '').trim(),
    itemImg: c.Item ? findDimImg(data.items, c.Item) : undefined,
  };
};

const matchKeyOf = (rd: unknown, q: unknown, mapa?: unknown): string => {
  const rdD = cleanDigits(rd);
  const qD = cleanDigits(q);
  if (rdD || qD) return `${rdD || '0'}_${qD || '0'}`;
  return `m_${normText(mapa)}`;
};

const aggregatePlayerChars = (
  matches: PlayerMatchReportRow[],
  category: 'actives' | 'passives' | 'pets' | 'items' | 'combos'
): PlayerCharStatRow[] => {
  const totalWithLoadout = matches.filter(m => m.loadout && (m.loadout.hab1 || m.loadout.hab2 || m.loadout.pet || m.loadout.item)).length;
  const map = new Map<string, {
    name: string;
    img?: string;
    uses: number;
    matchKeys: Set<string>;
    kills: number;
    damage: number;
    hs: number;
    knocks: number;
    assists: number;
    gelos: number;
    gelosDestruidos: number;
    reviveu: number;
    aliadosRevividos: number;
    mvp: number;
    comboParts?: LoadoutSnapshot;
  }>();

  const addEntry = (name: string, img: string | undefined, m: PlayerMatchReportRow, comboParts?: LoadoutSnapshot) => {
    const clean = (name || '').trim();
    if (!clean) return;
    const k = normText(clean);
    const cur = map.get(k) || {
      name: clean,
      img,
      uses: 0,
      matchKeys: new Set<string>(),
      kills: 0,
      damage: 0,
      hs: 0,
      knocks: 0,
      assists: 0,
      gelos: 0,
      gelosDestruidos: 0,
      reviveu: 0,
      aliadosRevividos: 0,
      mvp: 0,
      comboParts,
    };
    if (!cur.img && img) cur.img = img;
    cur.uses += 1;
    if (!cur.matchKeys.has(m.key)) {
      cur.matchKeys.add(m.key);
      cur.kills += m.kills;
      cur.damage += m.damage;
      cur.hs += m.hs;
      cur.knocks += m.knocks;
      cur.assists += m.assists;
      cur.gelos += m.gelos;
      cur.gelosDestruidos += m.gelosDestruidos;
      cur.reviveu += m.reviveu;
      cur.aliadosRevividos += m.aliadosRevividos;
      cur.mvp += m.mvp;
    }
    map.set(k, cur);
  };

  matches.forEach(m => {
    const l = m.loadout;
    if (!l) return;
    if (category === 'actives') {
      if (l.hab1) addEntry(l.hab1, l.hab1Img, m);
    } else if (category === 'passives') {
      if (l.hab2) addEntry(l.hab2, l.hab2Img, m);
      if (l.hab3) addEntry(l.hab3, l.hab3Img, m);
      if (l.hab4) addEntry(l.hab4, l.hab4Img, m);
    } else if (category === 'pets') {
      if (l.pet) addEntry(l.pet, l.petImg, m);
    } else if (category === 'items') {
      if (l.item) addEntry(l.item, l.itemImg, m);
    } else if (category === 'combos') {
      const passivesSorted = [l.hab2, l.hab3, l.hab4].filter(Boolean).sort((a, b) => a.localeCompare(b));
      const parts = [l.hab1, ...passivesSorted].filter(Boolean);
      if (parts.length === 0) return;
      addEntry(parts.join(' + '), l.hab1Img, m, l);
    }
  });

  const denom = totalWithLoadout || 1;
  return Array.from(map.values())
    .map(c => {
      const matchCount = c.matchKeys.size || 1;
      return {
        name: c.name,
        img: c.img,
        uses: c.uses,
        matches: c.matchKeys.size,
        usagePct: round1((c.matchKeys.size / denom) * 100),
        kills: c.kills,
        avgKills: round2(c.kills / matchCount),
        damage: Math.round(c.damage),
        avgDamage: Math.round(c.damage / matchCount),
        hs: c.hs,
        hsPct: c.kills > 0 ? round1((c.hs / c.kills) * 100) : 0,
        knocks: c.knocks,
        assists: c.assists,
        gelos: c.gelos,
        gelosDestruidos: c.gelosDestruidos,
        reviveu: c.reviveu,
        aliadosRevividos: c.aliadosRevividos,
        mvp: c.mvp,
        comboParts: c.comboParts,
      };
    })
    .sort((a, b) => b.matches - a.matches || b.kills - a.kills || b.damage - a.damage);
};

export interface ReportFilterOptions {
  round?: string; // 'ALL' or round number string
  map?: string; // 'ALL' or map name
}

export const buildPlayerReportData = (
  data: DashboardData,
  playerName: string,
  filters: ReportFilterOptions = {}
): PlayerReportData | null => {
  if (!playerName) return null;
  const targetNorm = normText(playerName);

  // Global kills ranking for rank badge
  const globalKills = new Map<string, number>();
  (data.players || []).forEach(p => {
    if (!p.PLAYER) return;
    const k = normText(p.PLAYER);
    globalKills.set(k, (globalKills.get(k) || 0) + parseStatNum(p.Abates));
  });
  const sortedRanks = Array.from(globalKills.entries()).sort((a, b) => b[1] - a[1]);
  const rankIdx = sortedRanks.findIndex(([k]) => k === targetNorm);
  const rank = rankIdx >= 0 ? rankIdx + 1 : sortedRanks.length;

  // Player raw rows
  const rawRows: PlayerData[] = (data.players || []).filter(p => normText(p.PLAYER) === targetNorm);
  const dim = (data.playersDimension || []).find(d => normText(d.Name) === targetNorm);

  // Index player's characters by rd_q
  const charByKey = new Map<string, CharacterData>();
  const charByMapFallback: CharacterData[] = [];
  (data.characters || []).forEach(c => {
    if (normText(c.Player) !== targetNorm) return;
    const key = matchKeyOf(c.Rd || c.RD, c.Q || c.S, c.Mapa);
    if (!charByKey.has(key)) charByKey.set(key, c);
    charByMapFallback.push(c);
  });

  // Available rounds & maps BEFORE filtering
  const roundSet = new Set<string>();
  const mapSet = new Set<string>();
  rawRows.forEach(p => {
    const rd = cleanDigits(p.RD);
    if (rd) roundSet.add(rd);
    if (p.MAPA && p.MAPA.trim()) mapSet.add(p.MAPA.trim().toUpperCase());
  });
  const availableRounds = Array.from(roundSet).sort((a, b) => Number(a) - Number(b));
  const availableMaps = Array.from(mapSet).sort((a, b) => a.localeCompare(b));

  // Filter rows
  const filteredRows = rawRows.filter(p => {
    if (filters.round && filters.round !== 'ALL') {
      if (cleanDigits(p.RD) !== cleanDigits(filters.round)) return false;
    }
    if (filters.map && filters.map !== 'ALL') {
      if ((p.MAPA || '').trim().toUpperCase() !== filters.map.trim().toUpperCase()) return false;
    }
    return true;
  });

  // Sort chronologically by RD then Q
  const sortedRows = [...filteredRows].sort((a, b) => {
    const rdA = Number(cleanDigits(a.RD)) || 0;
    const rdB = Number(cleanDigits(b.RD)) || 0;
    if (rdA !== rdB) return rdA - rdB;
    const qA = Number(cleanDigits(a.Q || a.S)) || 0;
    const qB = Number(cleanDigits(b.Q || b.S)) || 0;
    return qA - qB;
  });

  // Latest team
  let latestTeam = '';
  if (rawRows.length > 0) {
    const sortedAll = [...rawRows].sort((a, b) => {
      const rdA = Number(cleanDigits(a.RD)) || 0;
      const rdB = Number(cleanDigits(b.RD)) || 0;
      if (rdA !== rdB) return rdA - rdB;
      return (Number(cleanDigits(a.Q || a.S)) || 0) - (Number(cleanDigits(b.Q || b.S)) || 0);
    });
    latestTeam = sortedAll[sortedAll.length - 1]?.TIME || '';
  }

  // Index team match details for cross-reference (pos, pts, booyah)
  const teamDetailMap = new Map<string, MatchDetails>();
  (data.details || []).forEach(d => {
    if (latestTeam && isSameTeam(d.TIME, latestTeam, data.teamsReference)) {
      const key = matchKeyOf(d.RD, d.Q || d.S, d.MAPA);
      teamDetailMap.set(key, d);
    }
  });

  const matches: PlayerMatchReportRow[] = sortedRows.map((p, index) => {
    const rdRaw = cleanDigits(p.RD) || (p.RD || '').trim() || '1';
    const qRaw = cleanDigits(p.Q || p.S) || String(index + 1);
    const mapClean = (p.MAPA || 'N/A').trim().toUpperCase();
    const key = matchKeyOf(rdRaw, qRaw, mapClean);

    const kills = parseStatNum(p.Abates);
    const damage = parseStatNum(p.Dano);
    const hs = parseStatNum(p.HS);
    const knocks = parseStatNum(p.Deitados);
    const assists = parseStatNum(p.Assistencias);
    const gelos = parseStatNum(p.Gelos);
    const gelosDestruidos = parseStatNum(p.GelosDestruidos);
    const reviveu = parseStatNum(p.Reviveu);
    const aliadosRevividos = parseStatNum(p.AliadosRevividos);
    const mvp = parseStatNum(p.MVP);

    // Match loadout
    let charRec = charByKey.get(key);
    if (!charRec && p.MAPA) {
      charRec = charByMapFallback.find(
        c => cleanDigits(c.Rd || c.RD) === cleanDigits(rdRaw) && normText(c.Mapa) === normText(mapClean)
      );
    }
    const loadout = charRec ? buildLoadoutSnapshot(charRec, data) : null;

    const td = teamDetailMap.get(key);

    return {
      idx: index + 1,
      key,
      matchLabel: `R${rdRaw} Q${qRaw}`,
      shortLabel: `R${rdRaw}·Q${qRaw}`,
      rd: rdRaw,
      rdNum: Number(rdRaw) || 0,
      q: qRaw,
      qNum: Number(qRaw) || 0,
      confronto: (p.CONFRONTO || td?.CONFRONTO || '-').trim(),
      map: mapClean,
      team: (p.TIME || latestTeam || '-').trim(),
      kills,
      damage: Math.round(damage),
      hs,
      hsPct: kills > 0 ? round1((hs / kills) * 100) : 0,
      knocks,
      assists,
      gelos,
      gelosDestruidos,
      reviveu,
      aliadosRevividos,
      mvp,
      teamPos: td ? parseStatNum(td.POS) : undefined,
      teamPts: td ? parseStatNum(td.PTS) : undefined,
      teamBooyah: td ? parseStatNum(td.B) > 0 || parseStatNum(td.POS) === 1 : undefined,
      loadout,
    };
  });

  // Totals
  const count = matches.length;
  const denom = count || 1;
  const totalKills = matches.reduce((s, m) => s + m.kills, 0);
  const totalDamage = matches.reduce((s, m) => s + m.damage, 0);
  const totalHs = matches.reduce((s, m) => s + m.hs, 0);
  const totalKnocks = matches.reduce((s, m) => s + m.knocks, 0);
  const totalAssists = matches.reduce((s, m) => s + m.assists, 0);
  const totalGelos = matches.reduce((s, m) => s + m.gelos, 0);
  const totalGelosDest = matches.reduce((s, m) => s + m.gelosDestruidos, 0);
  const totalReviveu = matches.reduce((s, m) => s + m.reviveu, 0);
  const totalAliadosRev = matches.reduce((s, m) => s + m.aliadosRevividos, 0);
  const totalMvp = matches.reduce((s, m) => s + m.mvp, 0);
  const zeroKillMatches = matches.filter(m => m.kills === 0).length;
  const maxKills = matches.reduce((mx, m) => Math.max(mx, m.kills), 0);
  const maxDamage = matches.reduce((mx, m) => Math.max(mx, m.damage), 0);

  // Team total kills in matching rounds/maps for share
  let teamTotalKills = 0;
  if (latestTeam) {
    (data.details || []).forEach(d => {
      if (!isSameTeam(d.TIME, latestTeam, data.teamsReference)) return;
      if (filters.round && filters.round !== 'ALL' && cleanDigits(d.RD) !== cleanDigits(filters.round)) return;
      if (filters.map && filters.map !== 'ALL' && (d.MAPA || '').trim().toUpperCase() !== filters.map.trim().toUpperCase()) return;
      teamTotalKills += parseStatNum(d.ABTS);
    });
  }

  // Characters global
  const totalLoadoutMatches = matches.filter(m => m.loadout && (m.loadout.hab1 || m.loadout.hab2 || m.loadout.pet || m.loadout.item)).length;
  const characters = {
    totalLoadoutMatches,
    actives: aggregatePlayerChars(matches, 'actives'),
    passives: aggregatePlayerChars(matches, 'passives'),
    pets: aggregatePlayerChars(matches, 'pets'),
    items: aggregatePlayerChars(matches, 'items'),
    combos: aggregatePlayerChars(matches, 'combos'),
  };

  // Map-by-map breakdown
  const mapGroups = new Map<string, PlayerMatchReportRow[]>();
  matches.forEach(m => {
    const arr = mapGroups.get(m.map) || [];
    arr.push(m);
    mapGroups.set(m.map, arr);
  });

  const maps: PlayerMapReportBlock[] = Array.from(mapGroups.entries())
    .map(([mapName, list]) => {
      const mCount = list.length || 1;
      const kills = list.reduce((s, x) => s + x.kills, 0);
      const damage = list.reduce((s, x) => s + x.damage, 0);
      const hs = list.reduce((s, x) => s + x.hs, 0);
      const knocks = list.reduce((s, x) => s + x.knocks, 0);
      const assists = list.reduce((s, x) => s + x.assists, 0);
      const gelos = list.reduce((s, x) => s + x.gelos, 0);
      const gelosDestruidos = list.reduce((s, x) => s + x.gelosDestruidos, 0);
      const reviveu = list.reduce((s, x) => s + x.reviveu, 0);
      const aliadosRevividos = list.reduce((s, x) => s + x.aliadosRevividos, 0);
      const mvp = list.reduce((s, x) => s + x.mvp, 0);
      const teamBooyahs = list.filter(x => x.teamBooyah).length;

      return {
        map: mapName,
        matchesCount: list.length,
        kills,
        avgKills: round2(kills / mCount),
        damage: Math.round(damage),
        avgDamage: Math.round(damage / mCount),
        hs,
        hsPct: kills > 0 ? round1((hs / kills) * 100) : 0,
        knocks,
        avgKnocks: round2(knocks / mCount),
        assists,
        avgAssists: round2(assists / mCount),
        gelos,
        avgGelos: round1(gelos / mCount),
        gelosDestruidos,
        reviveu,
        aliadosRevividos,
        mvp,
        teamBooyahs,
        actives: aggregatePlayerChars(list, 'actives'),
        passives: aggregatePlayerChars(list, 'passives'),
        pets: aggregatePlayerChars(list, 'pets'),
        items: aggregatePlayerChars(list, 'items'),
        matches: list,
      };
    })
    .sort((a, b) => b.matchesCount - a.matchesCount || b.kills - a.kills);

  return {
    kind: 'player',
    name: dim?.Name || rawRows[0]?.PLAYER || playerName,
    team: latestTeam || 'Sem Equipe',
    img: dim?.IMG || findDimImg(data.playersDimension, playerName),
    teamImg: findTeamLogo(latestTeam, data.teamsReference),
    funcao: dim?.Funcao || 'Atleta',
    rank,
    totalPlayers: sortedRanks.length,
    summary: {
      matches: count,
      kills: totalKills,
      avgKills: round2(totalKills / denom),
      maxKills,
      damage: Math.round(totalDamage),
      avgDamage: Math.round(totalDamage / denom),
      maxDamage: Math.round(maxDamage),
      hs: totalHs,
      hsPct: totalKills > 0 ? round1((totalHs / totalKills) * 100) : 0,
      knocks: totalKnocks,
      avgKnocks: round2(totalKnocks / denom),
      assists: totalAssists,
      avgAssists: round2(totalAssists / denom),
      gelos: totalGelos,
      avgGelos: round1(totalGelos / denom),
      gelosDestruidos: totalGelosDest,
      avgGelosDestruidos: round1(totalGelosDest / denom),
      reviveu: totalReviveu,
      aliadosRevividos: totalAliadosRev,
      mvp: totalMvp,
      zeroKillMatches,
      zeroKillPct: round1((zeroKillMatches / denom) * 100),
      teamKillShare: teamTotalKills > 0 ? round1((totalKills / teamTotalKills) * 100) : 0,
      teamTotalKills,
    },
    characters,
    maps,
    matches,
    indicators: PLAYER_INDICATORS,
    availableRounds,
    availableMaps,
  };
};

const aggregateTeamChars = (
  matches: TeamMatchReportRow[],
  category: 'actives' | 'passives' | 'pets' | 'items'
): TeamCharStatRow[] => {
  let totalEntries = 0;
  matches.forEach(m => {
    m.players.forEach(p => {
      if (p.loadout) totalEntries += 1;
    });
  });

  const map = new Map<string, {
    name: string;
    img?: string;
    uses: number;
    matchKeys: Set<string>;
    pts: number;
    ptsc: number;
    abts: number;
    booyahs: number;
    posSum: number;
    posCount: number;
    playerKills: number;
    playerDamage: number;
    users: Map<string, number>;
  }>();

  const add = (
    rawName: string,
    img: string | undefined,
    m: TeamMatchReportRow,
    p: TeamMatchPlayerLine
  ) => {
    const clean = (rawName || '').trim();
    if (!clean) return;
    const k = normText(clean);
    const cur = map.get(k) || {
      name: clean,
      img,
      uses: 0,
      matchKeys: new Set<string>(),
      pts: 0,
      ptsc: 0,
      abts: 0,
      booyahs: 0,
      posSum: 0,
      posCount: 0,
      playerKills: 0,
      playerDamage: 0,
      users: new Map<string, number>(),
    };
    if (!cur.img && img) cur.img = img;
    cur.uses += 1;
    cur.playerKills += p.kills;
    cur.playerDamage += p.damage;
    cur.users.set(p.name, (cur.users.get(p.name) || 0) + 1);
    if (!cur.matchKeys.has(m.key)) {
      cur.matchKeys.add(m.key);
      cur.pts += m.pts;
      cur.ptsc += m.ptsc;
      cur.abts += m.abts;
      cur.booyahs += m.booyah;
      if (m.pos > 0) {
        cur.posSum += m.pos;
        cur.posCount += 1;
      }
    }
    map.set(k, cur);
  };

  matches.forEach(m => {
    m.players.forEach(p => {
      const l = p.loadout;
      if (!l) return;
      if (category === 'actives') {
        if (l.hab1) add(l.hab1, l.hab1Img, m, p);
      } else if (category === 'passives') {
        if (l.hab2) add(l.hab2, l.hab2Img, m, p);
        if (l.hab3) add(l.hab3, l.hab3Img, m, p);
        if (l.hab4) add(l.hab4, l.hab4Img, m, p);
      } else if (category === 'pets') {
        if (l.pet) add(l.pet, l.petImg, m, p);
      } else if (category === 'items') {
        if (l.item) add(l.item, l.itemImg, m, p);
      }
    });
  });

  const denom = totalEntries || 1;
  return Array.from(map.values())
    .map(c => {
      const mCount = c.matchKeys.size || 1;
      const topUsers = Array.from(c.users.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([name, count]) => ({ name, count }));
      return {
        name: c.name,
        img: c.img,
        uses: c.uses,
        matches: c.matchKeys.size,
        usagePct: round1((c.uses / denom) * 100),
        pts: Math.round(c.pts),
        avgPts: round1(c.pts / mCount),
        ptsc: Math.round(c.ptsc),
        avgPtsc: round1(c.ptsc / mCount),
        abts: Math.round(c.abts),
        avgAbts: round1(c.abts / mCount),
        booyahs: c.booyahs,
        avgPos: c.posCount > 0 ? round1(c.posSum / c.posCount) : 0,
        playerKills: Math.round(c.playerKills),
        playerDamage: Math.round(c.playerDamage),
        topUsers,
      };
    })
    .sort((a, b) => b.uses - a.uses || b.pts - a.pts);
};

export const buildTeamReportData = (
  data: DashboardData,
  teamName: string,
  filters: ReportFilterOptions = {}
): TeamReportData | null => {
  if (!teamName) return null;
  const teamsRef = data.teamsReference || [];

  // Ranking across all teams
  const allTeamPts = new Map<string, { name: string; pts: number; abts: number; b: number }>();
  (data.details || []).forEach(d => {
    if (!d.TIME) return;
    const tName = d.TIME.trim();
    const key = normText(tName);
    const cur = allTeamPts.get(key) || { name: tName, pts: 0, abts: 0, b: 0 };
    cur.pts += parseStatNum(d.PTS);
    cur.abts += parseStatNum(d.ABTS);
    cur.b += parseStatNum(d.B);
    allTeamPts.set(key, cur);
  });
  const sortedTeamRanks = Array.from(allTeamPts.values()).sort((a, b) => b.pts - a.pts || b.b - a.b || b.abts - a.abts);
  const rankIdx = sortedTeamRanks.findIndex(t => isSameTeam(t.name, teamName, teamsRef));
  const rank = rankIdx >= 0 ? rankIdx + 1 : sortedTeamRanks.length;

  const teamRef = teamsRef.find(t => isSameTeam(t.TIME, teamName, teamsRef));

  // Filter details for this team
  const rawDetails = (data.details || []).filter(d => isSameTeam(d.TIME, teamName, teamsRef));

  const roundSet = new Set<string>();
  const mapSet = new Set<string>();
  rawDetails.forEach(d => {
    const rd = cleanDigits(d.RD);
    if (rd) roundSet.add(rd);
    if (d.MAPA && d.MAPA.trim()) mapSet.add(d.MAPA.trim().toUpperCase());
  });
  const availableRounds = Array.from(roundSet).sort((a, b) => Number(a) - Number(b));
  const availableMaps = Array.from(mapSet).sort((a, b) => a.localeCompare(b));

  const filteredDetails = rawDetails.filter(d => {
    if (filters.round && filters.round !== 'ALL') {
      if (cleanDigits(d.RD) !== cleanDigits(filters.round)) return false;
    }
    if (filters.map && filters.map !== 'ALL') {
      if ((d.MAPA || '').trim().toUpperCase() !== filters.map.trim().toUpperCase()) return false;
    }
    return true;
  });

  const sortedDetails = [...filteredDetails].sort((a, b) => {
    const rdA = Number(cleanDigits(a.RD)) || 0;
    const rdB = Number(cleanDigits(b.RD)) || 0;
    if (rdA !== rdB) return rdA - rdB;
    const qA = Number(cleanDigits(a.Q || a.S)) || 0;
    const qB = Number(cleanDigits(b.Q || b.S)) || 0;
    return qA - qB;
  });

  // Pre-index players rows and character rows belonging to this team by rd_q
  const playersByMatch = new Map<string, PlayerData[]>();
  (data.players || []).forEach(p => {
    if (!p.PLAYER || !isSameTeam(p.TIME, teamName, teamsRef)) return;
    const key = matchKeyOf(p.RD, p.Q || p.S, p.MAPA);
    const arr = playersByMatch.get(key) || [];
    arr.push(p);
    playersByMatch.set(key, arr);
  });

  const charsByMatchPlayer = new Map<string, CharacterData>();
  const charsByMatchList = new Map<string, CharacterData[]>();
  (data.characters || []).forEach(c => {
    if (!c.Player || !isSameTeam(c.Time, teamName, teamsRef)) return;
    const key = matchKeyOf(c.Rd || c.RD, c.Q || c.S, c.Mapa);
    const pKey = `${key}__${normText(c.Player)}`;
    if (!charsByMatchPlayer.has(pKey)) charsByMatchPlayer.set(pKey, c);
    const arr = charsByMatchList.get(key) || [];
    arr.push(c);
    charsByMatchList.set(key, arr);
  });

  // Build matches
  const matches: TeamMatchReportRow[] = sortedDetails.map((d, index) => {
    const rdRaw = cleanDigits(d.RD) || (d.RD || '').trim() || '1';
    const qRaw = cleanDigits(d.Q || d.S) || String(index + 1);
    const mapClean = (d.MAPA || 'N/A').trim().toUpperCase();
    const key = matchKeyOf(rdRaw, qRaw, mapClean);

    const pRows = playersByMatch.get(key) || [];
    const cRows = charsByMatchList.get(key) || [];

    const playerLineMap = new Map<string, TeamMatchPlayerLine>();
    pRows.forEach(p => {
      const pn = normText(p.PLAYER);
      const charRec = charsByMatchPlayer.get(`${key}__${pn}`);
      playerLineMap.set(pn, {
        name: p.PLAYER.trim(),
        img: findDimImg(data.playersDimension, p.PLAYER),
        kills: parseStatNum(p.Abates),
        damage: Math.round(parseStatNum(p.Dano)),
        hs: parseStatNum(p.HS),
        knocks: parseStatNum(p.Deitados),
        assists: parseStatNum(p.Assistencias),
        gelos: parseStatNum(p.Gelos),
        loadout: charRec ? buildLoadoutSnapshot(charRec, data) : null,
      });
    });

    // Include players present in characters table for this match even if missing from pRows
    cRows.forEach(c => {
      const pn = normText(c.Player);
      if (!playerLineMap.has(pn)) {
        playerLineMap.set(pn, {
          name: c.Player.trim(),
          img: findDimImg(data.playersDimension, c.Player),
          kills: 0,
          damage: 0,
          hs: 0,
          knocks: 0,
          assists: 0,
          gelos: 0,
          loadout: buildLoadoutSnapshot(c, data),
        });
      }
    });

    const playersList = Array.from(playerLineMap.values()).sort((a, b) => b.kills - a.kills || a.name.localeCompare(b.name));

    const damage = pRows.reduce((s, p) => s + parseStatNum(p.Dano), 0);
    const hs = pRows.reduce((s, p) => s + parseStatNum(p.HS), 0);
    const knocks = pRows.reduce((s, p) => s + parseStatNum(p.Deitados), 0);
    const assists = pRows.reduce((s, p) => s + parseStatNum(p.Assistencias), 0);
    const gelos = pRows.reduce((s, p) => s + parseStatNum(p.Gelos), 0);
    const gelosDestruidos = pRows.reduce((s, p) => s + parseStatNum(p.GelosDestruidos), 0);
    const reviveu = pRows.reduce((s, p) => s + parseStatNum(p.Reviveu), 0);
    const aliadosRevividos = pRows.reduce((s, p) => s + parseStatNum(p.AliadosRevividos), 0);
    const mvp = pRows.reduce((s, p) => s + parseStatNum(p.MVP), 0);
    const pKillsSum = pRows.reduce((s, p) => s + parseStatNum(p.Abates), 0);

    const pts = parseStatNum(d.PTS);
    const ptsc = parseStatNum(d.PTSC);
    const abts = parseStatNum(d.ABTS);
    const pos = parseStatNum(d.POS);
    const booyah = parseStatNum(d.B) > 0 || pos === 1 ? 1 : 0;
    const hsDenom = pKillsSum > 0 ? pKillsSum : abts;

    return {
      idx: index + 1,
      key,
      matchLabel: `R${rdRaw} Q${qRaw}`,
      shortLabel: `R${rdRaw}·Q${qRaw}`,
      rd: rdRaw,
      rdNum: Number(rdRaw) || 0,
      q: qRaw,
      qNum: Number(qRaw) || 0,
      confronto: (d.CONFRONTO || '-').trim(),
      map: mapClean,
      pos,
      pts,
      ptsc,
      abts,
      booyah,
      ondeFechou: (d.ONDE_FECHOU || '-').trim(),
      damage: Math.round(damage),
      hs,
      hsPct: hsDenom > 0 ? round1((hs / hsDenom) * 100) : 0,
      knocks,
      assists,
      gelos,
      gelosDestruidos,
      reviveu,
      aliadosRevividos,
      mvp,
      players: playersList,
    };
  });

  // Totals
  const count = matches.length;
  const denom = count || 1;
  const totalPts = matches.reduce((s, m) => s + m.pts, 0);
  const totalPtsc = matches.reduce((s, m) => s + m.ptsc, 0);
  const totalAbts = matches.reduce((s, m) => s + m.abts, 0);
  const totalBooyahs = matches.reduce((s, m) => s + m.booyah, 0);
  const top3 = matches.filter(m => m.pos >= 1 && m.pos <= 3).length;
  const top5 = matches.filter(m => m.pos >= 1 && m.pos <= 5).length;
  const posArr = matches.filter(m => m.pos > 0);
  const avgPos = posArr.length > 0 ? round1(posArr.reduce((s, m) => s + m.pos, 0) / posArr.length) : 0;
  const zeroPtsMatches = matches.filter(m => m.pts === 0).length;
  const maxPts = matches.reduce((mx, m) => Math.max(mx, m.pts), 0);
  const maxAbts = matches.reduce((mx, m) => Math.max(mx, m.abts), 0);

  const totalDamage = matches.reduce((s, m) => s + m.damage, 0);
  const totalHs = matches.reduce((s, m) => s + m.hs, 0);
  const totalKnocks = matches.reduce((s, m) => s + m.knocks, 0);
  const totalAssists = matches.reduce((s, m) => s + m.assists, 0);
  const totalGelos = matches.reduce((s, m) => s + m.gelos, 0);
  const totalGelosDest = matches.reduce((s, m) => s + m.gelosDestruidos, 0);
  const totalReviveu = matches.reduce((s, m) => s + m.reviveu, 0);
  const totalAliadosRev = matches.reduce((s, m) => s + m.aliadosRevividos, 0);
  const totalMvp = matches.reduce((s, m) => s + m.mvp, 0);

  // Roster breakdown
  const rosterAgg = new Map<string, {
    name: string;
    matches: Set<string>;
    kills: number;
    damage: number;
    hs: number;
    knocks: number;
    assists: number;
    gelos: number;
    gelosDestruidos: number;
    reviveu: number;
    aliadosRevividos: number;
    mvp: number;
    actives: Map<string, { name: string; img?: string; count: number }>;
  }>();

  matches.forEach(m => {
    const pRows = playersByMatch.get(m.key) || [];
    pRows.forEach(p => {
      const k = normText(p.PLAYER);
      const cur = rosterAgg.get(k) || {
        name: p.PLAYER.trim(),
        matches: new Set<string>(),
        kills: 0,
        damage: 0,
        hs: 0,
        knocks: 0,
        assists: 0,
        gelos: 0,
        gelosDestruidos: 0,
        reviveu: 0,
        aliadosRevividos: 0,
        mvp: 0,
        actives: new Map(),
      };
      cur.matches.add(m.key);
      cur.kills += parseStatNum(p.Abates);
      cur.damage += parseStatNum(p.Dano);
      cur.hs += parseStatNum(p.HS);
      cur.knocks += parseStatNum(p.Deitados);
      cur.assists += parseStatNum(p.Assistencias);
      cur.gelos += parseStatNum(p.Gelos);
      cur.gelosDestruidos += parseStatNum(p.GelosDestruidos);
      cur.reviveu += parseStatNum(p.Reviveu);
      cur.aliadosRevividos += parseStatNum(p.AliadosRevividos);
      cur.mvp += parseStatNum(p.MVP);
      rosterAgg.set(k, cur);
    });

    m.players.forEach(pl => {
      if (!pl.loadout?.hab1) return;
      const k = normText(pl.name);
      const cur = rosterAgg.get(k);
      if (!cur) return;
      const aKey = normText(pl.loadout.hab1);
      const aCur = cur.actives.get(aKey) || { name: pl.loadout.hab1, img: pl.loadout.hab1Img, count: 0 };
      aCur.count += 1;
      cur.actives.set(aKey, aCur);
    });
  });

  const roster: TeamRosterRow[] = Array.from(rosterAgg.values())
    .map(r => {
      const dim = (data.playersDimension || []).find(d => normText(d.Name) === normText(r.name));
      const mCount = r.matches.size || 1;
      const topAct = Array.from(r.actives.values()).sort((a, b) => b.count - a.count)[0];
      return {
        name: r.name,
        img: dim?.IMG,
        funcao: dim?.Funcao || 'Atleta',
        matches: r.matches.size,
        kills: r.kills,
        avgKills: round2(r.kills / mCount),
        killShare: totalAbts > 0 ? round1((r.kills / totalAbts) * 100) : 0,
        damage: Math.round(r.damage),
        avgDamage: Math.round(r.damage / mCount),
        hs: r.hs,
        hsPct: r.kills > 0 ? round1((r.hs / r.kills) * 100) : 0,
        knocks: r.knocks,
        assists: r.assists,
        gelos: r.gelos,
        gelosDestruidos: r.gelosDestruidos,
        reviveu: r.reviveu,
        aliadosRevividos: r.aliadosRevividos,
        mvp: r.mvp,
        topActive: topAct
          ? { name: topAct.name, img: topAct.img, pct: round1((topAct.count / mCount) * 100) }
          : undefined,
      };
    })
    .sort((a, b) => b.kills - a.kills || b.damage - a.damage);

  let totalLoadoutEntries = 0;
  let totalLoadoutMatches = 0;
  matches.forEach(m => {
    const withLoadout = m.players.filter(p => p.loadout && (p.loadout.hab1 || p.loadout.hab2));
    if (withLoadout.length > 0) {
      totalLoadoutMatches += 1;
      totalLoadoutEntries += withLoadout.length;
    }
  });

  const characters = {
    totalLoadoutEntries,
    totalLoadoutMatches,
    actives: aggregateTeamChars(matches, 'actives'),
    passives: aggregateTeamChars(matches, 'passives'),
    pets: aggregateTeamChars(matches, 'pets'),
    items: aggregateTeamChars(matches, 'items'),
  };

  // Map-by-map breakdown
  const mapGroups = new Map<string, TeamMatchReportRow[]>();
  matches.forEach(m => {
    const arr = mapGroups.get(m.map) || [];
    arr.push(m);
    mapGroups.set(m.map, arr);
  });

  const maps: TeamMapReportBlock[] = Array.from(mapGroups.entries())
    .map(([mapName, list]) => {
      const mCount = list.length || 1;
      const pts = list.reduce((s, x) => s + x.pts, 0);
      const ptsc = list.reduce((s, x) => s + x.ptsc, 0);
      const abts = list.reduce((s, x) => s + x.abts, 0);
      const booyahs = list.reduce((s, x) => s + x.booyah, 0);
      const pArr = list.filter(x => x.pos > 0);
      const damage = list.reduce((s, x) => s + x.damage, 0);
      const hs = list.reduce((s, x) => s + x.hs, 0);
      const knocks = list.reduce((s, x) => s + x.knocks, 0);
      const assists = list.reduce((s, x) => s + x.assists, 0);
      const gelos = list.reduce((s, x) => s + x.gelos, 0);
      const gelosDestruidos = list.reduce((s, x) => s + x.gelosDestruidos, 0);
      const reviveu = list.reduce((s, x) => s + x.reviveu, 0);
      const aliadosRevividos = list.reduce((s, x) => s + x.aliadosRevividos, 0);

      return {
        map: mapName,
        matchesCount: list.length,
        pts,
        avgPts: round1(pts / mCount),
        ptsc,
        avgPtsc: round1(ptsc / mCount),
        abts,
        avgAbts: round1(abts / mCount),
        booyahs,
        booyahPct: round1((booyahs / mCount) * 100),
        avgPos: pArr.length > 0 ? round1(pArr.reduce((s, x) => s + x.pos, 0) / pArr.length) : 0,
        bestPos: pArr.length > 0 ? Math.min(...pArr.map(x => x.pos)) : 0,
        damage: Math.round(damage),
        avgDamage: Math.round(damage / mCount),
        hs,
        hsPct: abts > 0 ? round1((hs / abts) * 100) : 0,
        knocks,
        assists,
        gelos,
        gelosDestruidos,
        reviveu,
        aliadosRevividos,
        actives: aggregateTeamChars(list, 'actives'),
        passives: aggregateTeamChars(list, 'passives'),
        pets: aggregateTeamChars(list, 'pets'),
        items: aggregateTeamChars(list, 'items'),
        matches: list,
      };
    })
    .sort((a, b) => b.pts - a.pts || b.matchesCount - a.matchesCount);

  return {
    kind: 'team',
    name: teamRef?.TIME || teamName,
    img: findTeamLogo(teamName, teamsRef),
    grupo: teamRef?.GRUPO,
    rank,
    totalTeams: sortedTeamRanks.length,
    summary: {
      matches: count,
      pts: totalPts,
      avgPts: round1(totalPts / denom),
      maxPts,
      ptsc: totalPtsc,
      avgPtsc: round1(totalPtsc / denom),
      abts: totalAbts,
      avgAbts: round1(totalAbts / denom),
      maxAbts,
      booyahs: totalBooyahs,
      booyahPct: round1((totalBooyahs / denom) * 100),
      top3,
      top3Pct: round1((top3 / denom) * 100),
      top5,
      top5Pct: round1((top5 / denom) * 100),
      avgPos,
      percentPos: totalPts > 0 ? round1((totalPtsc / totalPts) * 100) : 0,
      percentAbts: totalPts > 0 ? round1((totalAbts / totalPts) * 100) : 0,
      zeroPtsMatches,
      zeroPtsPct: round1((zeroPtsMatches / denom) * 100),
      damage: Math.round(totalDamage),
      avgDamage: Math.round(totalDamage / denom),
      hs: totalHs,
      hsPct: totalAbts > 0 ? round1((totalHs / totalAbts) * 100) : 0,
      knocks: totalKnocks,
      assists: totalAssists,
      gelos: totalGelos,
      gelosDestruidos: totalGelosDest,
      reviveu: totalReviveu,
      aliadosRevividos: totalAliadosRev,
      mvp: totalMvp,
    },
    roster,
    characters,
    maps,
    matches,
    indicators: TEAM_INDICATORS,
    availableRounds,
    availableMaps,
  };
};
