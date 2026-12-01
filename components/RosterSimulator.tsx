import React, { useState, useMemo, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import {
  Users,
  UserPlus,
  UserMinus,
  Shield,
  Crown,
  Flame,
  Swords,
  Star,
  Zap,
  Plus,
  Trash2,
  Edit3,
  Camera,
  Printer,
  RotateCcw,
  Search,
  X,
  Check,
  ArrowLeftRight,
  Eye,
  EyeOff,
  Save,
  FolderOpen,
  GripVertical,
  RefreshCw,
  Copy,
} from 'lucide-react';
import { DashboardData, GenericDimData } from '../types';
import { findTeamLogo } from '../utils/teamUtils';
import { findDimImg } from '../utils/skillImages';
import { calculateTeamStats } from '../services/dataService';

interface RosterSimulatorProps {
  data: DashboardData;
}

type AccentKey =
  | 'amber'
  | 'crimson'
  | 'emerald'
  | 'blue'
  | 'violet'
  | 'orange'
  | 'cyan'
  | 'slate';

type BadgeIconKey = 'shield' | 'crown' | 'flame' | 'swords' | 'star' | 'zap';

export interface SimPlayer {
  id: string;
  name: string;
  originTeam: string;
  originTeamImg?: string;
  playerImg?: string;
  role: string;
  role2?: string;
  isCpt: boolean;
  kills: number;
  damage: number;
  knocks: number;
  assists: number;
  matches: number;
  avgKills: number;
  avgDamage: number;
  isCustom?: boolean;
}

export interface SimTeam {
  id: string;
  name: string;
  originalName?: string;
  tag?: string;
  logo?: string;
  accentColor: AccentKey;
  badgeIcon: BadgeIconKey;
  slots: (string | null)[];
  isCustom: boolean;
  hiddenInPrint?: boolean;
  baseRank?: number;
  basePts?: number;
}

interface SavedPreset {
  id: string;
  name: string;
  savedAt: string;
  title: string;
  subtitle: string;
  teams: SimTeam[];
  customPlayers: SimPlayer[];
}

const STORAGE_KEY = 'ffwsbr_roster_sim_state_v1';
const PRESETS_KEY = 'ffwsbr_roster_sim_presets_v1';

const ACCENT_STYLES: Record<
  AccentKey,
  {
    label: string;
    swatch: string;
    border: string;
    headerBg: string;
    text: string;
    ring: string;
  }
> = {
  amber: {
    label: 'Dourado',
    swatch: 'bg-amber-400',
    border: 'border-amber-500/35',
    headerBg: 'bg-amber-500/10',
    text: 'text-amber-300',
    ring: 'ring-amber-400/50',
  },
  crimson: {
    label: 'Carmesim',
    swatch: 'bg-rose-500',
    border: 'border-rose-500/35',
    headerBg: 'bg-rose-500/10',
    text: 'text-rose-300',
    ring: 'ring-rose-400/50',
  },
  emerald: {
    label: 'Esmeralda',
    swatch: 'bg-emerald-500',
    border: 'border-emerald-500/35',
    headerBg: 'bg-emerald-500/10',
    text: 'text-emerald-300',
    ring: 'ring-emerald-400/50',
  },
  blue: {
    label: 'Azul Royal',
    swatch: 'bg-blue-500',
    border: 'border-blue-500/35',
    headerBg: 'bg-blue-500/10',
    text: 'text-blue-300',
    ring: 'ring-blue-400/50',
  },
  violet: {
    label: 'Roxo',
    swatch: 'bg-violet-500',
    border: 'border-violet-500/35',
    headerBg: 'bg-violet-500/10',
    text: 'text-violet-300',
    ring: 'ring-violet-400/50',
  },
  orange: {
    label: 'Laranja',
    swatch: 'bg-orange-500',
    border: 'border-orange-500/35',
    headerBg: 'bg-orange-500/10',
    text: 'text-orange-300',
    ring: 'ring-orange-400/50',
  },
  cyan: {
    label: 'Ciano',
    swatch: 'bg-cyan-400',
    border: 'border-cyan-500/35',
    headerBg: 'bg-cyan-500/10',
    text: 'text-cyan-300',
    ring: 'ring-cyan-400/50',
  },
  slate: {
    label: 'Prata',
    swatch: 'bg-slate-400',
    border: 'border-slate-500/35',
    headerBg: 'bg-slate-500/10',
    text: 'text-slate-300',
    ring: 'ring-slate-400/50',
  },
};

type MultiHighlightKey = 'cyan' | 'fuchsia' | 'amber' | 'rose' | 'emerald';
type MultiHighlightSetting = 'auto' | MultiHighlightKey;

const MULTI_HIGHLIGHT_STYLES: Record<
  MultiHighlightKey,
  {
    label: string;
    swatch: string;
    border: string;
    bg: string;
    text: string;
  }
> = {
  cyan: {
    label: 'Ciano',
    swatch: 'bg-cyan-400',
    border: 'border-cyan-400/80',
    bg: 'bg-cyan-500/15',
    text: 'text-cyan-300',
  },
  fuchsia: {
    label: 'Roxo',
    swatch: 'bg-fuchsia-400',
    border: 'border-fuchsia-400/80',
    bg: 'bg-fuchsia-500/15',
    text: 'text-fuchsia-300',
  },
  amber: {
    label: 'Dourado',
    swatch: 'bg-amber-400',
    border: 'border-amber-400/80',
    bg: 'bg-amber-500/15',
    text: 'text-amber-300',
  },
  rose: {
    label: 'Rosa',
    swatch: 'bg-rose-400',
    border: 'border-rose-400/80',
    bg: 'bg-rose-500/15',
    text: 'text-rose-300',
  },
  emerald: {
    label: 'Esmeralda',
    swatch: 'bg-emerald-400',
    border: 'border-emerald-400/80',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-300',
  },
};

const MULTI_HIGHLIGHT_KEYS: MultiHighlightKey[] = ['cyan', 'fuchsia', 'amber', 'rose', 'emerald'];

const TEAM_DEFAULT_COLORS: Record<string, AccentKey> = {
  'FLUXO W7M': 'violet',
  'LOUD SNICKERS': 'emerald',
  'LOS': 'orange',
  'TEAM SOLID': 'crimson',
  'RUSH GAMING': 'crimson',
  'INFLUENCE RAGE': 'blue',
  'ALPHA7': 'cyan',
  'RISE GAMING': 'amber',
  'SX TET': 'violet',
  'CPT VOX': 'orange',
  'INTZ ESPORTS': 'slate',
  'AFROGAMES': 'amber',
  'LOOPS': 'blue',
  'CIVIS SPORTS': 'emerald',
};

const ACCENT_CYCLE: AccentKey[] = [
  'amber',
  'emerald',
  'orange',
  'blue',
  'crimson',
  'violet',
  'cyan',
  'slate',
];

const normalize = (s: string | undefined | null) => (s || '').trim().toUpperCase();

const cleanKey = (s: string | undefined | null) =>
  s
    ? s
        .toString()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '')
        .trim()
    : '';

const parseNumber = (val: string | undefined | null): number => {
  if (!val) return 0;
  const cleaned = val.toString().replace(/\D/g, '');
  return parseInt(cleaned, 10) || 0;
};

const isCptRole = (roleStr: string | undefined | null) => {
  if (!roleStr) return false;
  const norm = normalize(roleStr);
  return (
    norm.includes('CPT') ||
    norm.includes('CAPITÃO') ||
    norm.includes('CAPITAO') ||
    norm.includes('CAP') ||
    norm.includes('IGL') ||
    norm.includes('LÍDER') ||
    norm.includes('LIDER')
  );
};

const isRoleMatch = (player: { role: string; role2?: string; isCpt: boolean }, filter: string) => {
  if (!filter || filter === 'ALL') return true;
  const fNorm = filter.trim().toUpperCase();
  const r1 = (player.role || '').toUpperCase();
  const r2 = (player.role2 || '').toUpperCase();
  const cleanCombined = `${r1} ${r2}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (fNorm === 'CPT') {
    return (
      player.isCpt ||
      cleanCombined.includes('CPT') ||
      cleanCombined.includes('CAPITAO') ||
      cleanCombined.includes('IGL') ||
      cleanCombined.includes('LIDER')
    );
  }
  if (fNorm === 'RUSH') {
    return (
      cleanCombined.includes('RUSH') ||
      cleanCombined.includes('ENTRY') ||
      cleanCombined.includes('ATACANTE')
    );
  }
  if (fNorm === 'BOMBA') {
    return (
      cleanCombined.includes('BOMBA') ||
      cleanCombined.includes('GRANAD') ||
      cleanCombined.includes('GRENAD')
    );
  }
  if (fNorm === 'SNIPER') {
    return (
      cleanCombined.includes('SNIP') ||
      cleanCombined.includes('SUPORTE') ||
      cleanCombined.includes('SUP') ||
      cleanCombined.includes('ATIRADOR')
    );
  }
  if (fNorm === 'CORINGA') {
    return (
      cleanCombined.includes('CORINGA') ||
      cleanCombined.includes('FLEX') ||
      cleanCombined.includes('APOIO')
    );
  }
  return cleanCombined.includes(fNorm);
};

const getShortRole = (role: string, isCpt: boolean): string => {
  const norm = normalize(role);
  if (!norm || norm === 'JOGADOR') return isCpt ? 'CPT' : 'FLEX';
  if (norm.includes('RUSH')) return norm.includes('1') ? 'RUSH 1' : norm.includes('2') ? 'RUSH 2' : 'RUSH';
  if (norm.includes('SNIP')) return 'SNIPER';
  if (norm.includes('GRANAD') || norm.includes('BOMBA')) return 'BOMBA';
  if (norm.includes('SUP')) return 'SUPORTE';
  if (norm.includes('CPT') || norm.includes('CAPIT') || norm.includes('IGL')) return 'CPT';
  if (norm.includes('CORINGA') || norm.includes('FLEX')) return 'CORINGA';
  return norm.slice(0, 10);
};

const getRoleColorClass = (shortRole: string): string => {
  if (shortRole.includes('RUSH')) return 'text-rose-300';
  if (shortRole.includes('SNIP') || shortRole.includes('SUP')) return 'text-sky-300';
  if (shortRole.includes('BOMBA')) return 'text-amber-300';
  if (shortRole.includes('CPT')) return 'text-yellow-300';
  return 'text-zinc-300';
};

const BadgeIconRenderer: React.FC<{ icon: BadgeIconKey; className?: string }> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'crown':
      return <Crown className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'swords':
      return <Swords className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'shield':
    default:
      return <Shield className={className} />;
  }
};

export const RosterSimulator: React.FC<RosterSimulatorProps> = ({ data }) => {
  // 1. Build base league players from CSV data
  const basePlayersMap = useMemo(() => {
    const map = new Map<string, SimPlayer & { lastRound: number }>();

    const findPlayerDim = (dims: GenericDimData[] = [], playerName = '') => {
      if (!playerName) return undefined;
      const norm = normalize(playerName);
      const clean = cleanKey(playerName);
      return (
        dims.find((d) => d?.Name && normalize(d.Name) === norm) ||
        dims.find((d) => d?.Name && cleanKey(d.Name) === clean) ||
        dims.find((d) => {
          if (!d?.Name) return false;
          const ck = cleanKey(d.Name);
          return ck && (ck.includes(clean) || clean.includes(ck));
        })
      );
    };

    (data.players || []).forEach((p) => {
      if (!p.PLAYER) return;
      const id = normalize(p.PLAYER);
      const rdNum = parseInt((p.RD || '').replace(/\D/g, '') || '0', 10) || 0;
      const dim = findPlayerDim(data.playersDimension, p.PLAYER);
      const role1 = dim?.Funcao || 'JOGADOR';
      const role2 = dim?.Funcao2 || '';
      const isCpt = isCptRole(role1) || isCptRole(role2);
      const teamName = (p.TIME || '').trim() || 'SEM TIME';

      const existing = map.get(id);
      if (!existing) {
        map.set(id, {
          id,
          name: p.PLAYER.trim(),
          originTeam: teamName,
          originTeamImg: findTeamLogo(teamName, data.teamsReference),
          playerImg: findDimImg(data.playersDimension, p.PLAYER),
          role: role1,
          role2,
          isCpt,
          kills: parseNumber(p.Abates),
          damage: parseNumber(p.Dano),
          knocks: parseNumber(p.Deitados),
          assists: parseNumber(p.Assistencias),
          matches: 1,
          avgKills: 0,
          avgDamage: 0,
          lastRound: rdNum,
        });
      } else {
        existing.kills += parseNumber(p.Abates);
        existing.damage += parseNumber(p.Dano);
        existing.knocks += parseNumber(p.Deitados);
        existing.assists += parseNumber(p.Assistencias);
        existing.matches += 1;
        if (teamName !== 'SEM TIME' && rdNum >= existing.lastRound) {
          existing.originTeam = teamName;
          existing.originTeamImg = findTeamLogo(teamName, data.teamsReference);
          existing.lastRound = rdNum;
        }
      }
    });

    // Finalize averages
    const cleanMap = new Map<string, SimPlayer>();
    map.forEach((p, id) => {
      cleanMap.set(id, {
        id: p.id,
        name: p.name,
        originTeam: p.originTeam,
        originTeamImg: p.originTeamImg,
        playerImg: p.playerImg,
        role: p.role,
        role2: p.role2,
        isCpt: p.isCpt,
        kills: p.kills,
        damage: p.damage,
        knocks: p.knocks,
        assists: p.assists,
        matches: p.matches,
        avgKills: p.matches > 0 ? Number((p.kills / p.matches).toFixed(2)) : 0,
        avgDamage: p.matches > 0 ? Math.round(p.damage / p.matches) : 0,
      });
    });

    return cleanMap;
  }, [data.players, data.playersDimension, data.teamsReference]);

  // 2. Build default official teams with rosters
  const buildDefaultTeams = useMemo(() => {
    return (): SimTeam[] => {
      const stats = calculateTeamStats(data);
      const teamStatsLookup = new Map<string, { rank: number; pts: number }>();
      stats.forEach((s, idx) => {
        teamStatsLookup.set(normalize(s.name), { rank: idx + 1, pts: s.pts || 0 });
      });

      const teamRosters = new Map<string, { displayName: string; players: SimPlayer[] }>();

      basePlayersMap.forEach((player) => {
        const tNorm = normalize(player.originTeam);
        if (!tNorm || tNorm === 'SEM TIME') return;
        const entry = teamRosters.get(tNorm) || { displayName: player.originTeam, players: [] };
        entry.players.push(player);
        teamRosters.set(tNorm, entry);
      });

      // Ensure teams in teamsReference also exist even if 0 players currently
      (data.teamsReference || []).forEach((tr) => {
        if (!tr.TIME) return;
        const tNorm = normalize(tr.TIME);
        if (!teamRosters.has(tNorm)) {
          teamRosters.set(tNorm, { displayName: tr.TIME.trim(), players: [] });
        }
      });

      const list: SimTeam[] = [];
      let colorIdx = 0;

      teamRosters.forEach((val, tNorm) => {
        const sortedPlayers = [...val.players].sort((a, b) => {
          if (a.isCpt !== b.isCpt) return a.isCpt ? -1 : 1;
          return b.matches - a.matches || b.kills - a.kills;
        });

        const slotCount = Math.max(4, sortedPlayers.length);
        const slots: (string | null)[] = Array.from({ length: slotCount }, (_, i) =>
          sortedPlayers[i] ? sortedPlayers[i].id : null
        );

        const st = teamStatsLookup.get(tNorm);
        const defaultAccent =
          TEAM_DEFAULT_COLORS[tNorm] || ACCENT_CYCLE[colorIdx % ACCENT_CYCLE.length];
        colorIdx++;

        list.push({
          id: `team_${cleanKey(tNorm) || colorIdx}`,
          name: val.displayName,
          originalName: val.displayName,
          logo: findTeamLogo(val.displayName, data.teamsReference),
          accentColor: defaultAccent,
          badgeIcon: 'shield',
          slots,
          isCustom: false,
          hiddenInPrint: false,
          baseRank: st?.rank ?? 99,
          basePts: st?.pts ?? 0,
        });
      });

      list.sort((a, b) => (a.baseRank ?? 99) - (b.baseRank ?? 99) || a.name.localeCompare(b.name));
      return list;
    };
  }, [basePlayersMap, data]);

  // 3. Simulator State
  const [boardTitle, setBoardTitle] = useState<string>('PROVÁVEIS ELENCOS • FFWSBR 2026');
  const [boardSubtitle, setBoardSubtitle] = useState<string>('Simulação de Lineups & Janela de Transferências');
  const [teams, setTeams] = useState<SimTeam[]>([]);
  const [customPlayers, setCustomPlayers] = useState<SimPlayer[]>([]);
  const [columns, setColumns] = useState<2 | 3 | 4>(3);
  const [cleanPrintMode, setCleanPrintMode] = useState<boolean>(false);
  const [showHiddenTeams, setShowHiddenTeams] = useState<boolean>(true);
  const [transferMode, setTransferMode] = useState<'move' | 'multi'>('multi');
  const [multiHighlightSetting, setMultiHighlightSetting] = useState<MultiHighlightSetting>('auto');
  const [hasInitialized, setHasInitialized] = useState<boolean>(false);

  // Interactive Controls State
  const [poolSearch, setPoolSearch] = useState<string>('');
  const [poolRoleFilter, setPoolRoleFilter] = useState<string>('ALL');
  const [poolScope, setPoolScope] = useState<'free' | 'all'>('free');
  const [dragPayload, setDragPayload] = useState<{
    playerId: string;
    sourceTeamId: string | null;
    sourceSlotIdx: number | null;
  } | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<{ teamId: string; slotIdx: number } | null>(null);
  const [dragOverTeamAppend, setDragOverTeamAppend] = useState<string | null>(null);
  const [dragOverPool, setDragOverPool] = useState<boolean>(false);

  // Click-to-move 2-step mode (great for mobile & quick transfers)
  const [movingSelection, setMovingSelection] = useState<{
    playerId: string;
    sourceTeamId: string | null;
    sourceSlotIdx: number | null;
  } | null>(null);

  // Modals State
  const [slotModal, setSlotModal] = useState<{ teamId: string; slotIdx: number } | null>(null);
  const [slotModalSearch, setSlotModalSearch] = useState<string>('');
  const [slotModalRole, setSlotModalRole] = useState<string>('ALL');
  const [slotModalScope, setSlotModalScope] = useState<'free' | 'all'>('all');

  const [teamEditorModal, setTeamEditorModal] = useState<{
    mode: 'create' | 'edit';
    teamId?: string;
    name: string;
    tag: string;
    accentColor: AccentKey;
    badgeIcon: BadgeIconKey;
    logo: string;
    slotCount: number;
  } | null>(null);

  const [newPlayerForm, setNewPlayerForm] = useState<{
    open: boolean;
    name: string;
    role: string;
    originTeam: string;
  }>({ open: false, name: '', role: 'RUSH', originTeam: 'LIVRE' });

  const [presetsModalOpen, setPresetsModalOpen] = useState<boolean>(false);
  const [presetNameInput, setPresetNameInput] = useState<string>('');
  const [savedPresets, setSavedPresets] = useState<SavedPreset[]>(() => {
    try {
      const raw = localStorage.getItem(PRESETS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Screenshot capture feedback
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [captureNotice, setCaptureNotice] = useState<string | null>(null);
  const boardPrintRef = useRef<HTMLDivElement>(null);

  // Initialize from localStorage or default official rosters once data arrives
  useEffect(() => {
    if (basePlayersMap.size === 0 || hasInitialized) return;

    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw);
        if (Array.isArray(parsed.teams) && parsed.teams.length > 0) {
          setTeams(parsed.teams);
          if (Array.isArray(parsed.customPlayers)) setCustomPlayers(parsed.customPlayers);
          if (parsed.boardTitle) setBoardTitle(parsed.boardTitle);
          if (parsed.boardSubtitle !== undefined) setBoardSubtitle(parsed.boardSubtitle);
          if ([2, 3, 4].includes(parsed.columns)) setColumns(parsed.columns);
          setHasInitialized(true);
          return;
        }
      }
    } catch (err) {
      console.error('Erro ao ler simulação salva:', err);
    }

    setTeams(buildDefaultTeams());
    setHasInitialized(true);
  }, [basePlayersMap, buildDefaultTeams, hasInitialized]);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hasInitialized || teams.length === 0) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          boardTitle,
          boardSubtitle,
          teams,
          customPlayers,
          columns,
        })
      );
    } catch (err) {
      console.error('Erro ao salvar simulação:', err);
    }
  }, [boardTitle, boardSubtitle, teams, customPlayers, columns, hasInitialized]);

  // Merged Players Lookup (Base + Custom Created Players)
  const allPlayersMap = useMemo(() => {
    const map = new Map<string, SimPlayer>(basePlayersMap);
    customPlayers.forEach((cp) => {
      map.set(cp.id, cp);
    });
    return map;
  }, [basePlayersMap, customPlayers]);

  // Track all team assignments per player (supports 1 or multiple teams)
  const playerAssignmentMap = useMemo(() => {
    const map = new Map<string, Array<{ teamId: string; teamName: string; slotIdx: number }>>();
    teams.forEach((team) => {
      team.slots.forEach((pId, idx) => {
        if (pId) {
          const list = map.get(pId) || [];
          list.push({ teamId: team.id, teamName: team.name, slotIdx: idx });
          map.set(pId, list);
        }
      });
    });
    return map;
  }, [teams]);

  // Index map of players appearing in 2+ distinct teams for consistent color coding
  const multiTeamPlayerIndexMap = useMemo(() => {
    const multiIds: string[] = [];
    playerAssignmentMap.forEach((list, playerId) => {
      const uniqueTeamCount = new Set(list.map((a) => a.teamId)).size;
      if (uniqueTeamCount > 1) {
        multiIds.push(playerId);
      }
    });
    multiIds.sort();
    const indexMap = new Map<string, number>();
    multiIds.forEach((id, idx) => indexMap.set(id, idx));
    return indexMap;
  }, [playerAssignmentMap]);

  const getMultiHighlightStyle = (playerId: string) => {
    const multiIdx = multiTeamPlayerIndexMap.get(playerId);
    if (multiIdx === undefined) return null;
    if (multiHighlightSetting === 'auto') {
      const key = MULTI_HIGHLIGHT_KEYS[multiIdx % MULTI_HIGHLIGHT_KEYS.length];
      return MULTI_HIGHLIGHT_STYLES[key];
    }
    return MULTI_HIGHLIGHT_STYLES[multiHighlightSetting];
  };

  // Free Agents (Players not currently assigned to any slot)
  const freeAgents = useMemo(() => {
    const list: SimPlayer[] = [];
    allPlayersMap.forEach((p) => {
      if (!playerAssignmentMap.has(p.id)) {
        list.push(p);
      }
    });
    list.sort((a, b) => b.kills - a.kills || a.name.localeCompare(b.name));
    return list;
  }, [allPlayersMap, playerAssignmentMap]);

  const sidebarPlayersList = useMemo(() => {
    const source =
      poolScope === 'free'
        ? freeAgents
        : Array.from<SimPlayer>(allPlayersMap.values()).sort(
            (a, b) => b.kills - a.kills || a.name.localeCompare(b.name)
          );

    return source.filter((p) => {
      const q = poolSearch.trim().toLowerCase();
      const assignments = playerAssignmentMap.get(p.id) || [];
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.originTeam.toLowerCase().includes(q) ||
        assignments.some((a) => a.teamName.toLowerCase().includes(q)) ||
        p.role.toLowerCase().includes(q);
      const matchRole = isRoleMatch(p, poolRoleFilter);
      return matchSearch && matchRole;
    });
  }, [freeAgents, allPlayersMap, poolScope, poolSearch, poolRoleFilter, playerAssignmentMap]);

  // Core Roster Operations
  const assignPlayerToSlot = (
    playerId: string,
    targetTeamId: string,
    targetSlotIdx: number,
    options?: {
      mode?: 'move' | 'multi';
      sourceTeamId?: string | null;
      sourceSlotIdx?: number | null;
    }
  ) => {
    const effectiveMode = options?.mode ?? transferMode;

    setTeams((prev) => {
      const next = prev.map((t) => ({ ...t, slots: [...t.slots] }));
      const targetTeam = next.find((t) => t.id === targetTeamId);
      if (!targetTeam || targetSlotIdx < 0) return prev;

      while (targetTeam.slots.length <= targetSlotIdx) {
        targetTeam.slots.push(null);
      }

      const displacedPlayerId = targetTeam.slots[targetSlotIdx];

      // Determine source slot
      let sourceTeam: SimTeam | undefined;
      let sourceIdx = -1;
      if (options?.sourceTeamId && options.sourceSlotIdx !== null && options.sourceSlotIdx !== undefined) {
        sourceTeam = next.find((t) => t.id === options.sourceTeamId);
        if (sourceTeam && sourceTeam.slots[options.sourceSlotIdx] === playerId) {
          sourceIdx = options.sourceSlotIdx;
        }
      }

      // Same slot dropped on itself -> noop
      if (sourceTeam && sourceTeam.id === targetTeam.id && sourceIdx === targetSlotIdx) {
        return prev;
      }

      // Reordering/moving within the SAME team always swaps/moves cleanly inside that team
      const existingInTargetIdx = targetTeam.slots.findIndex((id) => id === playerId);
      if (existingInTargetIdx !== -1) {
        targetTeam.slots[targetSlotIdx] = playerId;
        targetTeam.slots[existingInTargetIdx] = displacedPlayerId ?? null;
        return next;
      }

      // Place incoming player into target slot
      targetTeam.slots[targetSlotIdx] = playerId;

      if (effectiveMode === 'move') {
        if (sourceTeam && sourceIdx !== -1) {
          sourceTeam.slots[sourceIdx] = displacedPlayerId ?? null;
        } else {
          // Remove from other teams if moving exclusively via modal/pool
          next.forEach((t) => {
            if (t.id !== targetTeam.id) {
              t.slots = t.slots.map((id) => (id === playerId ? null : id));
            }
          });
        }
      }

      return next;
    });
  };

  const appendPlayerToTeam = (
    playerId: string,
    targetTeamId: string,
    options?: {
      mode?: 'move' | 'multi';
      sourceTeamId?: string | null;
      sourceSlotIdx?: number | null;
    }
  ) => {
    const effectiveMode = options?.mode ?? transferMode;

    setTeams((prev) => {
      const next = prev.map((t) => ({ ...t, slots: [...t.slots] }));
      const targetTeam = next.find((t) => t.id === targetTeamId);
      if (!targetTeam) return prev;

      // Already in target team -> noop
      if (targetTeam.slots.includes(playerId)) return prev;

      if (effectiveMode === 'move') {
        if (options?.sourceTeamId && options.sourceSlotIdx !== null && options.sourceSlotIdx !== undefined) {
          const src = next.find((t) => t.id === options.sourceTeamId);
          if (src && src.slots[options.sourceSlotIdx] === playerId) {
            src.slots[options.sourceSlotIdx] = null;
          }
        } else {
          next.forEach((t) => {
            t.slots = t.slots.map((id) => (id === playerId ? null : id));
          });
        }
      }

      // Fill first empty slot or append a new slot automatically
      const emptyIdx = targetTeam.slots.findIndex((id) => id === null);
      if (emptyIdx !== -1) {
        targetTeam.slots[emptyIdx] = playerId;
      } else {
        targetTeam.slots.push(playerId);
      }

      return next;
    });
  };

  const addSlotToTeam = (teamId: string) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId || t.slots.length >= 12) return t;
        return { ...t, slots: [...t.slots, null] };
      })
    );
  };

  const removeEmptySlotFromTeam = (teamId: string, slotIdx: number) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId || t.slots.length <= 4) return t;
        if (t.slots[slotIdx] !== null) return t;
        const slots = [...t.slots];
        slots.splice(slotIdx, 1);
        return { ...t, slots };
      })
    );
  };

  const removePlayerFromSlot = (teamId: string, slotIdx: number) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const slots = [...t.slots];
        slots[slotIdx] = null;
        return { ...t, slots };
      })
    );
  };

  const handleResetToOfficial = () => {
    setTeams(buildDefaultTeams());
    setMovingSelection(null);
    setCaptureNotice('Elencos restaurados para a formação oficial.');
    setTimeout(() => setCaptureNotice(null), 2600);
  };

  const handleHideEliminated = () => {
    setTeams((prev) =>
      prev.map((t) => {
        if (!t.isCustom && (t.baseRank ?? 99) > 12) {
          return { ...t, hiddenInPrint: true };
        }
        return t;
      })
    );
  };

  const handleShowAllTeams = () => {
    setTeams((prev) => prev.map((t) => ({ ...t, hiddenInPrint: false })));
  };

  const toggleTeamVisibility = (teamId: string) => {
    setTeams((prev) =>
      prev.map((t) => (t.id === teamId ? { ...t, hiddenInPrint: !t.hiddenInPrint } : t))
    );
  };

  // Drag & Drop handlers
  const onSlotDragStart = (
    e: React.DragEvent,
    playerId: string,
    sourceTeamId: string | null,
    sourceSlotIdx: number | null
  ) => {
    e.dataTransfer.setData('text/plain', playerId);
    e.dataTransfer.effectAllowed = 'move';
    setDragPayload({ playerId, sourceTeamId, sourceSlotIdx });
  };

  const onSlotDragOver = (e: React.DragEvent, teamId: string, slotIdx: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!dragOverSlot || dragOverSlot.teamId !== teamId || dragOverSlot.slotIdx !== slotIdx) {
      setDragOverSlot({ teamId, slotIdx });
    }
  };

  const onSlotDrop = (e: React.DragEvent, targetTeamId: string, targetSlotIdx: number) => {
    e.preventDefault();
    setDragOverSlot(null);
    const playerId = dragPayload?.playerId || e.dataTransfer.getData('text/plain');
    if (playerId && allPlayersMap.has(playerId)) {
      assignPlayerToSlot(playerId, targetTeamId, targetSlotIdx, {
        sourceTeamId: dragPayload?.sourceTeamId,
        sourceSlotIdx: dragPayload?.sourceSlotIdx,
      });
    }
    setDragPayload(null);
  };

  const onPoolDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverPool(false);
    if (dragPayload?.sourceTeamId && dragPayload.sourceSlotIdx !== null) {
      removePlayerFromSlot(dragPayload.sourceTeamId, dragPayload.sourceSlotIdx);
    }
    setDragPayload(null);
  };

  // Team Create / Edit Save
  const handleSaveTeamModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamEditorModal) return;
    const trimmedName = teamEditorModal.name.trim();
    if (!trimmedName) return;

    if (teamEditorModal.mode === 'create') {
      const newTeam: SimTeam = {
        id: `custom_${Date.now()}`,
        name: trimmedName.toUpperCase(),
        tag: teamEditorModal.tag.trim().toUpperCase(),
        logo: teamEditorModal.logo.trim() || undefined,
        accentColor: teamEditorModal.accentColor,
        badgeIcon: teamEditorModal.badgeIcon,
        slots: Array.from({ length: teamEditorModal.slotCount }, () => null),
        isCustom: true,
        hiddenInPrint: false,
      };
      setTeams((prev) => [newTeam, ...prev]);
    } else if (teamEditorModal.teamId) {
      setTeams((prev) =>
        prev.map((t) => {
          if (t.id !== teamEditorModal.teamId) return t;
          const desiredCount = teamEditorModal.slotCount;
          const nextSlots = [...t.slots];
          while (nextSlots.length < desiredCount) nextSlots.push(null);
          if (nextSlots.length > desiredCount) {
            nextSlots.length = desiredCount;
          }
          return {
            ...t,
            name: trimmedName.toUpperCase(),
            tag: teamEditorModal.tag.trim().toUpperCase(),
            logo: teamEditorModal.logo.trim() || undefined,
            accentColor: teamEditorModal.accentColor,
            badgeIcon: teamEditorModal.badgeIcon,
            slots: nextSlots,
          };
        })
      );
    }
    setTeamEditorModal(null);
  };

  const handleDeleteCustomTeam = (teamId: string) => {
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
    setTeamEditorModal(null);
  };

  // Create custom player on the fly
  const handleCreateCustomPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlayerForm.name.trim();
    if (!trimmed) return;
    const id = normalize(trimmed);

    const created: SimPlayer = {
      id: allPlayersMap.has(id) ? `${id}_${Date.now()}` : id,
      name: trimmed,
      originTeam: newPlayerForm.originTeam.trim() || 'LIVRE',
      role: newPlayerForm.role || 'RUSH',
      isCpt: isCptRole(newPlayerForm.role),
      kills: 0,
      damage: 0,
      knocks: 0,
      assists: 0,
      matches: 0,
      avgKills: 0,
      avgDamage: 0,
      isCustom: true,
    };

    setCustomPlayers((prev) => [...prev, created]);
    if (slotModal) {
      assignPlayerToSlot(created.id, slotModal.teamId, slotModal.slotIdx);
      setSlotModal(null);
    }
    setNewPlayerForm({ open: false, name: '', role: 'RUSH', originTeam: 'LIVRE' });
  };

  // Presets Save / Load
  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    const name = presetNameInput.trim();
    if (!name) return;
    const nextPreset: SavedPreset = {
      id: `preset_${Date.now()}`,
      name,
      savedAt: new Date().toLocaleString('pt-BR'),
      title: boardTitle,
      subtitle: boardSubtitle,
      teams,
      customPlayers,
    };
    const updated = [nextPreset, ...savedPresets];
    setSavedPresets(updated);
    localStorage.setItem(PRESETS_KEY, JSON.stringify(updated));
    setPresetNameInput('');
  };

  const handleLoadPreset = (preset: SavedPreset) => {
    setBoardTitle(preset.title);
    setBoardSubtitle(preset.subtitle);
    setTeams(preset.teams);
    setCustomPlayers(preset.customPlayers || []);
    setPresetsModalOpen(false);
    setCaptureNotice(`Cenário "${preset.name}" carregado.`);
    setTimeout(() => setCaptureNotice(null), 2600);
  };

  const handleDeletePreset = (id: string) => {
    const updated = savedPresets.filter((p) => p.id !== id);
    setSavedPresets(updated);
    localStorage.setItem(PRESETS_KEY, JSON.stringify(updated));
  };

  // Screenshot Capture (PNG Export via html2canvas)
  const handleCaptureScreenshot = async () => {
    if (!boardPrintRef.current) return;
    setIsCapturing(true);
    setMovingSelection(null);

    await new Promise((r) => setTimeout(r, 80));

    try {
      const canvas = await html2canvas(boardPrintRef.current, {
        backgroundColor: '#090b10',
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      const safeSlug = boardTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');
      link.download = `${safeSlug || 'simulacao_elencos'}_${new Date().toISOString().slice(0, 10)}.png`;
      link.href = dataUrl;
      link.click();
      setCaptureNotice('Print PNG baixado com sucesso.');
      setTimeout(() => setCaptureNotice(null), 3000);
    } catch (err) {
      console.error('Erro ao capturar print:', err);
      setCaptureNotice('Não foi possível exportar PNG direto; use Imprimir / PDF ou Modo Print Limpo.');
      setTimeout(() => setCaptureNotice(null), 4000);
    } finally {
      setIsCapturing(false);
    }
  };

  const visibleTeams = useMemo(() => {
    return teams.filter((t) => (cleanPrintMode || !showHiddenTeams ? !t.hiddenInPrint : true));
  }, [teams, cleanPrintMode, showHiddenTeams]);

  const hiddenCount = useMemo(() => teams.filter((t) => t.hiddenInPrint).length, [teams]);

  const modifiedTeamsCount = useMemo(() => {
    return teams.filter((t) => {
      if (t.isCustom) return true;
      if (t.originalName && normalize(t.name) !== normalize(t.originalName)) return true;
      return t.slots.some((pId) => {
        if (!pId) return false;
        const p = allPlayersMap.get(pId);
        return p && t.originalName && normalize(p.originTeam) !== normalize(t.originalName);
      });
    }).length;
  }, [teams, allPlayersMap]);

  const gridColsClass =
    columns === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : columns === 4
      ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
      : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3';

  // Available league logos for custom team picker
  const leagueLogoOptions = useMemo(() => {
    const seen = new Set<string>();
    const opts: { name: string; logo: string }[] = [];
    (data.teamsReference || []).forEach((tr) => {
      if (tr.TIME && tr.IMG && !seen.has(tr.IMG)) {
        seen.add(tr.IMG);
        opts.push({ name: tr.TIME, logo: tr.IMG });
      }
    });
    return opts;
  }, [data.teamsReference]);

  return (
    <div className="space-y-5">
      {/* TOP CONTROL TOOLBAR */}
      <div className="bg-[#11131a] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
              Simulador de Elencos & Mercado
            </h2>
            <p className="text-xs text-slate-400">
              Arraste jogadores entre times, clique em qualquer slot para trocar, crie times com nomes personalizados e gere o print limpo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setTeamEditorModal({
                  mode: 'create',
                  name: '',
                  tag: '',
                  accentColor: 'amber',
                  badgeIcon: 'shield',
                  logo: '',
                  slotCount: 4,
                })
              }
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-amber-400 hover:bg-amber-300 text-black transition-colors whitespace-nowrap shrink-0"
            >
              <Plus size={15} />
              <span>Criar Novo Time</span>
            </button>

            <button
              type="button"
              onClick={() => setCleanPrintMode((v) => !v)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                cleanPrintMode
                  ? 'bg-emerald-500 text-black border-emerald-400'
                  : 'bg-white/5 hover:bg-white/10 text-slate-200 border-white/10'
              }`}
            >
              {cleanPrintMode ? <EyeOff size={15} /> : <Eye size={15} />}
              <span>{cleanPrintMode ? 'Sair do Modo Print' : 'Modo Print Limpo'}</span>
            </button>

            <button
              type="button"
              onClick={handleCaptureScreenshot}
              disabled={isCapturing}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Camera size={15} />
              <span>{isCapturing ? 'Gerando PNG...' : 'Tirar Print (PNG)'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors whitespace-nowrap shrink-0"
              title="Imprimir ou salvar como PDF"
            >
              <Printer size={15} />
              <span>PDF</span>
            </button>
          </div>
        </div>

        {/* SECONDARY SETTINGS BAR */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Transfer Mode Toggle: Repeat across multiple teams vs Exclusive move */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-medium">Ao arrastar/mover:</span>
              <div className="flex items-center gap-1 p-1 bg-black/50 rounded-lg border border-white/10">
                <button
                  type="button"
                  onClick={() => setTransferMode('multi')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                    transferMode === 'multi'
                      ? 'bg-cyan-400 text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Permite adicionar o mesmo jogador em vários times mantendo nos outros"
                >
                  <Copy size={12} />
                  <span>Multi-Time</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTransferMode('move')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                    transferMode === 'move'
                      ? 'bg-amber-400 text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title="Move o jogador removendo do time anterior"
                >
                  <ArrowLeftRight size={12} />
                  <span>Mover</span>
                </button>
              </div>
            </div>

            {/* Multi-Team Highlight Color Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400 font-medium">Cor multi-time:</span>
              <select
                value={multiHighlightSetting}
                onChange={(e) => setMultiHighlightSetting(e.target.value as MultiHighlightSetting)}
                className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="auto">Automática (1 cor por jogador)</option>
                <option value="cyan">Destaque Ciano</option>
                <option value="fuchsia">Destaque Roxo</option>
                <option value="amber">Destaque Dourado</option>
                <option value="rose">Destaque Rosa</option>
                <option value="emerald">Destaque Esmeralda</option>
              </select>
            </div>

            <div className="flex items-center gap-1 p-1 bg-black/50 rounded-lg border border-white/10">
              {([2, 3, 4] as const).map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setColumns(col)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors whitespace-nowrap ${
                    columns === col
                      ? 'bg-amber-400 text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {col} col
                </button>
              ))}
            </div>

            {hiddenCount > 0 ? (
              <button
                type="button"
                onClick={handleShowAllTeams}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors whitespace-nowrap"
              >
                Mostrar todos ({hiddenCount} ocultos)
              </button>
            ) : (
              <button
                type="button"
                onClick={handleHideEliminated}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition-colors whitespace-nowrap"
              >
                Ocultar eliminados (Top 12)
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 tabular-nums mr-1">
              {teams.length} times · {multiTeamPlayerIndexMap.size} em vários times · {freeAgents.length} sem time
            </span>

            <button
              type="button"
              onClick={() => setPresetsModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition-colors whitespace-nowrap"
            >
              <FolderOpen size={14} />
              <span>Cenários ({savedPresets.length})</span>
            </button>

            <button
              type="button"
              onClick={handleResetToOfficial}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/25 transition-colors whitespace-nowrap"
            >
              <RotateCcw size={14} />
              <span>Restaurar Oficiais</span>
            </button>
          </div>
        </div>

        {/* ACTIVE 2-CLICK MOVE / MULTI BANNER */}
        {movingSelection && (
          <div className="bg-cyan-400/15 border border-cyan-400/40 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-cyan-100">
              {transferMode === 'multi' ? (
                <Copy size={16} className="text-cyan-300 shrink-0" />
              ) : (
                <ArrowLeftRight size={16} className="text-amber-400 shrink-0" />
              )}
              <span>
                {transferMode === 'multi' ? 'Adicionando em vários times:' : 'Movendo:'}{' '}
                <strong className="text-white uppercase">
                  {allPlayersMap.get(movingSelection.playerId)?.name}
                </strong>{' '}
                — clique em qualquer slot de destino.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTransferMode((m) => (m === 'multi' ? 'move' : 'multi'))}
                className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-bold text-white border border-white/15"
              >
                {transferMode === 'multi' ? 'Trocar para Mover' : 'Trocar para Multi-Time'}
              </button>
              <button
                type="button"
                onClick={() => setMovingSelection(null)}
                className="px-3 py-1 rounded-lg bg-black/50 hover:bg-black text-xs font-bold text-slate-200 border border-white/15"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {captureNotice && (
          <div className="bg-emerald-500/15 border border-emerald-500/35 rounded-xl px-4 py-2 text-xs font-semibold text-emerald-300 flex items-center justify-between">
            <span>{captureNotice}</span>
            <button type="button" onClick={() => setCaptureNotice(null)} className="text-emerald-200 hover:text-white">
              <X size={14} />
            </button>
          </div>
        )}
      </div>

      {/* MAIN WORKSPACE: SIDEBAR POOL + PRINTABLE TEAMS BOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDEBAR: FREE AGENTS & QUICK PLAYER SEARCH (Hidden in Clean Print Mode) */}
        {!cleanPrintMode && (
          <aside
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverPool(true);
            }}
            onDragLeave={() => setDragOverPool(false)}
            onDrop={onPoolDrop}
            className={`lg:col-span-3 bg-[#11131a] border rounded-2xl p-4 space-y-3 lg:sticky lg:top-20 no-print transition-colors ${
              dragOverPool ? 'border-amber-400 bg-amber-500/10' : 'border-white/10'
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-white">
                  Jogadores ({sidebarPlayersList.length})
                </h3>
                <p className="text-[11px] text-slate-400">
                  Arraste para um slot ou solte aqui para remover.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewPlayerForm((prev) => ({ ...prev, open: !prev.open }))}
                className="p-2 rounded-lg bg-white/5 hover:bg-amber-400 hover:text-black text-amber-300 border border-white/10 transition-colors shrink-0"
                title="Adicionar jogador personalizado"
              >
                <UserPlus size={15} />
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 bg-black/60 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setPoolScope('free')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  poolScope === 'free'
                    ? 'bg-amber-400 text-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Sem Time ({freeAgents.length})
              </button>
              <button
                type="button"
                onClick={() => setPoolScope('all')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  poolScope === 'all'
                    ? 'bg-amber-400 text-black'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Todos ({allPlayersMap.size})
              </button>
            </div>

            {newPlayerForm.open && (
              <form
                onSubmit={handleCreateCustomPlayer}
                className="bg-black/50 border border-white/10 rounded-xl p-3 space-y-2"
              >
                <div className="text-[11px] font-bold uppercase text-amber-300">
                  Novo Jogador
                </div>
                <input
                  type="text"
                  placeholder="Nick do jogador..."
                  value={newPlayerForm.name}
                  onChange={(e) => setNewPlayerForm({ ...newPlayerForm, name: e.target.value })}
                  className="w-full bg-black/80 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newPlayerForm.role}
                    onChange={(e) => setNewPlayerForm({ ...newPlayerForm, role: e.target.value })}
                    className="bg-black/80 border border-white/15 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="RUSH">RUSH</option>
                    <option value="BOMBA">BOMBA</option>
                    <option value="SNIPER">SNIPER</option>
                    <option value="CPT">CPT / IGL</option>
                    <option value="CORINGA">CORINGA</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Time (opc)"
                    value={newPlayerForm.originTeam}
                    onChange={(e) =>
                      setNewPlayerForm({ ...newPlayerForm, originTeam: e.target.value })
                    }
                    className="bg-black/80 border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNewPlayerForm({ ...newPlayerForm, open: false })}
                    className="flex-1 py-1.5 rounded-lg bg-white/5 text-slate-300 text-xs font-semibold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-1.5 rounded-lg bg-amber-400 text-black text-xs font-bold"
                  >
                    Adicionar
                  </button>
                </div>
              </form>
            )}

            {/* Search & Role Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Buscar jogador ou time..."
                  value={poolSearch}
                  onChange={(e) => setPoolSearch(e.target.value)}
                  className="w-full bg-black/70 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                {['ALL', 'RUSH', 'BOMBA', 'SNIPER', 'CPT'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setPoolRoleFilter(role)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase transition-colors ${
                      poolRoleFilter === role
                        ? 'bg-amber-400 text-black'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {role === 'ALL' ? 'Todos' : role}
                  </button>
                ))}
              </div>
            </div>

            {/* Players List */}
            <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1 custom-scrollbar">
              {sidebarPlayersList.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-white/10 rounded-xl px-3">
                  {poolScope === 'free' && freeAgents.length === 0
                    ? 'Todos os jogadores estão alocados. Mude para a aba "Todos" acima para arrastar para outros times.'
                    : 'Nenhum jogador encontrado neste filtro.'}
                </div>
              ) : (
                sidebarPlayersList.map((player) => {
                  const shortRole = getShortRole(player.role, player.isCpt);
                  const isSelectedMove = movingSelection?.playerId === player.id;
                  const assignments = playerAssignmentMap.get(player.id) || [];
                  const uniqueTeamNames = Array.from(new Set(assignments.map((a) => a.teamName)));
                  const multiStyle = getMultiHighlightStyle(player.id);

                  return (
                    <div
                      key={player.id}
                      draggable
                      onDragStart={(e) => onSlotDragStart(e, player.id, null, null)}
                      onClick={() =>
                        setMovingSelection(
                          isSelectedMove
                            ? null
                            : { playerId: player.id, sourceTeamId: null, sourceSlotIdx: null }
                        )
                      }
                      className={`group flex items-center justify-between gap-2.5 p-2 rounded-xl border cursor-grab active:cursor-grabbing transition-colors ${
                        isSelectedMove
                          ? 'bg-amber-400/20 border-amber-400'
                          : multiStyle
                          ? `${multiStyle.bg} ${multiStyle.border}`
                          : 'bg-black/60 hover:bg-white/5 border-white/10 hover:border-amber-400/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <GripVertical size={13} className="text-slate-600 shrink-0" />
                        {player.playerImg ? (
                          <img
                            src={player.playerImg}
                            alt={player.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-lg object-cover border border-white/15 shrink-0"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                            {player.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white uppercase truncate">
                              {player.name}
                            </span>
                            {uniqueTeamNames.length > 1 && multiStyle && (
                              <span className={`text-[10px] font-black ${multiStyle.text} shrink-0 tabular-nums`}>
                                {uniqueTeamNames.length}x
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            <span className={getRoleColorClass(shortRole)}>{shortRole}</span>
                            <span className="mx-1">·</span>
                            <span>
                              {uniqueTeamNames.length > 0
                                ? uniqueTeamNames.join(', ')
                                : 'Sem Time'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <div className="text-xs font-bold text-amber-300">{player.kills} K</div>
                        <div className="text-[10px] text-slate-500">{player.avgDamage} dmg</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {/* RIGHT / FULL WIDTH: PRINTABLE TEAMS ROSTER BOARD */}
        <section className={cleanPrintMode ? 'lg:col-span-12' : 'lg:col-span-9'}>
          <div
            ref={boardPrintRef}
            className="bg-[#090b10] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            {/* PRINTABLE BOARD HEADER (Editable Title & Subtitle) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-white/10">
              <div className="space-y-1 flex-1 min-w-0">
                {cleanPrintMode ? (
                  <>
                    <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                      {boardTitle}
                    </h2>
                    {boardSubtitle && (
                      <p className="text-xs text-slate-400">{boardSubtitle}</p>
                    )}
                  </>
                ) : (
                  <div className="space-y-1">
                    <input
                      type="text"
                      value={boardTitle}
                      onChange={(e) => setBoardTitle(e.target.value)}
                      aria-label="Título do print"
                      className="w-full bg-transparent text-xl sm:text-2xl font-black uppercase tracking-tight text-white border-b border-transparent hover:border-white/20 focus:border-amber-400 focus:outline-none py-0.5"
                    />
                    <input
                      type="text"
                      value={boardSubtitle}
                      onChange={(e) => setBoardSubtitle(e.target.value)}
                      placeholder="Subtítulo do print (opcional)..."
                      aria-label="Subtítulo do print"
                      className="w-full bg-transparent text-xs text-slate-400 border-b border-transparent hover:border-white/15 focus:border-amber-400 focus:outline-none py-0.5"
                    />
                  </div>
                )}
              </div>

              <div className="text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                {visibleTeams.length} equipes · FFWSBR 2026
              </div>
            </div>

            {/* TEAMS GRID */}
            {visibleTeams.length === 0 ? (
              <div className="py-16 text-center space-y-3 border border-dashed border-white/10 rounded-xl">
                <p className="text-sm text-slate-400">
                  Nenhuma equipe visível no momento.
                </p>
                <button
                  type="button"
                  onClick={handleShowAllTeams}
                  className="px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-bold uppercase"
                >
                  Mostrar Todas as Equipes
                </button>
              </div>
            ) : (
              <div className={`grid ${gridColsClass} gap-4`}>
                {visibleTeams.map((team) => {
                  const accent = ACCENT_STYLES[team.accentColor] || ACCENT_STYLES.amber;
                  const activePlayers = team.slots
                    .map((id) => (id ? allPlayersMap.get(id) : undefined))
                    .filter((p): p is SimPlayer => Boolean(p));

                  const totalTeamKills = activePlayers.reduce((sum, p) => sum + p.kills, 0);
                  const avgTeamDmg =
                    activePlayers.length > 0
                      ? Math.round(
                          activePlayers.reduce((sum, p) => sum + p.avgDamage, 0) /
                            activePlayers.length
                        )
                      : 0;

                  const hasTransfers =
                    team.isCustom ||
                    (team.originalName && normalize(team.name) !== normalize(team.originalName)) ||
                    activePlayers.some(
                      (p) =>
                        team.originalName &&
                        normalize(p.originTeam) !== normalize(team.originalName)
                    );

                  return (
                    <div
                      key={team.id}
                      className={`bg-[#12151e] border rounded-xl overflow-hidden flex flex-col transition-opacity ${
                        accent.border
                      } ${team.hiddenInPrint ? 'opacity-45' : ''}`}
                    >
                      {/* TEAM CARD HEADER */}
                      <div
                        className={`px-3.5 py-3 border-b border-white/10 flex items-center justify-between gap-2 ${accent.headerBg}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {team.logo ? (
                            <div className="w-9 h-9 rounded-lg bg-black/70 border border-white/15 p-1 flex items-center justify-center shrink-0">
                              <img
                                src={team.logo}
                                alt={team.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            </div>
                          ) : (
                            <div
                              className={`w-9 h-9 rounded-lg bg-black/70 border border-white/15 flex items-center justify-center shrink-0 ${accent.text}`}
                            >
                              <BadgeIconRenderer icon={team.badgeIcon} className="w-4 h-4" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <h3 className="text-sm font-black uppercase text-white truncate">
                                {team.name}
                              </h3>
                              {team.tag && (
                                <span className={`text-[10px] font-bold ${accent.text} shrink-0`}>
                                  [{team.tag}]
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400 tabular-nums truncate">
                              <span>{activePlayers.length}/{team.slots.length} jogadores</span>
                              {activePlayers.length > 0 && (
                                <>
                                  <span className="mx-1">·</span>
                                  <span>{totalTeamKills} abates</span>
                                  <span className="mx-1">·</span>
                                  <span>{avgTeamDmg} dmg médio</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* HEADER CONTROLS (Ignored during PNG print & hidden in clean mode) */}
                        {!cleanPrintMode && (
                          <div
                            data-html2canvas-ignore="true"
                            className="flex items-center gap-1 shrink-0 no-print"
                          >
                            <button
                              type="button"
                              onClick={() => toggleTeamVisibility(team.id)}
                              title={team.hiddenInPrint ? 'Mostrar no print' : 'Ocultar do print'}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-black/40 transition-colors"
                            >
                              {team.hiddenInPrint ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setTeamEditorModal({
                                  mode: 'edit',
                                  teamId: team.id,
                                  name: team.name,
                                  tag: team.tag || '',
                                  accentColor: team.accentColor,
                                  badgeIcon: team.badgeIcon,
                                  logo: team.logo || '',
                                  slotCount: team.slots.length,
                                })
                              }
                              title="Editar nome, cor, logo ou slots do time"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-black/40 transition-colors"
                            >
                              <Edit3 size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* TEAM STATUS LINE (hidden in clean print & PNG export) */}
                      {!cleanPrintMode && hasTransfers && (
                        <div
                          data-html2canvas-ignore="true"
                          className="px-3.5 py-1.5 bg-black/30 border-b border-white/5 text-[11px] text-amber-300/90 flex items-center justify-between no-print"
                        >
                          <span>
                            {team.isCustom
                              ? 'Time criado na simulação'
                              : team.originalName &&
                                normalize(team.name) !== normalize(team.originalName)
                              ? `Base: ${team.originalName}`
                              : 'Elenco modificado'}
                          </span>
                          {team.baseRank && team.baseRank <= 12 && (
                            <span className="text-slate-400 tabular-nums">#{team.baseRank}</span>
                          )}
                        </div>
                      )}

                      {/* TEAM HEADER DROP TARGET HINT */}
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverTeamAppend(team.id);
                        }}
                        onDragLeave={() => setDragOverTeamAppend(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragOverTeamAppend(null);
                          const playerId = dragPayload?.playerId || e.dataTransfer.getData('text/plain');
                          if (playerId && allPlayersMap.has(playerId)) {
                            appendPlayerToTeam(playerId, team.id, {
                              sourceTeamId: dragPayload?.sourceTeamId,
                              sourceSlotIdx: dragPayload?.sourceSlotIdx,
                            });
                          }
                          setDragPayload(null);
                        }}
                        className={`p-3 space-y-2 flex-1 transition-colors ${
                          dragOverTeamAppend === team.id ? 'bg-amber-400/5' : ''
                        }`}
                      >
                        {team.slots.map((playerId, slotIdx) => {
                          const player = playerId ? allPlayersMap.get(playerId) : undefined;
                          if (cleanPrintMode && !player && slotIdx >= 4) {
                            return null;
                          }

                          const isHoveredDrag =
                            dragOverSlot?.teamId === team.id && dragOverSlot?.slotIdx === slotIdx;
                          const isMovingSource =
                            movingSelection?.sourceTeamId === team.id &&
                            movingSelection?.sourceSlotIdx === slotIdx;

                          if (!player) {
                            return (
                              <div
                                key={`${team.id}_slot_${slotIdx}`}
                                onDragOver={(e) => {
                                  e.stopPropagation();
                                  onSlotDragOver(e, team.id, slotIdx);
                                }}
                                onDragLeave={() => setDragOverSlot(null)}
                                onDrop={(e) => {
                                  e.stopPropagation();
                                  onSlotDrop(e, team.id, slotIdx);
                                }}
                                onClick={() => {
                                  if (cleanPrintMode) return;
                                  if (movingSelection) {
                                    assignPlayerToSlot(
                                      movingSelection.playerId,
                                      team.id,
                                      slotIdx,
                                      {
                                        sourceTeamId: movingSelection.sourceTeamId,
                                        sourceSlotIdx: movingSelection.sourceSlotIdx,
                                      }
                                    );
                                    setMovingSelection(null);
                                  } else {
                                    setSlotModalSearch('');
                                    setSlotModalRole('ALL');
                                    setSlotModalScope('all');
                                    setSlotModal({ teamId: team.id, slotIdx });
                                  }
                                }}
                                className={`h-12 px-3 rounded-lg border border-dashed flex items-center justify-between gap-2 text-xs transition-colors ${
                                  cleanPrintMode
                                    ? 'border-white/10 bg-black/20 text-slate-600'
                                    : isHoveredDrag
                                    ? 'border-amber-400 bg-amber-400/15 text-amber-200 cursor-pointer'
                                    : movingSelection
                                    ? 'border-amber-400/60 bg-amber-400/10 hover:bg-amber-400/20 text-amber-200 cursor-pointer'
                                    : 'border-white/15 bg-black/30 hover:border-amber-400/50 hover:bg-white/5 text-slate-500 hover:text-slate-300 cursor-pointer'
                                }`}
                              >
                                <span className="font-medium truncate">
                                  {movingSelection
                                    ? `Soltar aqui (Slot ${slotIdx + 1})`
                                    : cleanPrintMode
                                    ? `Vaga ${slotIdx + 1}`
                                    : `+ Selecionar Slot ${slotIdx + 1}`}
                                </span>
                                {!cleanPrintMode && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    {team.slots.length > 4 && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          removeEmptySlotFromTeam(team.id, slotIdx);
                                        }}
                                        title="Remover slot vazio"
                                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                                      >
                                        <X size={12} />
                                      </button>
                                    )}
                                    <Plus size={14} />
                                  </div>
                                )}
                              </div>
                            );
                          }

                          const shortRole = getShortRole(player.role, player.isCpt);
                          const allPlayerAssignments = playerAssignmentMap.get(player.id) || [];
                          const otherTeamNames = Array.from(
                            new Set(
                              allPlayerAssignments
                                .filter((a) => a.teamId !== team.id)
                                .map((a) => a.teamName)
                            )
                          );
                          const multiStyle = getMultiHighlightStyle(player.id);
                          const totalTeamsCount = otherTeamNames.length + 1;

                          return (
                            <div
                              key={`${team.id}_slot_${slotIdx}_${player.id}`}
                              draggable={!cleanPrintMode}
                              onDragStart={(e) =>
                                onSlotDragStart(e, player.id, team.id, slotIdx)
                              }
                              onDragOver={(e) => {
                                e.stopPropagation();
                                onSlotDragOver(e, team.id, slotIdx);
                              }}
                              onDragLeave={() => setDragOverSlot(null)}
                              onDrop={(e) => {
                                e.stopPropagation();
                                onSlotDrop(e, team.id, slotIdx);
                              }}
                              onClick={() => {
                                if (cleanPrintMode) return;
                                if (movingSelection) {
                                  assignPlayerToSlot(movingSelection.playerId, team.id, slotIdx, {
                                    sourceTeamId: movingSelection.sourceTeamId,
                                    sourceSlotIdx: movingSelection.sourceSlotIdx,
                                  });
                                  setMovingSelection(null);
                                }
                              }}
                              title={
                                otherTeamNames.length > 0
                                  ? `${player.name} também está em: ${otherTeamNames.join(', ')}`
                                  : player.name
                              }
                              className={`group min-h-[3rem] py-1.5 px-2.5 rounded-lg border flex items-center justify-between gap-2 transition-colors ${
                                isHoveredDrag
                                  ? 'border-amber-400 bg-amber-400/20'
                                  : isMovingSource
                                  ? 'border-amber-400 bg-amber-400/15 ring-1 ring-amber-400'
                                  : movingSelection
                                  ? 'border-amber-400/40 bg-black/60 hover:bg-amber-400/15 cursor-pointer'
                                  : multiStyle
                                  ? `${multiStyle.border} ${multiStyle.bg}`
                                  : 'border-white/10 bg-black/50 hover:border-white/25'
                              } ${!cleanPrintMode && !movingSelection ? 'cursor-grab active:cursor-grabbing' : ''}`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                {!cleanPrintMode && (
                                  <GripVertical
                                    data-html2canvas-ignore="true"
                                    size={13}
                                    className="text-slate-600 group-hover:text-slate-400 shrink-0 no-print"
                                  />
                                )}

                                {player.playerImg ? (
                                  <img
                                    src={player.playerImg}
                                    alt={player.name}
                                    referrerPolicy="no-referrer"
                                    className="w-8 h-8 rounded-md object-cover border border-white/15 shrink-0"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLImageElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-bold text-slate-300 shrink-0">
                                    {player.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-black uppercase text-white truncate">
                                      {player.name}
                                    </span>
                                    {multiStyle && totalTeamsCount > 1 && (
                                      <span
                                        className={`text-[10px] font-black tabular-nums shrink-0 ${multiStyle.text}`}
                                      >
                                        {totalTeamsCount}x
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-400 truncate tabular-nums">
                                    <span className={`font-semibold ${getRoleColorClass(shortRole)}`}>
                                      {shortRole}
                                    </span>
                                    {player.matches > 0 && (
                                      <>
                                        <span className="mx-1">·</span>
                                        <span>{player.kills} K</span>
                                      </>
                                    )}
                                    {otherTeamNames.length > 0 && multiStyle && (
                                      <>
                                        <span className="mx-1">·</span>
                                        <span className={`font-semibold ${multiStyle.text}`}>
                                          + {otherTeamNames.join(', ')}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* SLOT QUICK ACTIONS */}
                              {!cleanPrintMode && (
                                <div
                                  data-html2canvas-ignore="true"
                                  className="flex items-center gap-1 shrink-0 no-print"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMovingSelection(
                                        isMovingSource
                                          ? null
                                          : {
                                              playerId: player.id,
                                              sourceTeamId: team.id,
                                              sourceSlotIdx: slotIdx,
                                            }
                                      )
                                    }
                                    title={
                                      transferMode === 'multi'
                                        ? 'Adicionar este jogador em outro time'
                                        : 'Mover ou trocar com outro slot'
                                    }
                                    className={`p-1 rounded transition-colors ${
                                      isMovingSource
                                        ? 'bg-amber-400 text-black'
                                        : 'text-slate-500 hover:text-amber-300 hover:bg-white/5'
                                    }`}
                                  >
                                    {transferMode === 'multi' ? (
                                      <Copy size={13} />
                                    ) : (
                                      <ArrowLeftRight size={13} />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSlotModalSearch('');
                                      setSlotModalRole('ALL');
                                      setSlotModalScope('all');
                                      setSlotModal({ teamId: team.id, slotIdx });
                                    }}
                                    title="Trocar jogador pela lista"
                                    className="p-1 rounded text-slate-500 hover:text-white hover:bg-white/5 transition-colors"
                                  >
                                    <RefreshCw size={13} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removePlayerFromSlot(team.id, slotIdx)}
                                    title="Remover deste time"
                                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                                  >
                                    <X size={13} />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* EXPAND TEAM SLOTS / DROP TO ADD MORE PLAYERS */}
                        {!cleanPrintMode && team.slots.length < 12 && (
                          <div
                            data-html2canvas-ignore="true"
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setDragOverTeamAppend(team.id);
                            }}
                            onDragLeave={() => setDragOverTeamAppend(null)}
                            onDrop={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setDragOverTeamAppend(null);
                              const playerId =
                                dragPayload?.playerId || e.dataTransfer.getData('text/plain');
                              if (playerId && allPlayersMap.has(playerId)) {
                                appendPlayerToTeam(playerId, team.id, {
                                  sourceTeamId: dragPayload?.sourceTeamId,
                                  sourceSlotIdx: dragPayload?.sourceSlotIdx,
                                });
                              }
                              setDragPayload(null);
                            }}
                            className="pt-1 flex items-center gap-1.5 no-print"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                if (movingSelection) {
                                  appendPlayerToTeam(movingSelection.playerId, team.id, {
                                    sourceTeamId: movingSelection.sourceTeamId,
                                    sourceSlotIdx: movingSelection.sourceSlotIdx,
                                  });
                                  setMovingSelection(null);
                                } else {
                                  setSlotModalSearch('');
                                  setSlotModalRole('ALL');
                                  setSlotModalScope('all');
                                  setSlotModal({ teamId: team.id, slotIdx: team.slots.length });
                                }
                              }}
                              className={`flex-1 py-1.5 px-2.5 rounded-lg border border-dashed text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                                dragOverTeamAppend === team.id
                                  ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                                  : 'border-white/15 bg-black/25 hover:border-amber-400/50 hover:text-amber-300 text-slate-400'
                              }`}
                            >
                              <UserPlus size={12} />
                              <span>
                                {movingSelection
                                  ? 'Adicionar neste time'
                                  : dragOverTeamAppend === team.id
                                  ? 'Soltar para adicionar no time'
                                  : 'Adicionar mais jogador'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => addSlotToTeam(team.id)}
                              title="Adicionar mais 1 slot vazio neste time"
                              className="py-1.5 px-2.5 rounded-lg border border-white/10 bg-black/30 hover:bg-white/5 hover:border-white/25 text-[11px] font-bold text-slate-300 transition-colors whitespace-nowrap"
                            >
                              + Slot
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* MODAL 1: SLOT PLAYER PICKER */}
      {slotModal &&
        (() => {
          const targetTeam = teams.find((t) => t.id === slotModal.teamId);
          if (!targetTeam) return null;
          const currentPlayerId = targetTeam.slots[slotModal.slotIdx];
          const currentPlayer = currentPlayerId ? allPlayersMap.get(currentPlayerId) : null;

          const baseList: SimPlayer[] =
            slotModalScope === 'free'
              ? freeAgents
              : Array.from<SimPlayer>(allPlayersMap.values()).sort(
                  (a, b) => b.kills - a.kills || a.name.localeCompare(b.name)
                );

          const filteredCandidates = baseList.filter((p) => {
            const q = slotModalSearch.trim().toLowerCase();
            const assignments = playerAssignmentMap.get(p.id) || [];
            const matchSearch =
              !q ||
              p.name.toLowerCase().includes(q) ||
              p.originTeam.toLowerCase().includes(q) ||
              assignments.some((a) => a.teamName.toLowerCase().includes(q)) ||
              p.role.toLowerCase().includes(q);
            const matchRole = isRoleMatch(p, slotModalRole);
            return matchSearch && matchRole;
          });

          return (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
              <div className="bg-[#11131a] border border-white/15 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Selecionar Jogador · Slot {slotModal.slotIdx + 1}
                    </div>
                    <h3 className="text-lg font-black uppercase text-white">
                      {targetTeam.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSlotModal(null)}
                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="p-4 border-b border-white/10 space-y-3 bg-black/30">
                  {currentPlayer && (
                    <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-amber-400/10 border border-amber-400/30">
                      <span className="text-xs text-slate-200">
                        Atual neste slot:{' '}
                        <strong className="text-white uppercase">{currentPlayer.name}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          removePlayerFromSlot(slotModal.teamId, slotModal.slotIdx);
                          setSlotModal(null);
                        }}
                        className="flex items-center gap-1 px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold transition-colors"
                      >
                        <UserMinus size={13} />
                        <span>Liberar Slot</span>
                      </button>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                      />
                      <input
                        type="text"
                        autoFocus
                        placeholder="Buscar por nick, time ou função..."
                        value={slotModalSearch}
                        onChange={(e) => setSlotModalSearch(e.target.value)}
                        className="w-full bg-black/70 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div className="flex items-center gap-1 p-1 bg-black/60 rounded-xl border border-white/10 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSlotModalScope('all')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                          slotModalScope === 'all'
                            ? 'bg-amber-400 text-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Todos ({allPlayersMap.size})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlotModalScope('free')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                          slotModalScope === 'free'
                            ? 'bg-amber-400 text-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Sem Time ({freeAgents.length})
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'ALL', label: 'Todos' },
                      { id: 'RUSH', label: 'Rush' },
                      { id: 'BOMBA', label: 'Bomba' },
                      { id: 'SNIPER', label: 'Sniper' },
                      { id: 'CORINGA', label: 'Coringa' },
                      { id: 'CPT', label: 'CPT / IGL' },
                    ].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSlotModalRole(r.id)}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                          slotModalRole === r.id
                            ? 'bg-amber-400 text-black'
                            : 'bg-white/5 text-slate-300 hover:text-white'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 flex-1 overflow-y-auto space-y-2 custom-scrollbar">
                  {filteredCandidates.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500">
                      Nenhum jogador encontrado com esses filtros.
                    </div>
                  ) : (
                    filteredCandidates.map((player) => {
                      const assignments = playerAssignmentMap.get(player.id) || [];
                      const uniqueTeamNames = Array.from(new Set(assignments.map((a) => a.teamName)));
                      const isInOtherTeams = assignments.some((a) => a.teamId !== slotModal.teamId);
                      const isSameSlot = assignments.some(
                        (a) => a.teamId === slotModal.teamId && a.slotIdx === slotModal.slotIdx
                      );
                      const shortRole = getShortRole(player.role, player.isCpt);
                      const multiStyle = getMultiHighlightStyle(player.id);

                      return (
                        <div
                          key={player.id}
                          className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                            isSameSlot
                              ? 'bg-amber-400/15 border-amber-400'
                              : multiStyle
                              ? `${multiStyle.bg} ${multiStyle.border}`
                              : 'bg-black/50 hover:bg-white/5 border-white/10 hover:border-amber-400/50'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {player.playerImg ? (
                              <img
                                src={player.playerImg}
                                alt={player.name}
                                referrerPolicy="no-referrer"
                                className="w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                                {player.name.slice(0, 2).toUpperCase()}
                              </div>
                            )}

                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-black uppercase text-white truncate">
                                  {player.name}
                                </span>
                                {uniqueTeamNames.length > 1 && multiStyle && (
                                  <span className={`text-[10px] font-black ${multiStyle.text}`}>
                                    {uniqueTeamNames.length}x
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-400 truncate">
                                <span className={getRoleColorClass(shortRole)}>{shortRole}</span>
                                <span className="mx-1.5">·</span>
                                <span>
                                  {uniqueTeamNames.length > 0
                                    ? `Em: ${uniqueTeamNames.join(', ')}`
                                    : 'Sem Time'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <div className="text-right tabular-nums hidden sm:block mr-1">
                              <div className="text-xs font-bold text-amber-300">
                                {player.kills} Abates
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {player.avgDamage} dmg médio
                              </div>
                            </div>

                            {isSameSlot ? (
                              <span className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-xs font-bold uppercase whitespace-nowrap">
                                Atual
                              </span>
                            ) : isInOtherTeams ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    assignPlayerToSlot(player.id, slotModal.teamId, slotModal.slotIdx, {
                                      mode: 'multi',
                                    });
                                    setSlotModal(null);
                                  }}
                                  title="Adicionar neste time mantendo nos outros times"
                                  className="px-3 py-1.5 rounded-lg bg-cyan-400/20 hover:bg-cyan-400 text-cyan-300 hover:text-black text-xs font-bold uppercase transition-colors whitespace-nowrap"
                                >
                                  + Multi
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    assignPlayerToSlot(player.id, slotModal.teamId, slotModal.slotIdx, {
                                      mode: 'move',
                                    });
                                    setSlotModal(null);
                                  }}
                                  title="Mover removendo dos outros times"
                                  className="px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black text-xs font-bold uppercase transition-colors whitespace-nowrap"
                                >
                                  Mover
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  assignPlayerToSlot(player.id, slotModal.teamId, slotModal.slotIdx, {
                                    mode: 'multi',
                                  });
                                  setSlotModal(null);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black text-xs font-bold uppercase transition-colors whitespace-nowrap"
                              >
                                Escolher
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })()}

      {/* MODAL 2: CREATE / EDIT TEAM */}
      {teamEditorModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-[#11131a] border border-white/15 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-lg font-black uppercase text-white">
                {teamEditorModal.mode === 'create' ? 'Criar Novo Time' : 'Editar Time'}
              </h3>
              <button
                type="button"
                onClick={() => setTeamEditorModal(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTeamModal} className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Nome do Time
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="Ex: PAIN GAMING, TEAM HAK, NOVA LINE..."
                    value={teamEditorModal.name}
                    onChange={(e) =>
                      setTeamEditorModal({ ...teamEditorModal, name: e.target.value })
                    }
                    className="w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Tag (Opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="Ex: PNG"
                    value={teamEditorModal.tag}
                    onChange={(e) =>
                      setTeamEditorModal({ ...teamEditorModal, tag: e.target.value })
                    }
                    className="w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2 text-sm text-white uppercase focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Quantidade de Slots (até 12)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setTeamEditorModal({
                          ...teamEditorModal,
                          slotCount: Math.max(1, teamEditorModal.slotCount - 1),
                        })
                      }
                      className="px-3 py-2 rounded-xl text-xs font-bold border border-white/10 bg-black/50 hover:bg-white/5 text-slate-200"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center py-2 rounded-xl text-xs font-black bg-amber-400 text-black tabular-nums">
                      {teamEditorModal.slotCount} Slots
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTeamEditorModal({
                          ...teamEditorModal,
                          slotCount: Math.min(12, teamEditorModal.slotCount + 1),
                        })
                      }
                      className="px-3 py-2 rounded-xl text-xs font-bold border border-white/10 bg-black/50 hover:bg-white/5 text-slate-200"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                    Ícone do Escudo
                  </label>
                  <div className="flex gap-1.5">
                    {(['shield', 'crown', 'flame', 'swords', 'star', 'zap'] as BadgeIconKey[]).map(
                      (iconKey) => (
                        <button
                          key={iconKey}
                          type="button"
                          onClick={() =>
                            setTeamEditorModal({ ...teamEditorModal, badgeIcon: iconKey })
                          }
                          className={`p-2 rounded-xl border transition-colors ${
                            teamEditorModal.badgeIcon === iconKey
                              ? 'bg-amber-400 text-black border-amber-400'
                              : 'bg-black/50 text-slate-300 border-white/10 hover:border-white/25'
                          }`}
                        >
                          <BadgeIconRenderer icon={iconKey} className="w-4 h-4" />
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">
                  Cor do Card
                </label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(ACCENT_STYLES) as AccentKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setTeamEditorModal({ ...teamEditorModal, accentColor: key })
                      }
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                        teamEditorModal.accentColor === key
                          ? 'border-white bg-white/10 text-white'
                          : 'border-white/10 bg-black/40 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${ACCENT_STYLES[key].swatch}`} />
                      <span>{ACCENT_STYLES[key].label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  Logo (URL opcional ou escolha abaixo)
                </label>
                <input
                  type="url"
                  placeholder="https://... (deixe vazio para usar o escudo)"
                  value={teamEditorModal.logo}
                  onChange={(e) =>
                    setTeamEditorModal({ ...teamEditorModal, logo: e.target.value })
                  }
                  className="w-full bg-black/70 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 mb-2"
                />
                {leagueLogoOptions.length > 0 && (
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                    <button
                      type="button"
                      onClick={() => setTeamEditorModal({ ...teamEditorModal, logo: '' })}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold shrink-0 ${
                        !teamEditorModal.logo
                          ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                          : 'border-white/10 bg-black/40 text-slate-400'
                      }`}
                    >
                      Sem logo
                    </button>
                    {leagueLogoOptions.map((opt) => (
                      <button
                        key={opt.name}
                        type="button"
                        onClick={() =>
                          setTeamEditorModal({ ...teamEditorModal, logo: opt.logo })
                        }
                        title={opt.name}
                        className={`w-8 h-8 rounded-lg border p-1 bg-black/60 shrink-0 flex items-center justify-center ${
                          teamEditorModal.logo === opt.logo
                            ? 'border-amber-400 ring-1 ring-amber-400'
                            : 'border-white/10 hover:border-white/30'
                        }`}
                      >
                        <img
                          src={opt.logo}
                          alt={opt.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                {teamEditorModal.mode === 'edit' && teamEditorModal.teamId ? (
                  (() => {
                    const editingTeam = teams.find((t) => t.id === teamEditorModal.teamId);
                    return editingTeam?.isCustom ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomTeam(editingTeam.id)}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold transition-colors"
                      >
                        <Trash2 size={14} />
                        <span>Excluir Time</span>
                      </button>
                    ) : (
                      <div />
                    );
                  })()
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTeamEditorModal(null)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-bold uppercase"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold uppercase"
                  >
                    <Check size={14} />
                    <span>{teamEditorModal.mode === 'create' ? 'Criar Time' : 'Salvar'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: SAVED SCENARIOS / PRESETS */}
      {presetsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
          <div className="bg-[#11131a] border border-white/15 rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black uppercase text-white">Cenários Salvos</h3>
                <p className="text-xs text-slate-400">
                  Salve diferentes simulações de elencos para comparar e tirar print depois.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPresetsModalOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSavePreset}
              className="p-4 border-b border-white/10 bg-black/30 flex gap-2"
            >
              <input
                type="text"
                required
                placeholder="Nome do cenário (ex: Janela Pós-Final v1)..."
                value={presetNameInput}
                onChange={(e) => setPresetNameInput(e.target.value)}
                className="flex-1 bg-black/70 border border-white/15 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold uppercase shrink-0"
              >
                <Save size={14} />
                <span>Salvar Atual</span>
              </button>
            </form>

            <div className="p-4 flex-1 overflow-y-auto space-y-2 custom-scrollbar">
              {savedPresets.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Nenhum cenário salvo ainda. Digite um nome acima e clique em "Salvar Atual".
                </div>
              ) : (
                savedPresets.map((preset) => (
                  <div
                    key={preset.id}
                    className="p-3 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{preset.name}</div>
                      <div className="text-[11px] text-slate-400 tabular-nums">
                        {preset.teams.length} times · {preset.savedAt}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadPreset(preset)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400 text-amber-300 hover:text-black text-xs font-bold uppercase transition-colors"
                      >
                        Carregar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePreset(preset.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
