import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  Legend,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  LabelList,
} from 'recharts';
import {
  PlayerReportData,
  TeamReportData,
  PlayerCharStatRow,
  TeamCharStatRow,
  LoadoutSnapshot,
  IndicatorDef,
  formatIndicatorValue,
  PlayerMatchReportRow,
  TeamMatchReportRow,
  PlayerMapReportBlock,
  TeamMapReportBlock,
  KillfeedReportBundle,
  ChampionshipRankRow,
} from '../utils/reportDataUtils';
import { Shield, User } from 'lucide-react';

export type DossierTheme = 'dark' | 'light';
export type DossierLayoutMode = 'pdf' | 'slides';

export type DossierSectionKey =
  | 'overview'
  | 'rankings'
  | 'characters'
  | 'killfeed'
  | 'maps'
  | 'charts'
  | 'matches';

export interface DossierSectionToggle {
  overview: boolean;
  rankings: boolean;
  characters: boolean;
  killfeed: boolean;
  maps: boolean;
  charts: boolean;
  matches: boolean;
}

export interface DossierPageDef {
  id: string;
  section: DossierSectionKey;
  title: string;
  subtitle: string;
  render: () => React.ReactNode;
}

interface Palette {
  pageBg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textSoft: string;
  accent: string;
  accentBg: string;
  gridStroke: string;
  labelHalo: string;
  tableHeadBg: string;
  rowAlt: string;
  barTrack: string;
  positive: string;
  negative: string;
}

const getPalette = (theme: DossierTheme): Palette => {
  if (theme === 'light') {
    return {
      pageBg: '#ffffff',
      surface: '#f8fafc',
      surfaceAlt: '#f1f5f9',
      border: '#e2e8f0',
      text: '#0f172a',
      textMuted: '#475569',
      textSoft: '#64748b',
      accent: '#d97706',
      accentBg: 'rgba(217,119,6,0.08)',
      gridStroke: '#e2e8f0',
      labelHalo: '#ffffff',
      tableHeadBg: '#f1f5f9',
      rowAlt: '#f8fafc',
      barTrack: '#e2e8f0',
      positive: '#15803d',
      negative: '#b91c1c',
    };
  }
  return {
    pageBg: '#0c0f16',
    surface: '#131823',
    surfaceAlt: '#1a2130',
    border: 'rgba(255,255,255,0.09)',
    text: '#f8fafc',
    textMuted: '#cbd5e1',
    textSoft: '#94a3b8',
    accent: '#f59e0b',
    accentBg: 'rgba(245,158,11,0.12)',
    gridStroke: 'rgba(255,255,255,0.08)',
    labelHalo: '#0c0f16',
    tableHeadBg: '#181f2e',
    rowAlt: 'rgba(255,255,255,0.025)',
    barTrack: 'rgba(255,255,255,0.09)',
    positive: '#4ade80',
    negative: '#f87171',
  };
};

// =========================================================================
// Safe Image with Initial Fallback (CORS-friendly for html2canvas)
// =========================================================================
const SafeImg: React.FC<{
  src?: string;
  alt: string;
  className?: string;
  fallbackText: string;
  palette: Palette;
  round?: boolean;
}> = ({ src, alt, className = 'w-6 h-6', fallbackText, palette, round = false }) => {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`${className} flex items-center justify-center shrink-0 font-bold text-[9px] select-none ${
          round ? 'rounded-full' : 'rounded'
        }`}
        style={{
          backgroundColor: palette.surfaceAlt,
          color: palette.textMuted,
          border: `1px solid ${palette.border}`,
        }}
        title={alt}
      >
        {(fallbackText || '?').slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      crossOrigin="anonymous"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} object-contain shrink-0 ${round ? 'rounded-full object-cover' : 'rounded'}`}
    />
  );
};

// Mini Loadout Icons Row (for compact tables)
const LoadoutIconsRow: React.FC<{
  loadout: LoadoutSnapshot | null;
  palette: Palette;
  compact?: boolean;
  showNames?: boolean;
}> = ({ loadout, palette, compact = false, showNames = false }) => {
  if (!loadout || (!loadout.hab1 && !loadout.hab2 && !loadout.hab3 && !loadout.hab4 && !loadout.pet && !loadout.item)) {
    return <span style={{ color: palette.textSoft }} className="text-[10px]">—</span>;
  }

  const size = compact ? 'w-4 h-4' : 'w-5 h-5';
  const items: Array<{ label: string; img?: string; isActive?: boolean }> = [
    loadout.hab1 ? { label: loadout.hab1, img: loadout.hab1Img, isActive: true } : null,
    loadout.hab2 ? { label: loadout.hab2, img: loadout.hab2Img } : null,
    loadout.hab3 ? { label: loadout.hab3, img: loadout.hab3Img } : null,
    loadout.hab4 ? { label: loadout.hab4, img: loadout.hab4Img } : null,
    loadout.pet ? { label: loadout.pet, img: loadout.petImg } : null,
    loadout.item ? { label: loadout.item, img: loadout.itemImg } : null,
  ].filter(Boolean) as Array<{ label: string; img?: string; isActive?: boolean }>;

  if (showNames) {
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9.5px] leading-tight">
        {items.map((it, i) => (
          <span key={i} className="inline-flex items-center gap-1 whitespace-nowrap">
            <SafeImg
              src={it.img}
              alt={it.label}
              fallbackText={it.label}
              palette={palette}
              className={size}
            />
            <span
              style={{
                color: it.isActive ? palette.accent : palette.textMuted,
                fontWeight: it.isActive ? 700 : 500,
              }}
            >
              {it.label}
            </span>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      {items.map((it, i) => (
        <div
          key={i}
          className="relative"
          title={it.label}
          style={
            it.isActive
              ? { outline: `1.5px solid ${palette.accent}`, borderRadius: 4 }
              : undefined
          }
        >
          <SafeImg
            src={it.img}
            alt={it.label}
            fallbackText={it.label}
            palette={palette}
            className={size}
          />
        </div>
      ))}
    </div>
  );
};

// =========================================================================
// Page Chrome Wrapper (exact A4 Landscape or 16:9 Slide dimensions)
// =========================================================================
const PageFrame: React.FC<{
  palette: Palette;
  layoutMode: DossierLayoutMode;
  entityName: string;
  entityMeta: string;
  entityImg?: string;
  entityKind: 'player' | 'team';
  pageTitle: string;
  pageSubtitle?: string;
  pageNum: number;
  totalPages: number;
  filterSummary?: string;
  children: React.ReactNode;
}> = ({
  palette,
  layoutMode,
  entityName,
  entityMeta,
  entityImg,
  entityKind,
  pageTitle,
  pageSubtitle,
  pageNum,
  totalPages,
  filterSummary,
  children,
}) => {
  const width = layoutMode === 'slides' ? 1120 : 1123;
  const height = layoutMode === 'slides' ? 630 : 794;

  return (
    <div
      className="dossier-page relative flex flex-col overflow-hidden select-text"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: palette.pageBg,
        color: palette.text,
        border: `1px solid ${palette.border}`,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Top subtle accent hairline */}
      <div
        style={{
          height: 3,
          width: '100%',
          background: `linear-gradient(90deg, ${palette.accent} 0%, #f97316 50%, transparent 100%)`,
          flexShrink: 0,
        }}
      />

      {/* Compact Running Header */}
      <div
        className="flex items-center justify-between px-7 shrink-0"
        style={{
          height: 54,
          borderBottom: `1px solid ${palette.border}`,
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {entityImg ? (
            <SafeImg
              src={entityImg}
              alt={entityName}
              fallbackText={entityName}
              palette={palette}
              className="w-8 h-8"
              round={entityKind === 'player'}
            />
          ) : (
            <div
              className="w-8 h-8 rounded flex items-center justify-center shrink-0"
              style={{ backgroundColor: palette.surfaceAlt, color: palette.accent }}
            >
              {entityKind === 'team' ? <Shield size={16} /> : <User size={16} />}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="text-[13px] font-bold tracking-wide truncate"
                style={{ fontFamily: "'Rajdhani', sans-serif", color: palette.text }}
              >
                {entityName}
              </span>
              <span style={{ color: palette.textSoft }} className="text-[11px]">·</span>
              <span className="text-[11px] truncate" style={{ color: palette.textSoft }}>
                {entityMeta}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] leading-tight">
              <span className="font-semibold" style={{ color: palette.accent }}>
                {pageTitle}
              </span>
              {pageSubtitle && (
                <>
                  <span style={{ color: palette.textSoft }}>·</span>
                  <span style={{ color: palette.textSoft }}>{pageSubtitle}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-[10px] font-semibold tracking-wider" style={{ color: palette.textSoft }}>
            FFWSBR 2026 SPLIT 2
          </div>
          {filterSummary && (
            <div className="text-[10px]" style={{ color: palette.textMuted }}>
              {filterSummary}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 px-7 py-4 overflow-hidden flex flex-col">
        {children}
      </div>

      {/* Quiet Running Footer */}
      <div
        className="flex items-center justify-between px-7 text-[10px] shrink-0"
        style={{
          height: 30,
          borderTop: `1px solid ${palette.border}`,
          color: palette.textSoft,
        }}
      >
        <span>
          {entityKind === 'player' ? 'Dossiê de Desempenho Individual' : 'Dossiê Técnico de Equipe'} · Analista Jhan Medeiros
        </span>
        <span className="tabular-nums font-medium">
          Página {pageNum} de {totalPages}
        </span>
      </div>
    </div>
  );
};

// =========================================================================
// KPI Metric Tile (flat, single elevation, tabular figures)
// =========================================================================
const KpiCell: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  palette: Palette;
  highlight?: boolean;
}> = ({ label, value, sub, palette, highlight }) => (
  <div
    className="px-3.5 py-2.5 rounded-lg"
    style={{
      backgroundColor: palette.surface,
      border: `1px solid ${palette.border}`,
    }}
  >
    <div className="text-[10px] font-medium truncate" style={{ color: palette.textSoft }}>
      {label}
    </div>
    <div
      className="text-[20px] font-bold tabular-nums leading-tight mt-0.5"
      style={{
        fontFamily: "'Rajdhani', sans-serif",
        color: highlight ? palette.accent : palette.text,
      }}
    >
      {value}
    </div>
    {sub && (
      <div className="text-[10px] tabular-nums mt-0.5 truncate" style={{ color: palette.textMuted }}>
        {sub}
      </div>
    )}
  </div>
);

// =========================================================================
// Line Chart WITH ALWAYS-VISIBLE DATA LABELS PER MATCH
// =========================================================================
const IndicatorLineChart: React.FC<{
  def: IndicatorDef;
  points: Array<{ matchLabel: string; shortLabel: string; map: string; value: number }>;
  palette: Palette;
  height: number;
}> = ({ def, points, palette, height }) => {
  const values = points.map(p => p.value);
  const sum = values.reduce((a, b) => a + b, 0);
  const avg = values.length > 0 ? sum / values.length : 0;
  const max = values.length > 0 ? Math.max(...values) : 0;
  const min = values.length > 0 ? Math.min(...values) : 0;

  const isDense = points.length > 16;
  const isVeryDense = points.length > 26;
  const labelFontSize = isVeryDense ? 8 : isDense ? 9 : 10.5;
  const tickFontSize = isVeryDense ? 7.5 : isDense ? 8.5 : 9.5;

  // Format value compactly on chart labels so dense charts don't collide
  const formatPointLabel = (val: unknown): string => {
    const n = Number(val);
    if (!Number.isFinite(n)) return '';
    if (def.isPercent) return `${(Math.round(n * 10) / 10).toFixed(0)}%`;
    if (def.key === 'pos') return `${n}º`;
    if (def.key === 'damage') {
      if (isDense && n >= 1000) return `${(n / 1000).toFixed(1)}k`;
      return Math.round(n).toLocaleString('pt-BR');
    }
    return Number.isInteger(n) ? String(n) : (Math.round(n * 10) / 10).toFixed(1);
  };

  // Compute Y domain with generous headroom for visible top labels
  const yMax = def.isInverted
    ? Math.max(12, max)
    : max === 0
    ? 4
    : Math.ceil(max * 1.24);
  const yMin = def.isInverted ? 1 : 0;

  return (
    <div
      className="flex flex-col rounded-lg px-4 py-3 h-full"
      style={{
        backgroundColor: palette.surface,
        border: `1px solid ${palette.border}`,
      }}
    >
      {/* Card Header + Quick Stats Strip */}
      <div className="flex items-center justify-between gap-4 mb-1.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-sm shrink-0"
            style={{ backgroundColor: def.color }}
          />
          <h4 className="text-[13px] font-bold truncate" style={{ color: palette.text }}>
            {def.label}
          </h4>
        </div>

        <div className="flex items-center gap-3 text-[10.5px] tabular-nums shrink-0" style={{ color: palette.textMuted }}>
          {!def.isAverageMetric && (
            <span>
              Total: <strong style={{ color: palette.text }}>{formatIndicatorValue(sum, def)}</strong>
            </span>
          )}
          <span>
            Média: <strong style={{ color: def.color }}>{formatIndicatorValue(avg, { ...def, decimals: def.decimals ?? 1 })}</strong>
          </span>
          <span>
            Máx: <strong style={{ color: def.isInverted ? palette.negative : palette.positive }}>{formatIndicatorValue(def.isInverted ? min : max, def)}</strong>
          </span>
          <span>
            Mín: <strong style={{ color: def.isInverted ? palette.positive : palette.textSoft }}>{formatIndicatorValue(def.isInverted ? max : min, def)}</strong>
          </span>
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 min-h-0 w-full" style={{ height }}>
        {points.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: palette.textSoft }}>
            Sem partidas registradas para este filtro
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={points}
              margin={{ top: 22, right: 20, left: -12, bottom: isDense ? 24 : 8 }}
            >
              <CartesianGrid stroke={palette.gridStroke} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="shortLabel"
                stroke={palette.textSoft}
                tick={{ fill: palette.textSoft, fontSize: tickFontSize }}
                angle={isDense ? -40 : 0}
                textAnchor={isDense ? 'end' : 'middle'}
                interval={0}
                height={isDense ? 38 : 22}
                tickLine={false}
                axisLine={{ stroke: palette.border }}
              />
              <YAxis
                stroke={palette.textSoft}
                tick={{ fill: palette.textSoft, fontSize: 9.5 }}
                domain={[yMin, yMax]}
                reversed={!!def.isInverted}
                allowDecimals={!!def.isPercent}
                tickLine={false}
                axisLine={false}
                width={44}
                tickFormatter={(v) =>
                  def.key === 'damage' && v >= 1000
                    ? `${(v / 1000).toFixed(1)}k`
                    : def.key === 'pos'
                    ? `${v}º`
                    : def.isPercent
                    ? `${v}%`
                    : String(v)
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: palette.pageBg,
                  border: `1px solid ${palette.border}`,
                  borderRadius: 8,
                  fontSize: 11,
                  color: palette.text,
                }}
                formatter={(val: unknown) => [formatIndicatorValue(Number(val), def), def.shortLabel]}
                labelFormatter={(label, payload) => {
                  const p = payload?.[0]?.payload;
                  return p ? `${p.matchLabel} · ${p.map}` : String(label);
                }}
              />
              <ReferenceLine
                y={avg}
                stroke={def.color}
                strokeOpacity={0.5}
                strokeDasharray="4 4"
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={def.color}
                strokeWidth={2.2}
                isAnimationActive={false}
                dot={{ r: isVeryDense ? 2.5 : 3.5, fill: def.color, stroke: palette.pageBg, strokeWidth: 1.5 }}
                activeDot={{ r: 5, fill: def.color }}
              >
                <LabelList
                  dataKey="value"
                  position={def.isInverted ? 'bottom' : 'top'}
                  offset={7}
                  formatter={formatPointLabel}
                  style={{
                    fill: palette.text,
                    fontSize: labelFontSize,
                    fontWeight: 700,
                    paintOrder: 'stroke',
                    stroke: palette.labelHalo,
                    strokeWidth: 3,
                    strokeLinejoin: 'round',
                  }}
                />
              </Line>
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

// =========================================================================
// Helper: chunk array into pages
// =========================================================================
const chunkArray = <T,>(arr: T[], size: number): T[][] => {
  if (arr.length === 0) return [];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
};

// =========================================================================
// Player Character Stats Table Component
// =========================================================================
const PlayerCharTable: React.FC<{
  title: string;
  rows: PlayerCharStatRow[];
  palette: Palette;
  isCombo?: boolean;
}> = ({ title, rows, palette, isCombo = false }) => {
  if (rows.length === 0) return null;
  const maxUses = Math.max(...rows.map(r => r.matches), 1);

  return (
    <div className="space-y-1.5">
      <h4 className="text-[11px] font-bold tracking-wide" style={{ color: palette.text }}>
        {title}
        <span className="ml-2 font-normal" style={{ color: palette.textSoft }}>
          ({rows.length})
        </span>
      </h4>
      <table className="w-full text-left border-collapse" style={{ fontSize: 10 }}>
        <thead>
          <tr
            style={{
              backgroundColor: palette.tableHeadBg,
              color: palette.textSoft,
              borderBottom: `1px solid ${palette.border}`,
            }}
          >
            <th className="py-1.5 px-2 font-semibold">{isCombo ? 'Combinação (Ativa + Passivas)' : 'Nome'}</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Q</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">% Uso</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Kills</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">K/Q</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Dano</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">D/Q</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">HS</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">% HS</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Deit.</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Ass.</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Gelo</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">G.Dest</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Rev.</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Al.Rev</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">MVP</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr
              key={r.name}
              style={{
                backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent',
                borderBottom: `1px solid ${palette.border}`,
              }}
            >
              <td className="py-1.5 px-2">
                <div className="flex items-center gap-2 min-w-0">
                  {isCombo && r.comboParts ? (
                    <LoadoutIconsRow loadout={r.comboParts} palette={palette} compact />
                  ) : (
                    <SafeImg src={r.img} alt={r.name} fallbackText={r.name} palette={palette} className="w-5 h-5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold truncate" style={{ color: palette.text }}>
                      {r.name}
                    </div>
                    <div className="h-1 rounded-full overflow-hidden mt-0.5 max-w-[120px]" style={{ backgroundColor: palette.barTrack }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, (r.matches / maxUses) * 100)}%`,
                          backgroundColor: palette.accent,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.matches}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums font-semibold" style={{ color: palette.accent }}>{r.usagePct.toFixed(0)}%</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums font-bold">{r.kills}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.avgKills.toFixed(2)}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.damage.toLocaleString('pt-BR')}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.avgDamage.toLocaleString('pt-BR')}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.hs}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.hsPct.toFixed(0)}%</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.knocks}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.assists}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.gelos}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.gelosDestruidos}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.reviveu}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.aliadosRevividos}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums font-semibold" style={{ color: r.mvp > 0 ? palette.accent : palette.textSoft }}>{r.mvp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// =========================================================================
// Team Character Stats Table Component
// =========================================================================
const TeamCharTable: React.FC<{
  title: string;
  rows: TeamCharStatRow[];
  palette: Palette;
}> = ({ title, rows, palette }) => {
  if (rows.length === 0) return null;
  const maxUses = Math.max(...rows.map(r => r.uses), 1);

  return (
    <div className="space-y-1.5">
      <h4 className="text-[11px] font-bold tracking-wide" style={{ color: palette.text }}>
        {title}
        <span className="ml-2 font-normal" style={{ color: palette.textSoft }}>
          ({rows.length})
        </span>
      </h4>
      <table className="w-full text-left border-collapse" style={{ fontSize: 10 }}>
        <thead>
          <tr
            style={{
              backgroundColor: palette.tableHeadBg,
              color: palette.textSoft,
              borderBottom: `1px solid ${palette.border}`,
            }}
          >
            <th className="py-1.5 px-2 font-semibold">Personagem / Item</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Usos</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">% Elenco</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Quedas</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">PTS</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">PTS/Q</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">PTSC</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">ABTS</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">ABT/Q</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Booyah</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Pos.Méd</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">K.Indiv.</th>
            <th className="py-1.5 px-1.5 font-semibold text-right">Dano Ind.</th>
            <th className="py-1.5 px-2 font-semibold">Quem mais usa</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, idx) => (
            <tr
              key={r.name}
              style={{
                backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent',
                borderBottom: `1px solid ${palette.border}`,
              }}
            >
              <td className="py-1.5 px-2">
                <div className="flex items-center gap-2 min-w-0">
                  <SafeImg src={r.img} alt={r.name} fallbackText={r.name} palette={palette} className="w-5 h-5" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold truncate" style={{ color: palette.text }}>
                      {r.name}
                    </div>
                    <div className="h-1 rounded-full overflow-hidden mt-0.5 max-w-[100px]" style={{ backgroundColor: palette.barTrack }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(4, (r.uses / maxUses) * 100)}%`,
                          backgroundColor: palette.accent,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-1.5 px-1.5 text-right tabular-nums font-bold">{r.uses}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums font-semibold" style={{ color: palette.accent }}>{r.usagePct.toFixed(0)}%</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.matches}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums font-bold">{r.pts}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.avgPts.toFixed(1)}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.ptsc}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.abts}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.avgAbts.toFixed(1)}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums font-semibold" style={{ color: r.booyahs > 0 ? palette.accent : palette.textSoft }}>{r.booyahs}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.avgPos > 0 ? `${r.avgPos.toFixed(1)}º` : '-'}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.playerKills}</td>
              <td className="py-1.5 px-1.5 text-right tabular-nums">{r.playerDamage.toLocaleString('pt-BR')}</td>
              <td className="py-1.5 px-2 truncate max-w-[140px]" style={{ color: palette.textMuted }}>
                {r.topUsers.slice(0, 2).map(u => `${u.name} (${u.count})`).join(', ')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// =========================================================================
// BUILD ALL DOSSIER PAGES FOR A PLAYER
// =========================================================================
// =========================================================================
// SHARED: CHAMPIONSHIP RANKINGS PAGES
// =========================================================================
const appendRankingPages = (
  pages: Array<{ id: string; section: DossierSectionKey; title: string; subtitle: string; content: React.ReactNode }>,
  rankings: ChampionshipRankRow[],
  entityKind: 'player' | 'team',
  entityName: string,
  palette: Palette,
  isSlides: boolean
) => {
  if (!rankings || rankings.length === 0) return;

  const prefix = entityKind === 'player' ? 'p' : 't';
  const top5Count = rankings.filter(r => r.rank <= 5).length;
  const top10Count = rankings.filter(r => r.rank <= 10).length;
  const bestRank = [...rankings].sort((a, b) => a.rank - b.rank)[0];

  const rowsPerPage = isSlides ? 11 : 17;
  const chunks = chunkArray(rankings, rowsPerPage);

  chunks.forEach((chunk, ci) => {
    pages.push({
      id: `${prefix}-rankings-${ci}`,
      section: 'rankings',
      title: `Classificações no Campeonato${chunks.length > 1 ? ` (${ci + 1}/${chunks.length})` : ''}`,
      subtitle: `Posição de ${entityName} em cada indicador da competição`,
      content: (
        <div className="flex flex-col gap-3 h-full">
          {ci === 0 && (
            <div className="grid grid-cols-4 gap-2.5 shrink-0">
              <KpiCell
                palette={palette}
                highlight
                label="Melhor Colocação"
                value={`#${bestRank.rank}`}
                sub={`${bestRank.metric} (${bestRank.valueDisplay})`}
              />
              <KpiCell
                palette={palette}
                label="Indicadores no Top 5"
                value={`${top5Count}`}
                sub={`de ${rankings.length} quesitos avaliados`}
              />
              <KpiCell
                palette={palette}
                label="Indicadores no Top 10"
                value={`${top10Count}`}
                sub={`${Math.round((top10Count / rankings.length) * 100)}% dos quesitos`}
              />
              <KpiCell
                palette={palette}
                label={entityKind === 'player' ? 'Total de Atletas' : 'Total de Equipes'}
                value={rankings[0].total}
                sub="Base geral do campeonato"
              />
            </div>
          )}

          <div className="flex-1 min-h-0 overflow-hidden">
            <table className="w-full text-left border-collapse" style={{ fontSize: 10 }}>
              <thead>
                <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                  <th className="py-1.5 px-2.5 font-semibold">Indicador do Campeonato</th>
                  <th className="py-1.5 px-2 font-semibold text-right">Valor</th>
                  <th className="py-1.5 px-2 font-semibold text-center">Posição</th>
                  <th className="py-1.5 px-2.5 font-semibold" style={{ width: '28%' }}>Percentil</th>
                  <th className="py-1.5 px-2 font-semibold">Líder (#1)</th>
                  <th className="py-1.5 px-2 font-semibold text-right">Marca do Líder</th>
                </tr>
              </thead>
              <tbody>
                {chunk.map((r, idx) => {
                  const isPodium = r.rank <= 3;
                  const isTop10 = r.rank <= 10;
                  const rankColor = isPodium ? palette.accent : isTop10 ? palette.positive : palette.text;
                  return (
                    <tr
                      key={r.metric}
                      style={{
                        backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent',
                        borderBottom: `1px solid ${palette.border}`,
                      }}
                    >
                      <td className="py-1.5 px-2.5 font-semibold" style={{ color: palette.text }}>{r.metric}</td>
                      <td className="py-1.5 px-2 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{r.valueDisplay}</td>
                      <td className="py-1.5 px-2 text-center tabular-nums font-bold" style={{ color: rankColor }}>
                        #{r.rank} <span className="font-normal text-[9px]" style={{ color: palette.textSoft }}>/ {r.total}</span>
                      </td>
                      <td className="py-1.5 px-2.5">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: palette.barTrack }}>
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(4, r.percentile)}%`,
                                backgroundColor: isPodium ? palette.accent : isTop10 ? palette.positive : '#64748b',
                              }}
                            />
                          </div>
                          <span className="tabular-nums text-[9.5px] w-9 text-right" style={{ color: palette.textMuted }}>
                            {r.percentile}%
                          </span>
                        </div>
                      </td>
                      <td className="py-1.5 px-2 truncate max-w-[140px]" style={{ color: palette.textMuted }}>{r.leaderName}</td>
                      <td className="py-1.5 px-2 text-right tabular-nums" style={{ color: palette.textSoft }}>{r.leaderValueDisplay}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ),
    });
  });
};

// =========================================================================
// SHARED: KILLFEED ANALYTICS PAGES
// =========================================================================
const appendKillfeedPages = (
  pages: Array<{ id: string; section: DossierSectionKey; title: string; subtitle: string; content: React.ReactNode }>,
  kf: KillfeedReportBundle,
  entityKind: 'player' | 'team',
  entityName: string,
  palette: Palette,
  isSlides: boolean
) => {
  const prefix = entityKind === 'player' ? 'p' : 't';
  const topWeaponKilled = kf.weaponsKilled[0];
  const topTypeKilled = kf.weaponTypesKilled[0];
  const topWeaponDied = kf.weaponsDiedTo[0];

  // PAGE 1: Killfeed Summary + Top Weapons Killed Chart + Weapon Types Chart
  const topWeaponsChart = kf.weaponsKilled.slice(0, 8);
  const topTypesChart = kf.weaponTypesKilled.slice(0, 8);

  pages.push({
    id: `${prefix}-kf-weapons`,
    section: 'killfeed',
    title: 'Killfeed · Armas & Tipos de Armas',
    subtitle: `Arsenal usado por ${entityName} nas eliminações`,
    content: (
      <div className="flex flex-col gap-3 h-full">
        <div className="grid grid-cols-5 gap-2.5 shrink-0">
          <KpiCell palette={palette} highlight label="Abates (Killfeed)" value={kf.totalKills} sub={`${kf.weaponsKilled.length} armas usadas`} />
          <KpiCell palette={palette} label="Mortes (Killfeed)" value={kf.totalDeaths} sub={`${kf.weaponsDiedTo.length} armas algozes`} />
          <KpiCell palette={palette} label="K/D (Killfeed)" value={kf.kd.toFixed(2)} sub={kf.totalKills >= kf.totalDeaths ? 'Saldo positivo' : 'Saldo negativo'} />
          <KpiCell palette={palette} highlight label="Arma #1 (Abates)" value={topWeaponKilled ? topWeaponKilled.name : '—'} sub={topWeaponKilled ? `${topWeaponKilled.kills} kills (${topWeaponKilled.killPct.toFixed(1)}%)` : 'Sem registros'} />
          <KpiCell palette={palette} label="Tipo #1 (Abates)" value={topTypeKilled ? topTypeKilled.tipo : '—'} sub={topTypeKilled ? `${topTypeKilled.kills} kills (${topTypeKilled.killPct.toFixed(1)}%)` : 'Sem registros'} />
        </div>

        <div className="grid grid-cols-2 gap-3 flex-1 min-h-0">
          {/* Chart: Armas que mais abateu */}
          <div className="flex flex-col p-3.5 rounded-lg min-h-0" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
            <h4 className="text-[12px] font-bold mb-1.5 shrink-0" style={{ color: palette.text }}>
              Armas que mais abateu (Top 8)
            </h4>
            <div className="flex-1 min-h-0">
              {topWeaponsChart.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs" style={{ color: palette.textSoft }}>Sem abates no Killfeed</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topWeaponsChart} layout="vertical" margin={{ top: 4, right: 44, left: 6, bottom: 4 }}>
                    <CartesianGrid stroke={palette.gridStroke} strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" hide domain={[0, Math.max(2, Math.ceil((topWeaponsChart[0]?.kills || 1) * 1.2))]} />
                    <YAxis type="category" dataKey="name" width={88} tick={{ fill: palette.textMuted, fontSize: 10, fontWeight: 600 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: palette.pageBg, border: `1px solid ${palette.border}`, borderRadius: 8, fontSize: 11, color: palette.text }}
                      formatter={(val: unknown) => [`${val} abates`, 'Kills']}
                    />
                    <Bar dataKey="kills" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                      {topWeaponsChart.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color || palette.accent} />
                      ))}
                      <LabelList
                        dataKey="kills"
                        position="right"
                        formatter={(v: unknown) => `${v}`}
                        style={{ fill: palette.text, fontSize: 10.5, fontWeight: 700 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Chart: Tipos de Armas que mais abateu */}
          <div className="flex flex-col p-3.5 rounded-lg min-h-0" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
            <h4 className="text-[12px] font-bold mb-1.5 shrink-0" style={{ color: palette.text }}>
              Tipos de Armas que mais abateu
            </h4>
            <div className="flex-1 min-h-0">
              {topTypesChart.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs" style={{ color: palette.textSoft }}>Sem abates no Killfeed</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topTypesChart} layout="vertical" margin={{ top: 4, right: 54, left: 6, bottom: 4 }}>
                    <CartesianGrid stroke={palette.gridStroke} strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" hide domain={[0, Math.max(2, Math.ceil((topTypesChart[0]?.kills || 1) * 1.25))]} />
                    <YAxis type="category" dataKey="tipo" width={92} tick={{ fill: palette.textMuted, fontSize: 10, fontWeight: 600 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: palette.pageBg, border: `1px solid ${palette.border}`, borderRadius: 8, fontSize: 11, color: palette.text }}
                      formatter={(val: unknown) => [`${val} abates`, 'Kills']}
                    />
                    <Bar dataKey="kills" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                      {topTypesChart.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color || palette.accent} />
                      ))}
                      <LabelList
                        dataKey="kills"
                        position="right"
                        formatter={(v: unknown) => {
                          const n = Number(v);
                          const pct = kf.totalKills > 0 ? Math.round((n / kf.totalKills) * 100) : 0;
                          return `${n} (${pct}%)`;
                        }}
                        style={{ fill: palette.text, fontSize: 10, fontWeight: 700 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Compact table of weapon types */}
        <div className="shrink-0">
          <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-1 px-2">Tipo de Arma</th>
                <th className="py-1 px-2 text-right">Abates</th>
                <th className="py-1 px-2 text-right">% Abates</th>
                <th className="py-1 px-2 text-right">Mortes</th>
                <th className="py-1 px-2 text-right">% Mortes</th>
                <th className="py-1 px-2">Principais Armas do Tipo</th>
              </tr>
            </thead>
            <tbody>
              {kf.weaponTypesKilled.slice(0, isSlides ? 5 : 7).map((t, idx) => (
                <tr key={t.tipo} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                  <td className="py-1 px-2 font-bold">
                    <span className="inline-block w-2 h-2 rounded-sm mr-1.5" style={{ backgroundColor: t.color }} />
                    {t.label}
                  </td>
                  <td className="py-1 px-2 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{t.kills}</td>
                  <td className="py-1 px-2 text-right tabular-nums">{t.killPct.toFixed(1)}%</td>
                  <td className="py-1 px-2 text-right tabular-nums" style={{ color: palette.negative }}>{t.deaths}</td>
                  <td className="py-1 px-2 text-right tabular-nums">{t.deathPct.toFixed(1)}%</td>
                  <td className="py-1 px-2 truncate max-w-[260px]" style={{ color: palette.textMuted }}>{t.topWeapons}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    ),
  });

  // PAGE 2: Ranking de armas que mais morreu + Ranking completo de armas e abates com cada
  const matrixPerPage = isSlides ? 11 : 15;
  const matrixChunks = chunkArray(kf.allWeaponsMatrix, matrixPerPage);
  const diedList = kf.weaponsDiedTo.slice(0, isSlides ? 10 : 14);

  pages.push({
    id: `${prefix}-kf-weapon-rank-died`,
    section: 'killfeed',
    title: 'Killfeed · Ranking de Armas (Abates x Mortes)',
    subtitle: `Armas que mais morreu (Top: ${topWeaponDied ? `${topWeaponDied.name} - ${topWeaponDied.deaths}x` : '—'}) e ranking completo`,
    content: (
      <div className="grid grid-cols-2 gap-4 h-full">
        {/* Left: Ranking de armas e abates com cada */}
        <div className="flex flex-col min-h-0">
          <h4 className="text-[11.5px] font-bold mb-1.5 shrink-0" style={{ color: palette.text }}>
            Ranking de Armas e Abates com Cada ({kf.weaponsKilled.length})
          </h4>
          <div className="flex-1 min-h-0 overflow-hidden">
            <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
              <thead>
                <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                  <th className="py-1.5 px-1.5">#</th>
                  <th className="py-1.5 px-1.5">Arma</th>
                  <th className="py-1.5 px-1.5">Tipo</th>
                  <th className="py-1.5 px-1.5 text-right">Abates</th>
                  <th className="py-1.5 px-1.5 text-right">%</th>
                  <th className="py-1.5 px-1.5 text-right">Mortes</th>
                </tr>
              </thead>
              <tbody>
                {(kf.weaponsKilled.slice(0, isSlides ? 11 : 16)).map((w, idx) => (
                  <tr key={w.name} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                    <td className="py-1 px-1.5 tabular-nums" style={{ color: palette.textSoft }}>{idx + 1}</td>
                    <td className="py-1 px-1.5">
                      <div className="flex items-center gap-1.5">
                        <SafeImg src={w.img} alt={w.name} fallbackText={w.name} palette={palette} className="w-7 h-4" />
                        <span className="font-semibold truncate max-w-[105px]">{w.name}</span>
                      </div>
                    </td>
                    <td className="py-1 px-1.5 text-[8.5px]" style={{ color: w.color }}>{w.tipo}</td>
                    <td className="py-1 px-1.5 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{w.kills}</td>
                    <td className="py-1 px-1.5 text-right tabular-nums">{w.killPct.toFixed(1)}%</td>
                    <td className="py-1 px-1.5 text-right tabular-nums" style={{ color: w.deaths > 0 ? palette.negative : palette.textSoft }}>{w.deaths}</td>
                  </tr>
                ))}
                {kf.weaponsKilled.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-xs" style={{ color: palette.textSoft }}>Sem abates registrados</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Ranking de armas que mais morreu */}
        <div className="flex flex-col min-h-0">
          <h4 className="text-[11.5px] font-bold mb-1.5 shrink-0" style={{ color: palette.text }}>
            Ranking de Armas que Mais Morreu ({kf.weaponsDiedTo.length})
          </h4>
          <div className="flex-1 min-h-0 overflow-hidden">
            <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
              <thead>
                <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                  <th className="py-1.5 px-1.5">#</th>
                  <th className="py-1.5 px-1.5">Arma</th>
                  <th className="py-1.5 px-1.5">Tipo</th>
                  <th className="py-1.5 px-1.5 text-right">Mortes</th>
                  <th className="py-1.5 px-1.5 text-right">%</th>
                  <th className="py-1.5 px-1.5 text-right">Abates</th>
                </tr>
              </thead>
              <tbody>
                {diedList.map((w, idx) => (
                  <tr key={w.name} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                    <td className="py-1 px-1.5 tabular-nums" style={{ color: palette.textSoft }}>{idx + 1}</td>
                    <td className="py-1 px-1.5">
                      <div className="flex items-center gap-1.5">
                        <SafeImg src={w.img} alt={w.name} fallbackText={w.name} palette={palette} className="w-7 h-4" />
                        <span className="font-semibold truncate max-w-[105px]">{w.name}</span>
                      </div>
                    </td>
                    <td className="py-1 px-1.5 text-[8.5px]" style={{ color: w.color }}>{w.tipo}</td>
                    <td className="py-1 px-1.5 text-right tabular-nums font-bold" style={{ color: palette.negative }}>{w.deaths}</td>
                    <td className="py-1 px-1.5 text-right tabular-nums">{w.deathPct.toFixed(1)}%</td>
                    <td className="py-1 px-1.5 text-right tabular-nums" style={{ color: w.kills > 0 ? palette.accent : palette.textSoft }}>{w.kills}</td>
                  </tr>
                ))}
                {diedList.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-xs" style={{ color: palette.textSoft }}>Sem mortes registradas</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    ),
  });

  // Extra matrix pages if there are more weapons beyond the top summary
  if (kf.allWeaponsMatrix.length > (isSlides ? 11 : 16)) {
    matrixChunks.slice(1).forEach((chunk, ci) => {
      pages.push({
        id: `${prefix}-kf-matrix-${ci}`,
        section: 'killfeed',
        title: `Killfeed · Lista Completa de Armas (cont. ${ci + 2})`,
        subtitle: 'Abates e mortes por arma',
        content: (
          <table className="w-full text-left border-collapse" style={{ fontSize: 10 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-1.5 px-2">Arma</th>
                <th className="py-1.5 px-2">Tipo</th>
                <th className="py-1.5 px-2 text-right">Abates</th>
                <th className="py-1.5 px-2 text-right">% Abates</th>
                <th className="py-1.5 px-2 text-right">Mortes</th>
                <th className="py-1.5 px-2 text-right">% Mortes</th>
                <th className="py-1.5 px-2 text-right">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {chunk.map((w, idx) => (
                <tr key={w.name} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                  <td className="py-1.5 px-2">
                    <div className="flex items-center gap-2">
                      <SafeImg src={w.img} alt={w.name} fallbackText={w.name} palette={palette} className="w-8 h-4" />
                      <span className="font-semibold">{w.name}</span>
                    </div>
                  </td>
                  <td className="py-1.5 px-2" style={{ color: w.color }}>{w.tipo}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{w.kills}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums">{w.killPct.toFixed(1)}%</td>
                  <td className="py-1.5 px-2 text-right tabular-nums" style={{ color: palette.negative }}>{w.deaths}</td>
                  <td className="py-1.5 px-2 text-right tabular-nums">{w.deathPct.toFixed(1)}%</td>
                  <td className="py-1.5 px-2 text-right tabular-nums font-semibold" style={{ color: w.kills - w.deaths >= 0 ? palette.positive : palette.negative }}>
                    {w.kills - w.deaths >= 0 ? `+${w.kills - w.deaths}` : w.kills - w.deaths}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ),
      });
    });
  }

  // PAGE 3: Jogadores que mais abateu vs Jogadores que mais matou o selecionado
  const oppMax = isSlides ? 10 : 14;
  pages.push({
    id: `${prefix}-kf-opponents`,
    section: 'killfeed',
    title: 'Killfeed · Vítimas & Algozes',
    subtitle: 'Jogadores que mais abateu e jogadores que mais eliminaram',
    content: (
      <div className="grid grid-cols-2 gap-4 h-full">
        {/* Top Victims */}
        <div className="flex flex-col min-h-0">
          <h4 className="text-[12px] font-bold mb-1.5 shrink-0" style={{ color: palette.positive }}>
            Jogadores que Mais Abateu ({kf.topVictims.length} diferentes)
          </h4>
          <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-1.5 px-1.5">#</th>
                <th className="py-1.5 px-1.5">Vítima</th>
                <th className="py-1.5 px-1.5">Equipe</th>
                <th className="py-1.5 px-1.5 text-right">Abates</th>
                <th className="py-1.5 px-1.5 text-right">%</th>
                <th className="py-1.5 px-1.5">Arma principal</th>
              </tr>
            </thead>
            <tbody>
              {kf.topVictims.slice(0, oppMax).map((v, idx) => (
                <tr key={v.name} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                  <td className="py-1 px-1.5 tabular-nums" style={{ color: palette.textSoft }}>{idx + 1}</td>
                  <td className="py-1 px-1.5">
                    <div className="flex items-center gap-1.5">
                      <SafeImg src={v.img} alt={v.name} fallbackText={v.name} palette={palette} className="w-5 h-5" round />
                      <span className="font-bold truncate max-w-[95px]">{v.name}</span>
                    </div>
                  </td>
                  <td className="py-1 px-1.5">
                    <div className="flex items-center gap-1 text-[8.5px]" style={{ color: palette.textMuted }}>
                      {v.teamImg && <SafeImg src={v.teamImg} alt={v.team} fallbackText={v.team} palette={palette} className="w-3.5 h-3.5" />}
                      <span className="truncate max-w-[65px]">{v.team}</span>
                    </div>
                  </td>
                  <td className="py-1 px-1.5 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{v.count}</td>
                  <td className="py-1 px-1.5 text-right tabular-nums">{v.pct.toFixed(1)}%</td>
                  <td className="py-1 px-1.5 truncate max-w-[85px]" style={{ color: palette.textMuted }}>{v.topWeapon}</td>
                </tr>
              ))}
              {kf.topVictims.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-xs" style={{ color: palette.textSoft }}>Sem vítimas registradas</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Top Killers (Algozes) */}
        <div className="flex flex-col min-h-0">
          <h4 className="text-[12px] font-bold mb-1.5 shrink-0" style={{ color: palette.negative }}>
            Jogadores que Mais Mataram {entityKind === 'player' ? 'o Atleta' : 'a Equipe'} ({kf.topKillers.length} diferentes)
          </h4>
          <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-1.5 px-1.5">#</th>
                <th className="py-1.5 px-1.5">Algoz</th>
                <th className="py-1.5 px-1.5">Equipe</th>
                <th className="py-1.5 px-1.5 text-right">Mortes</th>
                <th className="py-1.5 px-1.5 text-right">%</th>
                <th className="py-1.5 px-1.5">Arma principal</th>
              </tr>
            </thead>
            <tbody>
              {kf.topKillers.slice(0, oppMax).map((k, idx) => (
                <tr key={k.name} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                  <td className="py-1 px-1.5 tabular-nums" style={{ color: palette.textSoft }}>{idx + 1}</td>
                  <td className="py-1 px-1.5">
                    <div className="flex items-center gap-1.5">
                      <SafeImg src={k.img} alt={k.name} fallbackText={k.name} palette={palette} className="w-5 h-5" round />
                      <span className="font-bold truncate max-w-[95px]">{k.name}</span>
                    </div>
                  </td>
                  <td className="py-1 px-1.5">
                    <div className="flex items-center gap-1 text-[8.5px]" style={{ color: palette.textMuted }}>
                      {k.teamImg && <SafeImg src={k.teamImg} alt={k.team} fallbackText={k.team} palette={palette} className="w-3.5 h-3.5" />}
                      <span className="truncate max-w-[65px]">{k.team}</span>
                    </div>
                  </td>
                  <td className="py-1 px-1.5 text-right tabular-nums font-bold" style={{ color: palette.negative }}>{k.count}</td>
                  <td className="py-1 px-1.5 text-right tabular-nums">{k.pct.toFixed(1)}%</td>
                  <td className="py-1 px-1.5 truncate max-w-[85px]" style={{ color: palette.textMuted }}>{k.topWeapon}</td>
                </tr>
              ))}
              {kf.topKillers.length === 0 && (
                <tr><td colSpan={6} className="py-6 text-center text-xs" style={{ color: palette.textSoft }}>Sem algozes registrados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    ),
  });

  // PAGE 4: Abates & Mortes em cada Safe
  const maxSafeVal = Math.max(2, ...kf.safeStats.flatMap(s => [s.kills, s.deaths]));
  pages.push({
    id: `${prefix}-kf-safes`,
    section: 'killfeed',
    title: 'Killfeed · Abates & Mortes por Safe',
    subtitle: 'Desempenho em combate por fase de fechamento',
    content: (
      <div className="flex flex-col gap-3 h-full">
        {/* Safe quick strip */}
        <div className="grid grid-cols-6 gap-2 shrink-0">
          {kf.safeStats.slice(0, 6).map(s => (
            <div key={s.safe} className="p-2.5 rounded-lg" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold" style={{ fontFamily: "'Rajdhani', sans-serif", color: palette.text }}>{s.safe}</span>
                {s.img && <SafeImg src={s.img} alt={s.safe} fallbackText={s.safe} palette={palette} className="w-4 h-4" />}
              </div>
              <div className="flex items-baseline justify-between text-[10px] tabular-nums">
                <span style={{ color: palette.positive }}><strong>{s.kills}</strong> K</span>
                <span style={{ color: palette.negative }}><strong>{s.deaths}</strong> M</span>
              </div>
              <div className="text-[9px] tabular-nums mt-0.5" style={{ color: palette.textSoft }}>
                K/D {s.kd.toFixed(2)} · {s.killPct.toFixed(0)}%K
              </div>
            </div>
          ))}
        </div>

        {/* Grouped Bar Chart with always-visible labels */}
        <div className="flex-1 min-h-0 p-3.5 rounded-lg flex flex-col" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
          <h4 className="text-[12px] font-bold mb-1 shrink-0" style={{ color: palette.text }}>
            Comparativo Abates vs Mortes por Safe
          </h4>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kf.safeStats} margin={{ top: 24, right: 20, left: -10, bottom: 6 }}>
                <CartesianGrid stroke={palette.gridStroke} strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="safe" stroke={palette.textSoft} tick={{ fill: palette.textMuted, fontSize: 11, fontWeight: 600 }} tickLine={false} axisLine={{ stroke: palette.border }} />
                <YAxis stroke={palette.textSoft} tick={{ fill: palette.textSoft, fontSize: 10 }} domain={[0, Math.ceil(maxSafeVal * 1.25)]} allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: palette.pageBg, border: `1px solid ${palette.border}`, borderRadius: 8, fontSize: 11, color: palette.text }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar name="Abates" dataKey="kills" fill="#22c55e" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  <LabelList dataKey="kills" position="top" offset={6} style={{ fill: palette.text, fontSize: 10.5, fontWeight: 700 }} />
                </Bar>
                <Bar name="Mortes" dataKey="deaths" fill="#ef4444" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                  <LabelList dataKey="deaths" position="top" offset={6} style={{ fill: palette.text, fontSize: 10.5, fontWeight: 700 }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Detailed Table per Safe */}
        <div className="shrink-0">
          <table className="w-full text-left border-collapse" style={{ fontSize: 10 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-1.5 px-2.5">Fase / Safe</th>
                <th className="py-1.5 px-2 text-right">Abates</th>
                <th className="py-1.5 px-2 text-right">% dos Abates</th>
                <th className="py-1.5 px-2 text-right">Mortes</th>
                <th className="py-1.5 px-2 text-right">% das Mortes</th>
                <th className="py-1.5 px-2 text-right">Saldo (K - M)</th>
                <th className="py-1.5 px-2 text-right">K/D na Safe</th>
              </tr>
            </thead>
            <tbody>
              {kf.safeStats.map((s, idx) => {
                const diff = s.kills - s.deaths;
                return (
                  <tr key={s.safe} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                    <td className="py-1.5 px-2.5 font-bold">{s.safe}</td>
                    <td className="py-1.5 px-2 text-right tabular-nums font-bold" style={{ color: palette.positive }}>{s.kills}</td>
                    <td className="py-1.5 px-2 text-right tabular-nums">{s.killPct.toFixed(1)}%</td>
                    <td className="py-1.5 px-2 text-right tabular-nums font-bold" style={{ color: palette.negative }}>{s.deaths}</td>
                    <td className="py-1.5 px-2 text-right tabular-nums">{s.deathPct.toFixed(1)}%</td>
                    <td className="py-1.5 px-2 text-right tabular-nums font-semibold" style={{ color: diff >= 0 ? palette.positive : palette.negative }}>
                      {diff >= 0 ? `+${diff}` : diff}
                    </td>
                    <td className="py-1.5 px-2 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{s.kd.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    ),
  });

  // PAGE 5+: Event Log (capped to latest 60 events so team PDFs stay crisp and fast)
  if (kf.events.length > 0) {
    const logSlice = kf.events.slice(-60);
    const eventsPerPage = isSlides ? 11 : 17;
    const evChunks = chunkArray(logSlice, eventsPerPage);
    evChunks.forEach((chunk, ci) => {
      pages.push({
        id: `${prefix}-kf-log-${ci}`,
        section: 'killfeed',
        title: `Killfeed · Registro de Eventos (${ci + 1}/${evChunks.length})`,
        subtitle: kf.events.length > 60 ? `Últimos 60 de ${kf.events.length} eventos registrados` : `${kf.events.length} eventos registrados`,
        content: (
          <table className="w-full text-left border-collapse" style={{ fontSize: 9.2 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-1.5 px-1.5">Partida</th>
                <th className="py-1.5 px-1.5">Mapa</th>
                <th className="py-1.5 px-1.5">Safe</th>
                <th className="py-1.5 px-1.5">Tempo</th>
                <th className="py-1.5 px-1.5">Evento</th>
                <th className="py-1.5 px-1.5">Atacante</th>
                <th className="py-1.5 px-1.5">Arma</th>
                <th className="py-1.5 px-1.5">Vítima</th>
              </tr>
            </thead>
            <tbody>
              {chunk.map((ev, idx) => (
                <tr key={idx} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                  <td className="py-1 px-1.5 font-semibold whitespace-nowrap">{ev.matchLabel}</td>
                  <td className="py-1 px-1.5 truncate max-w-[75px]">{ev.map}</td>
                  <td className="py-1 px-1.5 whitespace-nowrap" style={{ color: palette.textMuted }}>{ev.safe}</td>
                  <td className="py-1 px-1.5 tabular-nums whitespace-nowrap" style={{ color: palette.textSoft }}>{ev.tempo || '—'}</td>
                  <td className="py-1 px-1.5 font-bold whitespace-nowrap" style={{ color: ev.isKillByTarget ? palette.positive : palette.negative }}>
                    {ev.isKillByTarget ? 'Abate' : 'Morte'}
                  </td>
                  <td className="py-1 px-1.5 truncate max-w-[130px]">
                    <span className="font-semibold">{ev.killer}</span>
                    {ev.killerTeam && <span className="text-[8.5px] ml-1" style={{ color: palette.textSoft }}>({ev.killerTeam})</span>}
                  </td>
                  <td className="py-1 px-1.5">
                    <div className="flex items-center gap-1.5">
                      <SafeImg src={ev.weaponImg} alt={ev.weapon} fallbackText={ev.weapon} palette={palette} className="w-6 h-3.5" />
                      <span className="truncate max-w-[80px]">{ev.weapon}</span>
                    </div>
                  </td>
                  <td className="py-1 px-1.5 truncate max-w-[130px]">
                    <span className="font-semibold">{ev.victim}</span>
                    {ev.victimTeam && <span className="text-[8.5px] ml-1" style={{ color: palette.textSoft }}>({ev.victimTeam})</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ),
      });
    });
  }
};

export const buildPlayerDossierPages = (
  report: PlayerReportData,
  options: {
    theme: DossierTheme;
    layoutMode: DossierLayoutMode;
    sections: DossierSectionToggle;
    filterSummary?: string;
  }
): DossierPageDef[] => {
  const { theme, layoutMode, sections, filterSummary } = options;
  const palette = getPalette(theme);
  const isSlides = layoutMode === 'slides';
  const pages: Array<{ id: string; section: DossierSectionKey; title: string; subtitle: string; content: React.ReactNode }> = [];

  const meta = `${report.team} · ${report.funcao} · #${report.rank} Geral em Abates`;

  // 1. OVERVIEW / COVER
  if (sections.overview) {
    const s = report.summary;
    pages.push({
      id: 'p-overview',
      section: 'overview',
      title: 'Estatísticas Gerais',
      subtitle: 'Resumo completo do desempenho',
      content: (
        <div className="flex flex-col justify-between h-full gap-4">
          {/* Identity Hero */}
          <div
            className="flex items-center justify-between gap-6 p-5 rounded-xl"
            style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}
          >
            <div className="flex items-center gap-5 min-w-0">
              <SafeImg
                src={report.img}
                alt={report.name}
                fallbackText={report.name}
                palette={palette}
                className={isSlides ? 'w-24 h-24' : 'w-28 h-28'}
                round
              />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-wider" style={{ color: palette.accent }}>
                  Relatório Individual de Performance
                </div>
                <h1
                  className="font-bold tracking-tight leading-none mt-1 truncate"
                  style={{
                    fontFamily: "'Rajdhani', sans-serif",
                    fontSize: isSlides ? 38 : 44,
                    color: palette.text,
                  }}
                >
                  {report.name}
                </h1>
                <div className="flex items-center gap-2 mt-2 text-[12px]" style={{ color: palette.textMuted }}>
                  {report.teamImg && (
                    <SafeImg src={report.teamImg} alt={report.team} fallbackText={report.team} palette={palette} className="w-5 h-5" />
                  )}
                  <span className="font-semibold" style={{ color: palette.text }}>{report.team}</span>
                  <span>·</span>
                  <span>{report.funcao}</span>
                  <span>·</span>
                  <span>{s.matches} partidas analisadas</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] font-medium" style={{ color: palette.textSoft }}>
                Ranking de Abates
              </div>
              <div
                className="text-4xl font-bold tabular-nums leading-none mt-1"
                style={{ fontFamily: "'Rajdhani', sans-serif", color: palette.accent }}
              >
                #{report.rank}
              </div>
              <div className="text-[10px] mt-1" style={{ color: palette.textSoft }}>
                de {report.totalPlayers} atletas
              </div>
            </div>
          </div>

          {/* Full KPI Grid */}
          <div className="grid grid-cols-4 gap-3">
            <KpiCell palette={palette} highlight label="Abates Totais" value={s.kills} sub={`Média ${s.avgKills}/queda · Recorde ${s.maxKills}`} />
            <KpiCell palette={palette} highlight label="Dano Total" value={s.damage.toLocaleString('pt-BR')} sub={`Média ${s.avgDamage.toLocaleString('pt-BR')}/queda · Máx ${s.maxDamage.toLocaleString('pt-BR')}`} />
            <KpiCell palette={palette} label="Headshots (HS)" value={s.hs} sub={`Taxa de HS: ${s.hsPct.toFixed(1)}%`} />
            <KpiCell palette={palette} label="Participação no Time" value={`${s.teamKillShare.toFixed(1)}%`} sub={`${s.kills} de ${s.teamTotalKills} abates da equipe`} />
            <KpiCell palette={palette} label="Deitados (Knocks)" value={s.knocks} sub={`Média ${s.avgKnocks}/queda`} />
            <KpiCell palette={palette} label="Assistências" value={s.assists} sub={`Média ${s.avgAssists}/queda`} />
            <KpiCell palette={palette} label="Gelos Usados" value={s.gelos} sub={`Média ${s.avgGelos}/queda`} />
            <KpiCell palette={palette} label="Gelos Destruídos" value={s.gelosDestruidos} sub={`Média ${s.avgGelosDestruidos}/queda`} />
            <KpiCell palette={palette} label="Reviveu" value={s.reviveu} sub="Ações registradas" />
            <KpiCell palette={palette} label="Aliados Revividos" value={s.aliadosRevividos} sub="Total no período" />
            <KpiCell palette={palette} highlight label="MVPs" value={s.mvp} sub="Prêmios individuais" />
            <KpiCell palette={palette} label="Partidas Zeradas" value={s.zeroKillMatches} sub={`${s.zeroKillPct.toFixed(1)}% sem abate`} />
          </div>

          {/* Mini Summary Footer: Top Active + Best Map */}
          <div className="grid grid-cols-2 gap-3">
            <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
              <div className="text-[10px] font-semibold" style={{ color: palette.textSoft }}>
                Personagem Ativo Principal
              </div>
              {report.characters.actives[0] ? (
                <div className="flex items-center justify-between mt-1.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SafeImg src={report.characters.actives[0].img} alt={report.characters.actives[0].name} fallbackText={report.characters.actives[0].name} palette={palette} className="w-8 h-8" />
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate" style={{ color: palette.text }}>{report.characters.actives[0].name}</div>
                      <div className="text-[10px] tabular-nums" style={{ color: palette.textMuted }}>
                        {report.characters.actives[0].matches} quedas ({report.characters.actives[0].usagePct.toFixed(0)}%) · {report.characters.actives[0].kills} kills · {report.characters.actives[0].avgDamage.toLocaleString('pt-BR')} dano/q
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-xs mt-1" style={{ color: palette.textSoft }}>Sem registros de loadout</div>
              )}
            </div>

            <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
              <div className="text-[10px] font-semibold" style={{ color: palette.textSoft }}>
                Mapa de Maior Produção
              </div>
              {report.maps[0] ? (() => {
                const best = [...report.maps].sort((a, b) => b.avgKills - a.avgKills || b.kills - a.kills)[0];
                return (
                  <div className="mt-1.5">
                    <div className="text-sm font-bold" style={{ color: palette.text }}>{best.map}</div>
                    <div className="text-[10px] tabular-nums" style={{ color: palette.textMuted }}>
                      {best.matchesCount} quedas · {best.kills} kills ({best.avgKills.toFixed(2)}/q) · {best.avgDamage.toLocaleString('pt-BR')} dano/q · {best.hsPct.toFixed(1)}% HS
                    </div>
                  </div>
                );
              })() : (
                <div className="text-xs mt-1" style={{ color: palette.textSoft }}>Sem dados de mapa</div>
              )}
            </div>
          </div>
        </div>
      ),
    });
  }

  // 2. MOST USED CHARACTERS WITH ALL STATS
  if (sections.characters) {
    const activeChunks = chunkArray(report.characters.actives, isSlides ? 8 : 11);
    const passiveChunks = chunkArray(report.characters.passives, isSlides ? 8 : 11);

    if (activeChunks.length > 0) {
      activeChunks.forEach((chunk, ci) => {
        pages.push({
          id: `p-char-act-${ci}`,
          section: 'characters',
          title: 'Personagens Mais Usados · Ativas',
          subtitle: activeChunks.length > 1 ? `Parte ${ci + 1}/${activeChunks.length}` : 'Todas as estatísticas por habilidade ativa',
          content: (
            <div className="space-y-4">
              <div className="text-[11px]" style={{ color: palette.textMuted }}>
                Base: {report.characters.totalLoadoutMatches} partida(s) com registro de personagens. Estatísticas acumuladas e médias nas quedas em que cada habilidade ativa foi equipada.
              </div>
              <PlayerCharTable title="Habilidades Ativas (Hab 1)" rows={chunk} palette={palette} />
              {ci === 0 && report.characters.combos.length > 0 && !isSlides && (
                <div className="pt-2">
                  <PlayerCharTable
                    title="Principais Combinações Completas (Top 6)"
                    rows={report.characters.combos.slice(0, 6)}
                    palette={palette}
                    isCombo
                  />
                </div>
              )}
            </div>
          ),
        });
      });
    }

    if (passiveChunks.length > 0) {
      passiveChunks.forEach((chunk, ci) => {
        const showPetsItems = ci === passiveChunks.length - 1 && (report.characters.pets.length > 0 || report.characters.items.length > 0) && chunk.length <= (isSlides ? 5 : 7);
        pages.push({
          id: `p-char-pas-${ci}`,
          section: 'characters',
          title: 'Personagens Mais Usados · Passivas',
          subtitle: passiveChunks.length > 1 ? `Parte ${ci + 1}/${passiveChunks.length}` : 'Desempenho completo por habilidade passiva',
          content: (
            <div className="space-y-4">
              <PlayerCharTable title="Habilidades Passivas (Hab 2, Hab 3 e Hab 4)" rows={chunk} palette={palette} />
              {showPetsItems && (
                <div className="grid grid-cols-1 gap-3 pt-1">
                  <PlayerCharTable title="Pets Mais Usados" rows={report.characters.pets.slice(0, 4)} palette={palette} />
                  <PlayerCharTable title="Itens / Carregamentos Mais Usados" rows={report.characters.items.slice(0, 4)} palette={palette} />
                </div>
              )}
            </div>
          ),
        });
      });

      const lastChunk = passiveChunks[passiveChunks.length - 1];
      const alreadyShown = lastChunk.length <= (isSlides ? 5 : 7);
      if (!alreadyShown && (report.characters.pets.length > 0 || report.characters.items.length > 0)) {
        pages.push({
          id: 'p-char-pet-item',
          section: 'characters',
          title: 'Pets, Itens & Combinações',
          subtitle: 'Estatísticas completas de suporte',
          content: (
            <div className="space-y-4">
              <PlayerCharTable title="Pets Mais Usados" rows={report.characters.pets.slice(0, isSlides ? 4 : 6)} palette={palette} />
              <PlayerCharTable title="Itens / Carregamentos Mais Usados" rows={report.characters.items.slice(0, isSlides ? 4 : 6)} palette={palette} />
            </div>
          ),
        });
      }
    }

    if (isSlides && report.characters.combos.length > 0) {
      pages.push({
        id: 'p-char-combos',
        section: 'characters',
        title: 'Combinações Completas (Loadouts)',
        subtitle: 'Ativa + 3 Passivas com todas as estatísticas',
        content: (
          <PlayerCharTable
            title="Top Combinações Utilizadas"
            rows={report.characters.combos.slice(0, 8)}
            palette={palette}
            isCombo
          />
        ),
      });
    }
  }

  // 3. MAP PERFORMANCE + CHARACTERS + MATCHES ON THAT MAP
  if (sections.maps && report.maps.length > 0) {
    // Summary table across all maps first
    pages.push({
      id: 'p-maps-overview',
      section: 'maps',
      title: 'Desempenho por Mapa · Comparativo',
      subtitle: 'Resumo consolidado de todos os mapas',
      content: (
        <div className="space-y-4">
          <table className="w-full text-left border-collapse" style={{ fontSize: 10.5 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-2 px-2.5 font-semibold">Mapa</th>
                <th className="py-2 px-1.5 font-semibold text-right">Quedas</th>
                <th className="py-2 px-1.5 font-semibold text-right">Abates</th>
                <th className="py-2 px-1.5 font-semibold text-right">K/Q</th>
                <th className="py-2 px-1.5 font-semibold text-right">Dano</th>
                <th className="py-2 px-1.5 font-semibold text-right">D/Q</th>
                <th className="py-2 px-1.5 font-semibold text-right">HS</th>
                <th className="py-2 px-1.5 font-semibold text-right">% HS</th>
                <th className="py-2 px-1.5 font-semibold text-right">Deit.</th>
                <th className="py-2 px-1.5 font-semibold text-right">Ass.</th>
                <th className="py-2 px-1.5 font-semibold text-right">Gelo</th>
                <th className="py-2 px-1.5 font-semibold text-right">G.Dest</th>
                <th className="py-2 px-1.5 font-semibold text-right">Rev.</th>
                <th className="py-2 px-1.5 font-semibold text-right">MVP</th>
                <th className="py-2 px-2 font-semibold">Ativa Principal</th>
              </tr>
            </thead>
            <tbody>
              {report.maps.map((m, idx) => (
                <tr key={m.map} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                  <td className="py-2 px-2.5 font-bold" style={{ color: palette.text }}>{m.map}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.matchesCount}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{m.kills}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.avgKills.toFixed(2)}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.damage.toLocaleString('pt-BR')}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.avgDamage.toLocaleString('pt-BR')}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.hs}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.hsPct.toFixed(1)}%</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.knocks}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.assists}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.gelos}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.gelosDestruidos}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.reviveu}</td>
                  <td className="py-2 px-1.5 text-right tabular-nums">{m.mvp}</td>
                  <td className="py-2 px-2">
                    {m.actives[0] ? (
                      <div className="flex items-center gap-1.5">
                        <SafeImg src={m.actives[0].img} alt={m.actives[0].name} fallbackText={m.actives[0].name} palette={palette} className="w-4 h-4" />
                        <span className="truncate max-w-[100px]">{m.actives[0].name} ({m.actives[0].usagePct.toFixed(0)}%)</span>
                      </div>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Per-map cards summary */}
          <div className="grid grid-cols-3 gap-3 pt-1">
            {report.maps.slice(0, 6).map(m => (
              <div key={m.map} className="p-3 rounded-lg space-y-1.5" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px] font-bold" style={{ fontFamily: "'Rajdhani', sans-serif", color: palette.text }}>{m.map}</span>
                  <span className="text-[10px] tabular-nums" style={{ color: palette.textSoft }}>{m.matchesCount} quedas</span>
                </div>
                <div className="flex items-center gap-3 text-[10.5px] tabular-nums" style={{ color: palette.textMuted }}>
                  <span><strong style={{ color: palette.accent }}>{m.kills}</strong> K</span>
                  <span><strong>{m.avgDamage.toLocaleString('pt-BR')}</strong> D/Q</span>
                  <span><strong>{m.hsPct.toFixed(0)}%</strong> HS</span>
                  <span><strong>{m.teamBooyahs}</strong> B</span>
                </div>
                <div className="text-[9.5px] truncate" style={{ color: palette.textSoft }}>
                  Top Ativas: {m.actives.slice(0, 2).map(a => `${a.name} (${a.matches})`).join(', ') || '—'}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    });

    // Dedicated detailed sheet(s) per map (Stats + Characters Used + Matches List)
    const rowsPerMapPage = isSlides ? 7 : 10;
    report.maps.forEach((m: PlayerMapReportBlock) => {
      const mChunks = chunkArray(m.matches, rowsPerMapPage);
      mChunks.forEach((mRows, ci) => {
        pages.push({
          id: `p-map-${m.map}-${ci}`,
          section: 'maps',
          title: `Mapa: ${m.map}`,
          subtitle: mChunks.length > 1 ? `Partidas ${ci + 1}/${mChunks.length} · Estatísticas e personagens` : `${m.matchesCount} partidas · Estatísticas e personagens utilizados`,
          content: (
            <div className="flex flex-col gap-3 h-full">
              {/* Map KPI strip */}
              <div className="grid grid-cols-7 gap-2 shrink-0">
                <KpiCell palette={palette} label="Quedas" value={m.matchesCount} />
                <KpiCell palette={palette} highlight label="Abates" value={m.kills} sub={`${m.avgKills.toFixed(2)}/q`} />
                <KpiCell palette={palette} label="Dano Médio" value={m.avgDamage.toLocaleString('pt-BR')} sub={`Tot ${m.damage.toLocaleString('pt-BR')}`} />
                <KpiCell palette={palette} label="HS / %HS" value={`${m.hs}`} sub={`${m.hsPct.toFixed(1)}%`} />
                <KpiCell palette={palette} label="Deit. / Ass." value={`${m.knocks} / ${m.assists}`} />
                <KpiCell palette={palette} label="Gelos / Dest." value={`${m.gelos} / ${m.gelosDestruidos}`} />
                <KpiCell palette={palette} label="Rev. / MVP" value={`${m.reviveu}+${m.aliadosRevividos} / ${m.mvp}`} />
              </div>

              {/* Characters used on this map (only on first page of map) */}
              {ci === 0 && (
                <div className="grid grid-cols-2 gap-3 shrink-0">
                  <div className="px-3 py-2 rounded-lg" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
                    <div className="text-[10px] font-semibold mb-1.5" style={{ color: palette.textSoft }}>
                      Ativas utilizadas em {m.map}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[10px]">
                      {m.actives.slice(0, 5).map(a => (
                        <div key={a.name} className="flex items-center gap-1.5">
                          <SafeImg src={a.img} alt={a.name} fallbackText={a.name} palette={palette} className="w-5 h-5" />
                          <span className="font-semibold" style={{ color: palette.text }}>{a.name}</span>
                          <span className="tabular-nums" style={{ color: palette.textMuted }}>
                            {a.matches}q ({a.usagePct.toFixed(0)}%) · {a.kills}K
                          </span>
                        </div>
                      ))}
                      {m.actives.length === 0 && <span style={{ color: palette.textSoft }}>Sem registros</span>}
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-lg" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
                    <div className="text-[10px] font-semibold mb-1.5" style={{ color: palette.textSoft }}>
                      Passivas / Pets / Itens em {m.map}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px]">
                      {m.passives.slice(0, 6).map(p => (
                        <div key={p.name} className="flex items-center gap-1">
                          <SafeImg src={p.img} alt={p.name} fallbackText={p.name} palette={palette} className="w-4 h-4" />
                          <span style={{ color: palette.textMuted }}>{p.name} ({p.matches})</span>
                        </div>
                      ))}
                      {m.pets[0] && (
                        <div className="flex items-center gap-1">
                          <SafeImg src={m.pets[0].img} alt={m.pets[0].name} fallbackText={m.pets[0].name} palette={palette} className="w-4 h-4" />
                          <span style={{ color: palette.accent }}>{m.pets[0].name}</span>
                        </div>
                      )}
                      {m.items[0] && (
                        <div className="flex items-center gap-1">
                          <SafeImg src={m.items[0].img} alt={m.items[0].name} fallbackText={m.items[0].name} palette={palette} className="w-4 h-4" />
                          <span style={{ color: palette.textSoft }}>{m.items[0].name}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Matches played on this map */}
              <div className="flex-1 min-h-0 overflow-hidden">
                <div className="text-[10.5px] font-bold mb-1" style={{ color: palette.text }}>
                  Partidas em {m.map}
                </div>
                <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
                  <thead>
                    <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                      <th className="py-1.5 px-2">Partida</th>
                      <th className="py-1.5 px-1.5">Confr.</th>
                      <th className="py-1.5 px-1 text-right">K</th>
                      <th className="py-1.5 px-1 text-right">Dano</th>
                      <th className="py-1.5 px-1 text-right">HS</th>
                      <th className="py-1.5 px-1 text-right">%HS</th>
                      <th className="py-1.5 px-1 text-right">Deit</th>
                      <th className="py-1.5 px-1 text-right">Ass</th>
                      <th className="py-1.5 px-1 text-right">Gelo</th>
                      <th className="py-1.5 px-1 text-right">G.D</th>
                      <th className="py-1.5 px-1 text-right">Rev</th>
                      <th className="py-1.5 px-1 text-right">Al.R</th>
                      <th className="py-1.5 px-1 text-right">MVP</th>
                      <th className="py-1.5 px-2">Personagens Utilizados</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mRows.map((row, idx) => (
                      <tr key={row.key} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                        <td className="py-1.5 px-2 font-semibold whitespace-nowrap">{row.matchLabel}</td>
                        <td className="py-1.5 px-1.5 truncate max-w-[75px]" style={{ color: palette.textSoft }}>{row.confronto}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{row.kills}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.damage.toLocaleString('pt-BR')}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.hs}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.hsPct.toFixed(0)}%</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.knocks}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.assists}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.gelos}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.gelosDestruidos}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.reviveu}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.aliadosRevividos}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums">{row.mvp}</td>
                        <td className="py-1.5 px-2">
                          <LoadoutIconsRow loadout={row.loadout} palette={palette} compact showNames={!isSlides} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ),
        });
      });
    });
  }

  // 4. ALL INDICATORS AS LINE CHARTS WITH VISIBLE DATA LABELS (2 per page)
  if (sections.charts) {
    const perPage = 2;
    const chartGroups = chunkArray(report.indicators, perPage);
    chartGroups.forEach((group, gi) => {
      pages.push({
        id: `p-charts-${gi}`,
        section: 'charts',
        title: `Evolução por Partida · Gráficos de Linha (${gi + 1}/${chartGroups.length})`,
        subtitle: group.map(d => d.shortLabel).join(' & '),
        content: (
          <div className="flex flex-col gap-3 h-full">
            {group.map(def => {
              const points = report.matches.map(m => ({
                matchLabel: m.matchLabel,
                shortLabel: m.shortLabel,
                map: m.map,
                value: Number((m as unknown as Record<string, unknown>)[def.key] || 0),
              }));
              return (
                <div key={def.key} className="flex-1 min-h-0">
                  <IndicatorLineChart
                    def={def}
                    points={points}
                    palette={palette}
                    height={group.length === 1 ? (isSlides ? 420 : 540) : (isSlides ? 195 : 265)}
                  />
                </div>
              );
            })}
          </div>
        ),
      });
    });
  }

  // 5. DETAILED MATCH-BY-MATCH TABLE
  if (sections.matches) {
    const rowsPerPage = isSlides ? 11 : 15;
    const matchChunks = chunkArray(report.matches, rowsPerPage);
    matchChunks.forEach((rows, ci) => {
      pages.push({
        id: `p-matches-${ci}`,
        section: 'matches',
        title: 'Tabela Detalhada Partida a Partida',
        subtitle: matchChunks.length > 1 ? `Parte ${ci + 1}/${matchChunks.length}` : `${report.matches.length} partidas`,
        content: (
          <div className="flex flex-col h-full">
            <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
              <thead>
                <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                  <th className="py-1.5 px-1.5">#</th>
                  <th className="py-1.5 px-1.5">Partida</th>
                  <th className="py-1.5 px-1.5">Mapa</th>
                  <th className="py-1.5 px-1.5">Confr.</th>
                  <th className="py-1.5 px-1 text-right">K</th>
                  <th className="py-1.5 px-1 text-right">Dano</th>
                  <th className="py-1.5 px-1 text-right">HS</th>
                  <th className="py-1.5 px-1 text-right">%HS</th>
                  <th className="py-1.5 px-1 text-right">Deit</th>
                  <th className="py-1.5 px-1 text-right">Ass</th>
                  <th className="py-1.5 px-1 text-right">Gelo</th>
                  <th className="py-1.5 px-1 text-right">G.D</th>
                  <th className="py-1.5 px-1 text-right">Rev</th>
                  <th className="py-1.5 px-1 text-right">Al.R</th>
                  <th className="py-1.5 px-1 text-right">MVP</th>
                  <th className="py-1.5 px-1.5">Time Pos/Pts</th>
                  <th className="py-1.5 px-1.5">Loadout (Ativa + Passivas + Pet + Item)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r: PlayerMatchReportRow, idx) => (
                  <tr key={r.key} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                    <td className="py-1.5 px-1.5 tabular-nums" style={{ color: palette.textSoft }}>{r.idx}</td>
                    <td className="py-1.5 px-1.5 font-semibold whitespace-nowrap">{r.matchLabel}</td>
                    <td className="py-1.5 px-1.5 font-medium truncate max-w-[75px]">{r.map}</td>
                    <td className="py-1.5 px-1.5 truncate max-w-[65px]" style={{ color: palette.textSoft }}>{r.confronto}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{r.kills}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.damage.toLocaleString('pt-BR')}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.hs}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.hsPct.toFixed(0)}%</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.knocks}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.assists}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.gelos}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.gelosDestruidos}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.reviveu}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.aliadosRevividos}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums font-semibold" style={{ color: r.mvp > 0 ? palette.accent : palette.textSoft }}>{r.mvp}</td>
                    <td className="py-1.5 px-1.5 tabular-nums whitespace-nowrap" style={{ color: r.teamBooyah ? palette.positive : palette.textMuted }}>
                      {r.teamPos ? `${r.teamPos}º / ${r.teamPts ?? 0}` : '—'}
                    </td>
                    <td className="py-1.5 px-1.5">
                      <LoadoutIconsRow loadout={r.loadout} palette={palette} compact showNames={false} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals Row on last chunk */}
            {ci === matchChunks.length - 1 && (
              <div
                className="mt-2 px-3 py-2 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[10px] tabular-nums"
                style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}`, color: palette.textMuted }}
              >
                <span className="font-bold" style={{ color: palette.text }}>Total Consolidado ({report.summary.matches} partidas):</span>
                <span><strong style={{ color: palette.accent }}>{report.summary.kills}</strong> kills ({report.summary.avgKills}/q)</span>
                <span><strong>{report.summary.damage.toLocaleString('pt-BR')}</strong> dano</span>
                <span><strong>{report.summary.hs}</strong> HS ({report.summary.hsPct}%)</span>
                <span><strong>{report.summary.knocks}</strong> deit.</span>
                <span><strong>{report.summary.assists}</strong> ass.</span>
                <span><strong>{report.summary.gelos}</strong> gelos</span>
                <span><strong>{report.summary.gelosDestruidos}</strong> g.dest</span>
                <span><strong>{report.summary.reviveu}</strong> rev.</span>
                <span><strong>{report.summary.aliadosRevividos}</strong> al.rev</span>
                <span><strong style={{ color: palette.accent }}>{report.summary.mvp}</strong> MVP</span>
              </div>
            )}
          </div>
        ),
      });
    });
  }

  // 6. CHAMPIONSHIP RANKINGS
  if (sections.rankings) {
    appendRankingPages(pages, report.rankings, 'player', report.name, palette, isSlides);
  }

  // 7. KILLFEED (Weapons, Types, Died-To, Victims, Killers, Safes, Event Log)
  if (sections.killfeed) {
    appendKillfeedPages(pages, report.killfeed, 'player', report.name, palette, isSlides);
  }

  const totalPages = pages.length;
  return pages.map((p, idx) => ({
    id: p.id,
    section: p.section,
    title: p.title,
    subtitle: p.subtitle,
    render: () => (
      <PageFrame
        palette={palette}
        layoutMode={layoutMode}
        entityName={report.name}
        entityMeta={meta}
        entityImg={report.img}
        entityKind="player"
        pageTitle={p.title}
        pageSubtitle={p.subtitle}
        pageNum={idx + 1}
        totalPages={totalPages}
        filterSummary={filterSummary}
      >
        {p.content}
      </PageFrame>
    ),
  }));
};

// =========================================================================
// BUILD ALL DOSSIER PAGES FOR A TEAM
// =========================================================================
export const buildTeamDossierPages = (
  report: TeamReportData,
  options: {
    theme: DossierTheme;
    layoutMode: DossierLayoutMode;
    sections: DossierSectionToggle;
    filterSummary?: string;
  }
): DossierPageDef[] => {
  const { theme, layoutMode, sections, filterSummary } = options;
  const palette = getPalette(theme);
  const isSlides = layoutMode === 'slides';
  const pages: Array<{ id: string; section: DossierSectionKey; title: string; subtitle: string; content: React.ReactNode }> = [];

  const meta = `#${report.rank} Geral · ${report.summary.pts} pts · ${report.summary.booyahs} Booyahs${report.grupo ? ` · Grupo ${report.grupo}` : ''}`;

  // 1. OVERVIEW + ROSTER
  if (sections.overview) {
    const s = report.summary;
    pages.push({
      id: 't-overview',
      section: 'overview',
      title: 'Estatísticas Gerais & Elenco',
      subtitle: 'Resumo executivo da equipe',
      content: (
        <div className="flex flex-col justify-between h-full gap-3">
          {/* Team Hero */}
          <div
            className="flex items-center justify-between gap-6 p-4 rounded-xl"
            style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}
          >
            <div className="flex items-center gap-4 min-w-0">
              <SafeImg
                src={report.img}
                alt={report.name}
                fallbackText={report.name}
                palette={palette}
                className={isSlides ? 'w-20 h-20' : 'w-24 h-24'}
              />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold tracking-wider" style={{ color: palette.accent }}>
                  Relatório Técnico de Equipe
                </div>
                <h1
                  className="font-bold tracking-tight leading-none mt-1 truncate"
                  style={{
                    fontFamily: "'Rajdhani', sans-serif",
                    fontSize: isSlides ? 36 : 42,
                    color: palette.text,
                  }}
                >
                  {report.name}
                </h1>
                <div className="flex items-center gap-2 mt-1.5 text-[11.5px]" style={{ color: palette.textMuted }}>
                  <span>{s.matches} quedas analisadas</span>
                  {report.grupo && (
                    <>
                      <span>·</span>
                      <span>Grupo {report.grupo}</span>
                    </>
                  )}
                  <span>·</span>
                  <span>{s.percentPos.toFixed(0)}% PTSC / {s.percentAbts.toFixed(0)}% Abates</span>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <div className="text-[10px] font-medium" style={{ color: palette.textSoft }}>
                Classificação Geral
              </div>
              <div
                className="text-4xl font-bold tabular-nums leading-none mt-1"
                style={{ fontFamily: "'Rajdhani', sans-serif", color: palette.accent }}
              >
                #{report.rank}
              </div>
              <div className="text-[10px] mt-1" style={{ color: palette.textSoft }}>
                de {report.totalTeams} equipes
              </div>
            </div>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-4 gap-2.5">
            <KpiCell palette={palette} highlight label="Pontos Totais (PTS)" value={s.pts} sub={`Média ${s.avgPts}/q · Recorde ${s.maxPts}`} />
            <KpiCell palette={palette} highlight label="Abates (ABTS)" value={s.abts} sub={`Média ${s.avgAbts}/q · Máx ${s.maxAbts}`} />
            <KpiCell palette={palette} highlight label="Booyahs (Vitórias)" value={s.booyahs} sub={`${s.booyahPct.toFixed(1)}% de aproveitamento`} />
            <KpiCell palette={palette} label="Posição Média" value={`${s.avgPos.toFixed(1)}º`} sub={`Top 3: ${s.top3} (${s.top3Pct.toFixed(0)}%) · Top 5: ${s.top5}`} />
            <KpiCell palette={palette} label="Pontos de Posição (PTSC)" value={s.ptsc} sub={`Média ${s.avgPtsc}/q · ${s.percentPos.toFixed(0)}% do total`} />
            <KpiCell palette={palette} label="Dano do Elenco" value={s.damage.toLocaleString('pt-BR')} sub={`Média ${s.avgDamage.toLocaleString('pt-BR')}/q`} />
            <KpiCell palette={palette} label="Headshots / %HS" value={s.hs} sub={`${s.hsPct.toFixed(1)}% · Deit: ${s.knocks} · Ass: ${s.assists}`} />
            <KpiCell palette={palette} label="Gelos / Zeradas" value={`${s.gelos} / ${s.gelosDestruidos}`} sub={`Zeradas (0 pts): ${s.zeroPtsMatches} (${s.zeroPtsPct.toFixed(0)}%)`} />
          </div>

          {/* Compact Roster Table */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <h4 className="text-[11px] font-bold mb-1" style={{ color: palette.text }}>
              Resumo do Elenco ({report.roster.length} atletas)
            </h4>
            <table className="w-full text-left border-collapse" style={{ fontSize: 9.5 }}>
              <thead>
                <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                  <th className="py-1.5 px-2">Atleta</th>
                  <th className="py-1.5 px-1.5">Função</th>
                  <th className="py-1.5 px-1 text-right">Q</th>
                  <th className="py-1.5 px-1 text-right">Kills</th>
                  <th className="py-1.5 px-1 text-right">K/Q</th>
                  <th className="py-1.5 px-1 text-right">%Time</th>
                  <th className="py-1.5 px-1 text-right">Dano</th>
                  <th className="py-1.5 px-1 text-right">HS</th>
                  <th className="py-1.5 px-1 text-right">%HS</th>
                  <th className="py-1.5 px-1 text-right">Deit</th>
                  <th className="py-1.5 px-1 text-right">Ass</th>
                  <th className="py-1.5 px-1 text-right">Gelo</th>
                  <th className="py-1.5 px-1 text-right">MVP</th>
                  <th className="py-1.5 px-2">Ativa Principal</th>
                </tr>
              </thead>
              <tbody>
                {report.roster.slice(0, isSlides ? 5 : 8).map((p, idx) => (
                  <tr key={p.name} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                    <td className="py-1.5 px-2">
                      <div className="flex items-center gap-1.5">
                        <SafeImg src={p.img} alt={p.name} fallbackText={p.name} palette={palette} className="w-5 h-5" round />
                        <span className="font-bold">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-1.5 px-1.5" style={{ color: palette.textSoft }}>{p.funcao}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.matches}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{p.kills}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.avgKills.toFixed(2)}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.killShare.toFixed(0)}%</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.damage.toLocaleString('pt-BR')}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.hs}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.hsPct.toFixed(0)}%</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.knocks}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.assists}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.gelos}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{p.mvp}</td>
                    <td className="py-1.5 px-2">
                      {p.topActive ? (
                        <div className="flex items-center gap-1">
                          <SafeImg src={p.topActive.img} alt={p.topActive.name} fallbackText={p.topActive.name} palette={palette} className="w-4 h-4" />
                          <span className="truncate max-w-[95px]">{p.topActive.name} ({p.topActive.pct.toFixed(0)}%)</span>
                        </div>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ),
    });
  }

  // 2. TEAM MOST USED CHARACTERS WITH ALL STATS
  if (sections.characters) {
    const activeChunks = chunkArray(report.characters.actives, isSlides ? 9 : 13);
    const passiveChunks = chunkArray(report.characters.passives, isSlides ? 9 : 13);

    activeChunks.forEach((chunk, ci) => {
      pages.push({
        id: `t-char-act-${ci}`,
        section: 'characters',
        title: 'Personagens Mais Usados · Ativas',
        subtitle: activeChunks.length > 1 ? `Parte ${ci + 1}/${activeChunks.length}` : 'Todas as estatísticas da equipe por habilidade ativa',
        content: (
          <div className="space-y-3">
            <div className="text-[11px]" style={{ color: palette.textMuted }}>
              Base: {report.characters.totalLoadoutMatches} quedas ({report.characters.totalLoadoutEntries} registros de atletas). Pontos, abates e booyahs referem-se às quedas em que a habilidade esteve presente no elenco.
            </div>
            <TeamCharTable title="Habilidades Ativas (Hab 1)" rows={chunk} palette={palette} />
          </div>
        ),
      });
    });

    passiveChunks.forEach((chunk, ci) => {
      pages.push({
        id: `t-char-pas-${ci}`,
        section: 'characters',
        title: 'Personagens Mais Usados · Passivas',
        subtitle: passiveChunks.length > 1 ? `Parte ${ci + 1}/${passiveChunks.length}` : 'Estatísticas completas por habilidade passiva',
        content: <TeamCharTable title="Habilidades Passivas (Hab 2, Hab 3 e Hab 4)" rows={chunk} palette={palette} />,
      });
    });

    if (report.characters.pets.length > 0 || report.characters.items.length > 0) {
      pages.push({
        id: 't-char-pets',
        section: 'characters',
        title: 'Pets & Itens Mais Usados',
        subtitle: 'Estatísticas completas de suporte do elenco',
        content: (
          <div className="space-y-4">
            <TeamCharTable title="Pets Mais Usados" rows={report.characters.pets.slice(0, isSlides ? 5 : 7)} palette={palette} />
            <TeamCharTable title="Itens / Carregamentos Mais Usados" rows={report.characters.items.slice(0, isSlides ? 5 : 7)} palette={palette} />
          </div>
        ),
      });
    }
  }

  // 3. TEAM MAP PERFORMANCE + CHARACTERS + MATCHES
  if (sections.maps && report.maps.length > 0) {
    pages.push({
      id: 't-maps-overview',
      section: 'maps',
      title: 'Desempenho por Mapa · Comparativo',
      subtitle: 'Estatísticas consolidadas da equipe por mapa',
      content: (
        <div className="space-y-4">
          <table className="w-full text-left border-collapse" style={{ fontSize: 10 }}>
            <thead>
              <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                <th className="py-2 px-2">Mapa</th>
                <th className="py-2 px-1 text-right">Q</th>
                <th className="py-2 px-1 text-right">PTS</th>
                <th className="py-2 px-1 text-right">PTS/Q</th>
                <th className="py-2 px-1 text-right">PTSC</th>
                <th className="py-2 px-1 text-right">ABTS</th>
                <th className="py-2 px-1 text-right">ABT/Q</th>
                <th className="py-2 px-1 text-right">Booyah</th>
                <th className="py-2 px-1 text-right">Pos.Méd</th>
                <th className="py-2 px-1 text-right">Dano/Q</th>
                <th className="py-2 px-1 text-right">%HS</th>
                <th className="py-2 px-1 text-right">Deit</th>
                <th className="py-2 px-1 text-right">Gelo</th>
                <th className="py-2 px-2">Ativas Mais Usadas</th>
              </tr>
            </thead>
            <tbody>
              {report.maps.map((m, idx) => (
                <tr key={m.map} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                  <td className="py-2 px-2 font-bold">{m.map}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.matchesCount}</td>
                  <td className="py-2 px-1 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{m.pts}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.avgPts.toFixed(1)}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.ptsc}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.abts}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.avgAbts.toFixed(1)}</td>
                  <td className="py-2 px-1 text-right tabular-nums font-semibold" style={{ color: m.booyahs > 0 ? palette.positive : palette.textSoft }}>{m.booyahs} ({m.booyahPct.toFixed(0)}%)</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.avgPos > 0 ? `${m.avgPos.toFixed(1)}º` : '-'}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.avgDamage.toLocaleString('pt-BR')}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.hsPct.toFixed(0)}%</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.knocks}</td>
                  <td className="py-2 px-1 text-right tabular-nums">{m.gelos}</td>
                  <td className="py-2 px-2 text-[9.5px]" style={{ color: palette.textMuted }}>
                    {m.actives.slice(0, 2).map(a => `${a.name} (${a.uses})`).join(', ') || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-3 gap-3">
            {report.maps.slice(0, 6).map(m => (
              <div key={m.map} className="p-3 rounded-lg space-y-1.5" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px] font-bold" style={{ fontFamily: "'Rajdhani', sans-serif" }}>{m.map}</span>
                  <span className="text-[10px] tabular-nums" style={{ color: palette.textSoft }}>{m.matchesCount} quedas · Melhor {m.bestPos > 0 ? `${m.bestPos}º` : '—'}</span>
                </div>
                <div className="flex items-center gap-3 text-[10.5px] tabular-nums" style={{ color: palette.textMuted }}>
                  <span><strong style={{ color: palette.accent }}>{m.avgPts.toFixed(1)}</strong> PTS/Q</span>
                  <span><strong>{m.avgAbts.toFixed(1)}</strong> K/Q</span>
                  <span><strong>{m.booyahs}</strong> B</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap pt-0.5">
                  {m.actives.slice(0, 4).map(a => (
                    <div key={a.name} className="flex items-center gap-1 text-[9.5px]" style={{ color: palette.textSoft }}>
                      <SafeImg src={a.img} alt={a.name} fallbackText={a.name} palette={palette} className="w-4 h-4" />
                      <span>{a.name} ({a.uses})</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    });

    // Per-map detailed pages (stats + characters used + matches WITH player loadouts)
    const rowsPerMapPage = isSlides ? 4 : 6;
    report.maps.forEach((m: TeamMapReportBlock) => {
      const mChunks = chunkArray(m.matches, rowsPerMapPage);
      mChunks.forEach((mRows, ci) => {
        pages.push({
          id: `t-map-${m.map}-${ci}`,
          section: 'maps',
          title: `Mapa: ${m.map}`,
          subtitle: mChunks.length > 1 ? `Partidas ${ci + 1}/${mChunks.length}` : `${m.matchesCount} quedas · Estatísticas, personagens e partidas`,
          content: (
            <div className="flex flex-col gap-2.5 h-full">
              <div className="grid grid-cols-6 gap-2 shrink-0">
                <KpiCell palette={palette} label="Quedas" value={m.matchesCount} sub={`Pos Méd ${m.avgPos.toFixed(1)}º`} />
                <KpiCell palette={palette} highlight label="PTS Total" value={m.pts} sub={`${m.avgPts.toFixed(1)}/q · PTSC ${m.ptsc}`} />
                <KpiCell palette={palette} highlight label="Abates" value={m.abts} sub={`${m.avgAbts.toFixed(1)}/q`} />
                <KpiCell palette={palette} label="Booyahs" value={m.booyahs} sub={`${m.booyahPct.toFixed(0)}% vitórias`} />
                <KpiCell palette={palette} label="Dano / HS" value={m.avgDamage.toLocaleString('pt-BR')} sub={`HS ${m.hs} (${m.hsPct.toFixed(0)}%)`} />
                <KpiCell palette={palette} label="Gelos / Deit" value={`${m.gelos} / ${m.knocks}`} sub={`Ass ${m.assists} · G.D ${m.gelosDestruidos}`} />
              </div>

              {ci === 0 && (
                <div className="px-3 py-2 rounded-lg shrink-0" style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}` }}>
                  <div className="text-[10px] font-semibold mb-1" style={{ color: palette.textSoft }}>
                    Personagens mais usados em {m.map}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px]">
                    {m.actives.slice(0, 6).map(a => (
                      <div key={a.name} className="flex items-center gap-1.5">
                        <SafeImg src={a.img} alt={a.name} fallbackText={a.name} palette={palette} className="w-4 h-4" />
                        <span className="font-semibold">{a.name}</span>
                        <span className="tabular-nums" style={{ color: palette.textMuted }}>{a.uses}x ({a.usagePct.toFixed(0)}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex-1 min-h-0 overflow-hidden">
                <div className="text-[10.5px] font-bold mb-1" style={{ color: palette.text }}>
                  Partidas em {m.map} (com elenco e personagens utilizados)
                </div>
                <table className="w-full text-left border-collapse" style={{ fontSize: 9.2 }}>
                  <thead>
                    <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                      <th className="py-1.5 px-2">Partida</th>
                      <th className="py-1.5 px-1 text-right">Pos</th>
                      <th className="py-1.5 px-1 text-right">PTS</th>
                      <th className="py-1.5 px-1 text-right">PTSC</th>
                      <th className="py-1.5 px-1 text-right">ABTS</th>
                      <th className="py-1.5 px-1 text-right">Dano</th>
                      <th className="py-1.5 px-1.5">Fechamento</th>
                      <th className="py-1.5 px-2">Atletas & Personagens na Queda</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mRows.map((row, idx) => (
                      <tr key={row.key} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                        <td className="py-1.5 px-2 font-semibold whitespace-nowrap align-top">{row.matchLabel}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums font-bold align-top" style={{ color: row.booyah ? palette.positive : palette.text }}>
                          {row.pos > 0 ? `${row.pos}º` : '—'}
                        </td>
                        <td className="py-1.5 px-1 text-right tabular-nums font-bold align-top" style={{ color: palette.accent }}>{row.pts}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums align-top">{row.ptsc}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums align-top">{row.abts}</td>
                        <td className="py-1.5 px-1 text-right tabular-nums align-top">{row.damage.toLocaleString('pt-BR')}</td>
                        <td className="py-1.5 px-1.5 truncate max-w-[95px] align-top" style={{ color: palette.textSoft }}>{row.ondeFechou}</td>
                        <td className="py-1.5 px-2">
                          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                            {row.players.slice(0, 4).map(pl => (
                              <div key={pl.name} className="flex items-center justify-between gap-1.5 min-w-0">
                                <span className="truncate font-medium text-[9px]">{pl.name} <span style={{ color: palette.textSoft }}>({pl.kills}K)</span></span>
                                <LoadoutIconsRow loadout={pl.loadout} palette={palette} compact />
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ),
        });
      });
    });
  }

  // 4. ALL TEAM INDICATORS AS LINE CHARTS WITH VISIBLE DATA LABELS
  if (sections.charts) {
    const chartGroups = chunkArray(report.indicators, 2);
    chartGroups.forEach((group, gi) => {
      pages.push({
        id: `t-charts-${gi}`,
        section: 'charts',
        title: `Evolução por Partida · Gráficos de Linha (${gi + 1}/${chartGroups.length})`,
        subtitle: group.map(d => d.shortLabel).join(' & '),
        content: (
          <div className="flex flex-col gap-3 h-full">
            {group.map(def => {
              const points = report.matches.map(m => ({
                matchLabel: m.matchLabel,
                shortLabel: m.shortLabel,
                map: m.map,
                value: Number((m as unknown as Record<string, unknown>)[def.key] || 0),
              }));
              return (
                <div key={def.key} className="flex-1 min-h-0">
                  <IndicatorLineChart
                    def={def}
                    points={points}
                    palette={palette}
                    height={group.length === 1 ? (isSlides ? 420 : 540) : (isSlides ? 195 : 265)}
                  />
                </div>
              );
            })}
          </div>
        ),
      });
    });
  }

  // 5. TEAM DETAILED MATCH-BY-MATCH TABLE
  if (sections.matches) {
    const rowsPerPage = isSlides ? 10 : 14;
    const matchChunks = chunkArray(report.matches, rowsPerPage);
    matchChunks.forEach((rows, ci) => {
      pages.push({
        id: `t-matches-${ci}`,
        section: 'matches',
        title: 'Tabela Detalhada Partida a Partida',
        subtitle: matchChunks.length > 1 ? `Parte ${ci + 1}/${matchChunks.length}` : `${report.matches.length} quedas`,
        content: (
          <div className="flex flex-col h-full">
            <table className="w-full text-left border-collapse" style={{ fontSize: 9.2 }}>
              <thead>
                <tr style={{ backgroundColor: palette.tableHeadBg, color: palette.textSoft, borderBottom: `1px solid ${palette.border}` }}>
                  <th className="py-1.5 px-1.5">#</th>
                  <th className="py-1.5 px-1.5">Partida</th>
                  <th className="py-1.5 px-1.5">Mapa</th>
                  <th className="py-1.5 px-1 text-right">Pos</th>
                  <th className="py-1.5 px-1 text-right">PTS</th>
                  <th className="py-1.5 px-1 text-right">PTSC</th>
                  <th className="py-1.5 px-1 text-right">ABTS</th>
                  <th className="py-1.5 px-1 text-right">Dano</th>
                  <th className="py-1.5 px-1 text-right">HS</th>
                  <th className="py-1.5 px-1 text-right">%HS</th>
                  <th className="py-1.5 px-1 text-right">Deit</th>
                  <th className="py-1.5 px-1 text-right">Ass</th>
                  <th className="py-1.5 px-1 text-right">Gelo</th>
                  <th className="py-1.5 px-1 text-right">G.D</th>
                  <th className="py-1.5 px-1 text-right">Rev</th>
                  <th className="py-1.5 px-1.5">Ativas do Elenco</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r: TeamMatchReportRow, idx) => (
                  <tr key={r.key} style={{ backgroundColor: idx % 2 === 1 ? palette.rowAlt : 'transparent', borderBottom: `1px solid ${palette.border}` }}>
                    <td className="py-1.5 px-1.5 tabular-nums" style={{ color: palette.textSoft }}>{r.idx}</td>
                    <td className="py-1.5 px-1.5 font-semibold whitespace-nowrap">{r.matchLabel}</td>
                    <td className="py-1.5 px-1.5 truncate max-w-[72px]">{r.map}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums font-bold" style={{ color: r.booyah ? palette.positive : palette.text }}>
                      {r.pos > 0 ? `${r.pos}º` : '—'}
                    </td>
                    <td className="py-1.5 px-1 text-right tabular-nums font-bold" style={{ color: palette.accent }}>{r.pts}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.ptsc}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.abts}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.damage.toLocaleString('pt-BR')}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.hs}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.hsPct.toFixed(0)}%</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.knocks}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.assists}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.gelos}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.gelosDestruidos}</td>
                    <td className="py-1.5 px-1 text-right tabular-nums">{r.reviveu}</td>
                    <td className="py-1.5 px-1.5">
                      <div className="flex items-center gap-1">
                        {r.players.slice(0, 4).map(pl => (
                          <div key={pl.name} title={`${pl.name}: ${pl.loadout?.hab1 || '—'}`}>
                            <SafeImg
                              src={pl.loadout?.hab1Img}
                              alt={pl.loadout?.hab1 || pl.name}
                              fallbackText={pl.loadout?.hab1 || pl.name}
                              palette={palette}
                              className="w-4 h-4"
                            />
                          </div>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {ci === matchChunks.length - 1 && (
              <div
                className="mt-2 px-3 py-2 rounded-lg flex flex-wrap items-center justify-between gap-2 text-[10px] tabular-nums"
                style={{ backgroundColor: palette.surface, border: `1px solid ${palette.border}`, color: palette.textMuted }}
              >
                <span className="font-bold" style={{ color: palette.text }}>Total ({report.summary.matches} quedas):</span>
                <span><strong style={{ color: palette.accent }}>{report.summary.pts}</strong> PTS ({report.summary.avgPts}/q)</span>
                <span><strong>{report.summary.ptsc}</strong> PTSC</span>
                <span><strong>{report.summary.abts}</strong> ABTS ({report.summary.avgAbts}/q)</span>
                <span><strong style={{ color: palette.positive }}>{report.summary.booyahs}</strong> Booyah</span>
                <span>Pos Méd <strong>{report.summary.avgPos}º</strong></span>
                <span><strong>{report.summary.damage.toLocaleString('pt-BR')}</strong> dano</span>
                <span><strong>{report.summary.hs}</strong> HS ({report.summary.hsPct}%)</span>
                <span><strong>{report.summary.gelos}</strong> gelos</span>
              </div>
            )}
          </div>
        ),
      });
    });
  }

  // 6. TEAM CHAMPIONSHIP RANKINGS
  if (sections.rankings) {
    appendRankingPages(pages, report.rankings, 'team', report.name, palette, isSlides);
  }

  // 7. TEAM KILLFEED (Weapons, Types, Died-To, Victims, Killers, Safes, Event Log)
  if (sections.killfeed) {
    appendKillfeedPages(pages, report.killfeed, 'team', report.name, palette, isSlides);
  }

  const totalPages = pages.length;
  return pages.map((p, idx) => ({
    id: p.id,
    section: p.section,
    title: p.title,
    subtitle: p.subtitle,
    render: () => (
      <PageFrame
        palette={palette}
        layoutMode={layoutMode}
        entityName={report.name}
        entityMeta={meta}
        entityImg={report.img}
        entityKind="team"
        pageTitle={p.title}
        pageSubtitle={p.subtitle}
        pageNum={idx + 1}
        totalPages={totalPages}
        filterSummary={filterSummary}
      >
        {p.content}
      </PageFrame>
    ),
  }));
};
