import React, { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import {
  FileText,
  Presentation,
  Users,
  Shield,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Grid,
  Maximize,
  Minimize,
  Sun,
  Moon,
  Check,
  Loader2,
  Filter,
  Image as ImageIcon,
} from 'lucide-react';
import { DashboardData } from '../types';
import { calculateTeamStats } from '../services/dataService';
import {
  buildPlayerReportData,
  buildTeamReportData,
  normText,
  parseStatNum,
} from '../utils/reportDataUtils';
import {
  buildPlayerDossierPages,
  buildTeamDossierPages,
  DossierLayoutMode,
  DossierTheme,
  DossierSectionKey,
  DossierSectionToggle,
} from '../components/DossierSections';

interface ReportBuilderProps {
  data: DashboardData;
}

const SECTION_META: Array<{ key: DossierSectionKey; label: string }> = [
  { key: 'overview', label: 'Estatísticas Gerais' },
  { key: 'rankings', label: 'Classificações' },
  { key: 'characters', label: 'Personagens' },
  { key: 'killfeed', label: 'Killfeed & Armas' },
  { key: 'maps', label: 'Mapas & Partidas' },
  { key: 'charts', label: 'Gráficos de Linha' },
  { key: 'matches', label: 'Tabela Partida a Partida' },
];

const ScaledPage: React.FC<{
  width: number;
  height: number;
  children: React.ReactNode;
}> = ({ width, height, children }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => {
      if (!wrapRef.current) return;
      const avail = wrapRef.current.clientWidth;
      if (avail > 0) {
        setScale(Math.min(1, avail / width));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [width]);

  return (
    <div
      ref={wrapRef}
      className="w-full flex justify-center overflow-hidden"
      style={{ height: `${Math.round(height * scale)}px` }}
    >
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top center',
          flexShrink: 0,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const ReportBuilder: React.FC<ReportBuilderProps> = ({ data }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'team' ? 'team' : 'player';
  const initialName = searchParams.get('name') || '';

  const [mode, setMode] = useState<'player' | 'team'>(initialType);
  const [layoutMode, setLayoutMode] = useState<DossierLayoutMode>('pdf');
  const [theme, setTheme] = useState<DossierTheme>('dark');
  const [selectedRound, setSelectedRound] = useState<string>('ALL');
  const [selectedMap, setSelectedMap] = useState<string>('ALL');
  const [sections, setSections] = useState<DossierSectionToggle>({
    overview: true,
    rankings: true,
    characters: true,
    killfeed: true,
    maps: true,
    charts: true,
    matches: true,
  });

  // Slide navigation
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [showGrid, setShowGrid] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const slideStageRef = useRef<HTMLDivElement>(null);

  // Export state
  const [exportStatus, setExportStatus] = useState<{ active: boolean; current: number; total: number; label: string }>({
    active: false,
    current: 0,
    total: 0,
    label: '',
  });
  const [exportError, setExportError] = useState<string | null>(null);
  const exportStageRef = useRef<HTMLDivElement>(null);

  // Available players sorted by kills
  const playersList = useMemo(() => {
    const map = new Map<string, { name: string; team: string; kills: number; matches: number }>();
    (data.players || []).forEach(p => {
      if (!p.PLAYER) return;
      const k = normText(p.PLAYER);
      const cur = map.get(k) || { name: p.PLAYER.trim(), team: p.TIME || '', kills: 0, matches: 0 };
      cur.kills += parseStatNum(p.Abates);
      cur.matches += 1;
      if (p.TIME) cur.team = p.TIME;
      map.set(k, cur);
    });
    return Array.from(map.values()).sort((a, b) => b.kills - a.kills || a.name.localeCompare(b.name));
  }, [data.players]);

  // Available teams sorted by points
  const teamsList = useMemo(() => {
    return calculateTeamStats(data)
      .map((t, idx) => ({ name: t.name, pts: t.pts, b: t.b, rank: idx + 1 }));
  }, [data]);

  const [selectedPlayerName, setSelectedPlayerName] = useState<string>(() => {
    if (initialType === 'player' && initialName) {
      const found = playersList.find(p => normText(p.name) === normText(initialName));
      if (found) return found.name;
    }
    return playersList[0]?.name || '';
  });

  const [selectedTeamName, setSelectedTeamName] = useState<string>(() => {
    if (initialType === 'team' && initialName) {
      const found = teamsList.find(t => normText(t.name) === normText(initialName));
      if (found) return found.name;
    }
    return teamsList[0]?.name || '';
  });

  // Sync defaults once data finishes loading
  useEffect(() => {
    if (playersList.length > 0 && !selectedPlayerName) {
      const found = initialType === 'player' && initialName
        ? playersList.find(p => normText(p.name) === normText(initialName))
        : null;
      setSelectedPlayerName(found?.name || playersList[0].name);
    }
  }, [playersList, selectedPlayerName, initialType, initialName]);

  useEffect(() => {
    if (teamsList.length > 0 && !selectedTeamName) {
      const found = initialType === 'team' && initialName
        ? teamsList.find(t => normText(t.name) === normText(initialName))
        : null;
      setSelectedTeamName(found?.name || teamsList[0].name);
    }
  }, [teamsList, selectedTeamName, initialType, initialName]);

  // React to URL query parameter changes when navigating from Players / Teams pages
  useEffect(() => {
    const qType = searchParams.get('type');
    const qName = searchParams.get('name');
    if (qType === 'team') {
      setMode('team');
      if (qName) {
        const found = teamsList.find(t => normText(t.name) === normText(qName));
        if (found) setSelectedTeamName(found.name);
      }
    } else if (qType === 'player') {
      setMode('player');
      if (qName) {
        const found = playersList.find(p => normText(p.name) === normText(qName));
        if (found) setSelectedPlayerName(found.name);
      }
    }
  }, [searchParams, playersList, teamsList]);

  const handleModeChange = (next: 'player' | 'team') => {
    setMode(next);
    setSelectedRound('ALL');
    setSelectedMap('ALL');
    setActiveSlideIdx(0);
    setSearchParams({ type: next, name: next === 'player' ? selectedPlayerName : selectedTeamName });
  };

  const handleSelectPlayer = (name: string) => {
    setSelectedPlayerName(name);
    setSelectedRound('ALL');
    setSelectedMap('ALL');
    setActiveSlideIdx(0);
    setSearchParams({ type: 'player', name });
  };

  const handleSelectTeam = (name: string) => {
    setSelectedTeamName(name);
    setSelectedRound('ALL');
    setSelectedMap('ALL');
    setActiveSlideIdx(0);
    setSearchParams({ type: 'team', name });
  };

  const toggleSection = (key: DossierSectionKey) => {
    setSections(prev => {
      const next = { ...prev, [key]: !prev[key] };
      // Ensure at least one section remains selected
      if (!Object.values(next).some(Boolean)) return prev;
      return next;
    });
    setActiveSlideIdx(0);
  };

  // Build report data
  const playerReport = useMemo(() => {
    if (mode !== 'player' || !selectedPlayerName) return null;
    return buildPlayerReportData(data, selectedPlayerName, {
      round: selectedRound,
      map: selectedMap,
    });
  }, [data, mode, selectedPlayerName, selectedRound, selectedMap]);

  const teamReport = useMemo(() => {
    if (mode !== 'team' || !selectedTeamName) return null;
    return buildTeamReportData(data, selectedTeamName, {
      round: selectedRound,
      map: selectedMap,
    });
  }, [data, mode, selectedTeamName, selectedRound, selectedMap]);

  const availableRounds = mode === 'player' ? playerReport?.availableRounds || [] : teamReport?.availableRounds || [];
  const availableMaps = mode === 'player' ? playerReport?.availableMaps || [] : teamReport?.availableMaps || [];

  const filterSummary = useMemo(() => {
    const parts: string[] = [];
    parts.push(selectedRound === 'ALL' ? 'Todas as rodadas' : `Rodada ${selectedRound}`);
    if (selectedMap !== 'ALL') parts.push(selectedMap);
    return parts.join(' · ');
  }, [selectedRound, selectedMap]);

  // Build pages/slides
  const pages = useMemo(() => {
    if (mode === 'player' && playerReport) {
      return buildPlayerDossierPages(playerReport, { theme, layoutMode, sections, filterSummary });
    }
    if (mode === 'team' && teamReport) {
      return buildTeamDossierPages(teamReport, { theme, layoutMode, sections, filterSummary });
    }
    return [];
  }, [mode, playerReport, teamReport, theme, layoutMode, sections, filterSummary]);

  // Clamp active slide index
  useEffect(() => {
    if (activeSlideIdx >= pages.length && pages.length > 0) {
      setActiveSlideIdx(pages.length - 1);
    }
  }, [pages.length, activeSlideIdx]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      slideStageRef.current?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  // Keyboard navigation in slides mode
  useEffect(() => {
    if (layoutMode !== 'slides') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        setActiveSlideIdx(i => Math.min(i + 1, pages.length - 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        setActiveSlideIdx(i => Math.max(i - 1, 0));
      } else if (e.key === 'Home') {
        e.preventDefault();
        setActiveSlideIdx(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setActiveSlideIdx(Math.max(0, pages.length - 1));
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'Escape' && showGrid) {
        setShowGrid(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [layoutMode, pages.length, showGrid, toggleFullscreen]);

  const pageWidth = layoutMode === 'slides' ? 1120 : 1123;
  const pageHeight = layoutMode === 'slides' ? 630 : 794;
  const targetEntityName = mode === 'player' ? selectedPlayerName : selectedTeamName;

  // Export REAL multi-page PDF via jsPDF + html2canvas
  const handleDownloadPDF = async () => {
    if (pages.length === 0) return;
    setExportError(null);
    setExportStatus({ active: true, current: 0, total: pages.length, label: 'Preparando páginas...' });

    try {
      // Wait 2 animation frames so offscreen staging DOM and Recharts SVGs fully settle
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 250))));

      const stage = exportStageRef.current;
      if (!stage) throw new Error('Container de exportação indisponível.');

      const nodes = Array.from(stage.querySelectorAll('.dossier-page')) as HTMLElement[];
      if (nodes.length === 0) throw new Error('Nenhuma página encontrada para exportar.');

      const pdfW = layoutMode === 'slides' ? 297 : 297;
      const pdfH = layoutMode === 'slides' ? 167.06 : 210;
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: layoutMode === 'slides' ? [pdfW, pdfH] : 'a4',
        compress: true,
      });

      const bgColor = theme === 'light' ? '#ffffff' : '#0c0f16';

      for (let i = 0; i < nodes.length; i++) {
        setExportStatus({
          active: true,
          current: i + 1,
          total: nodes.length,
          label: `Renderizando página ${i + 1} de ${nodes.length}...`,
        });

        const canvas = await html2canvas(nodes[i], {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: bgColor,
          logging: false,
          width: pageWidth,
          height: pageHeight,
          windowWidth: pageWidth,
          windowHeight: pageHeight,
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.92);
        if (i > 0) {
          doc.addPage(layoutMode === 'slides' ? [pdfW, pdfH] : 'a4', 'landscape');
        }
        doc.addImage(imgData, 'JPEG', 0, 0, pdfW, pdfH, undefined, 'FAST');
      }

      const safeName = targetEntityName.replace(/[^a-zA-Z0-9_-]/g, '_');
      const kindTag = mode === 'player' ? 'Jogador' : 'Equipe';
      const fmtTag = layoutMode === 'slides' ? 'Slides' : 'Relatorio';
      doc.save(`FFWSBR_${fmtTag}_${kindTag}_${safeName}.pdf`);
    } catch (err) {
      console.error('Erro ao exportar PDF:', err);
      setExportError('Não foi possível gerar o arquivo PDF automaticamente. Você pode usar o botão Imprimir para salvar em PDF.');
    } finally {
      setExportStatus({ active: false, current: 0, total: 0, label: '' });
    }
  };

  // Download active slide as PNG
  const handleDownloadActivePng = async () => {
    const stage = exportStageRef.current;
    if (!stage) return;
    const nodes = Array.from(stage.querySelectorAll('.dossier-page')) as HTMLElement[];
    const node = nodes[activeSlideIdx];
    if (!node) return;
    setExportError(null);
    setExportStatus({ active: true, current: 1, total: 1, label: 'Gerando imagem do slide...' });
    try {
      const canvas = await html2canvas(node, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: theme === 'light' ? '#ffffff' : '#0c0f16',
        logging: false,
        width: pageWidth,
        height: pageHeight,
      });
      const link = document.createElement('a');
      const safeName = targetEntityName.replace(/[^a-zA-Z0-9_-]/g, '_');
      link.download = `FFWSBR_Slide_${activeSlideIdx + 1}_${safeName}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Erro ao baixar slide PNG:', err);
      setExportError('Erro ao exportar imagem do slide.');
    } finally {
      setExportStatus({ active: false, current: 0, total: 0, label: '' });
    }
  };

  const activePage = pages[activeSlideIdx];

  return (
    <div className="space-y-5 pb-12">
      {/* ================================================================= */}
      {/* TOP CONTROL BAR (no-print) */}
      {/* ================================================================= */}
      <div className="no-print bg-[#10131c]/95 border border-white/10 rounded-xl p-4 sm:p-5 space-y-4">
        {/* Title row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}
            >
              Dossiê PDF & Slides
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Estatísticas · Classificações · Personagens · Killfeed, armas, vítimas, algozes e safes · Mapas · Gráficos com rótulos · Partida a partida
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Theme Switch */}
            <div className="flex items-center p-1 bg-black/50 border border-white/10 rounded-lg">
              <button
                onClick={() => setTheme('dark')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  theme === 'dark' ? 'bg-white/15 text-white' : 'text-slate-400 hover:text-white'
                }`}
                title="Visual escuro para apresentação em tela"
              >
                <Moon size={13} />
                <span>Escuro</span>
              </button>
              <button
                onClick={() => setTheme('light')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  theme === 'light' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
                }`}
                title="Visual claro em fundo branco ideal para impressão"
              >
                <Sun size={13} />
                <span>Claro</span>
              </button>
            </div>

            {/* Print button */}
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
              title="Abrir diálogo de impressão do navegador"
            >
              <Printer size={14} />
              <span>Imprimir</span>
            </button>

            {/* Primary Download PDF button */}
            <button
              onClick={handleDownloadPDF}
              disabled={exportStatus.active || pages.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-black text-xs font-bold transition-colors whitespace-nowrap"
            >
              {exportStatus.active ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span className="tabular-nums">
                    {exportStatus.total > 1 ? `${exportStatus.current}/${exportStatus.total}` : 'Exportando...'}
                  </span>
                </>
              ) : (
                <>
                  <Download size={14} />
                  <span>Baixar PDF ({pages.length} pág.)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Controls row: Target, Mode, Filters */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10">
          {/* Player / Team Toggle */}
          <div className="flex items-center p-1 bg-black/50 border border-white/10 rounded-lg">
            <button
              onClick={() => handleModeChange('player')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'player' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users size={13} />
              <span>Jogador</span>
            </button>
            <button
              onClick={() => handleModeChange('team')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'team' ? 'bg-amber-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield size={13} />
              <span>Equipe</span>
            </button>
          </div>

          {/* Target Dropdown */}
          {mode === 'player' ? (
            <select
              value={selectedPlayerName}
              onChange={(e) => handleSelectPlayer(e.target.value)}
              className="bg-black/60 border border-white/15 text-white text-xs font-semibold px-3 py-2 rounded-lg focus:outline-none focus:border-amber-500 max-w-[260px]"
            >
              {playersList.map(p => (
                <option key={p.name} value={p.name} className="bg-[#111520] text-white">
                  {p.name} ({p.team || 'Sem time'} · {p.kills} abates)
                </option>
              ))}
            </select>
          ) : (
            <select
              value={selectedTeamName}
              onChange={(e) => handleSelectTeam(e.target.value)}
              className="bg-black/60 border border-white/15 text-white text-xs font-semibold px-3 py-2 rounded-lg focus:outline-none focus:border-amber-500 max-w-[260px]"
            >
              {teamsList.map(t => (
                <option key={t.name} value={t.name} className="bg-[#111520] text-white">
                  #{t.rank} {t.name} ({t.pts} pts · {t.b} B)
                </option>
              ))}
            </select>
          )}

          {/* Round Filter */}
          <div className="flex items-center gap-1.5 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs">
            <Filter size={12} className="text-slate-400" />
            <span className="text-slate-400">Rodada:</span>
            <select
              value={selectedRound}
              onChange={(e) => {
                setSelectedRound(e.target.value);
                setActiveSlideIdx(0);
              }}
              className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-[#111520]">Todas</option>
              {availableRounds.map(r => (
                <option key={r} value={r} className="bg-[#111520]">Rodada {r}</option>
              ))}
            </select>
          </div>

          {/* Map Filter */}
          <div className="flex items-center gap-1.5 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs">
            <span className="text-slate-400">Mapa:</span>
            <select
              value={selectedMap}
              onChange={(e) => {
                setSelectedMap(e.target.value);
                setActiveSlideIdx(0);
              }}
              className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-[#111520]">Todos</option>
              {availableMaps.map(m => (
                <option key={m} value={m} className="bg-[#111520]">{m}</option>
              ))}
            </select>
          </div>

          {/* Layout Format Switch: PDF | Slides */}
          <div className="flex items-center p-1 bg-black/50 border border-white/10 rounded-lg ml-auto">
            <button
              onClick={() => {
                setLayoutMode('pdf');
                setShowGrid(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                layoutMode === 'pdf' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText size={13} />
              <span>Relatório PDF</span>
            </button>
            <button
              onClick={() => {
                setLayoutMode('slides');
                setActiveSlideIdx(0);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                layoutMode === 'slides' ? 'bg-white text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Presentation size={13} />
              <span>Slides (16:9)</span>
            </button>
          </div>
        </div>

        {/* Section toggles */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/5 text-xs">
          <span className="text-slate-400 mr-1">Seções incluídas:</span>
          {SECTION_META.map(sec => {
            const active = sections[sec.key];
            return (
              <button
                key={sec.key}
                onClick={() => toggleSection(sec.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                    : 'bg-black/30 border-white/10 text-slate-500 hover:text-slate-300'
                }`}
              >
                {active && <Check size={11} />}
                <span>{sec.label}</span>
              </button>
            );
          })}
          <span className="ml-auto text-[11px] text-slate-400 tabular-nums">
            Total: {pages.length} {layoutMode === 'slides' ? 'slides' : 'páginas'}
          </span>
        </div>

        {/* Progress or Error feedback */}
        {exportStatus.active && (
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
            <Loader2 size={14} className="animate-spin shrink-0" />
            <span className="flex-1">{exportStatus.label}</span>
            <span className="tabular-nums font-bold">
              {exportStatus.total > 0 ? `${Math.round((exportStatus.current / exportStatus.total) * 100)}%` : ''}
            </span>
          </div>
        )}
        {exportError && (
          <div className="px-3.5 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-300">
            {exportError}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* EMPTY STATE */}
      {/* ================================================================= */}
      {pages.length === 0 ? (
        <div className="bg-[#10131c] border border-white/10 rounded-xl p-16 text-center text-slate-400 text-sm">
          {data.loading
            ? 'Carregando dados da competição...'
            : 'Nenhum dado encontrado para a seleção e filtros escolhidos.'}
        </div>
      ) : layoutMode === 'slides' ? (
        /* ================================================================= */
        /* SLIDES DECK VIEW (16:9 interactive) */
        /* ================================================================= */
        <div
          ref={slideStageRef}
          className={`space-y-3 ${isFullscreen ? 'bg-[#07090e] p-6 flex flex-col justify-center min-h-screen' : ''}`}
        >
          {/* Slide controls bar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-[#10131c] border border-white/10 rounded-xl px-4 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-bold text-amber-400 tabular-nums shrink-0">
                Slide {activeSlideIdx + 1} / {pages.length}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-200 font-medium truncate">
                {activePage?.title}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setActiveSlideIdx(i => Math.max(i - 1, 0))}
                disabled={activeSlideIdx === 0}
                className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 disabled:opacity-30 text-white"
                title="Slide anterior (←)"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setActiveSlideIdx(i => Math.min(i + 1, pages.length - 1))}
                disabled={activeSlideIdx >= pages.length - 1}
                className="p-1.5 rounded-md bg-white/5 hover:bg-white/10 disabled:opacity-30 text-white"
                title="Próximo slide (→)"
              >
                <ChevronRight size={16} />
              </button>
              <button
                onClick={() => setShowGrid(g => !g)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  showGrid ? 'bg-amber-500 text-black' : 'bg-white/5 hover:bg-white/10 text-slate-200'
                }`}
                title="Visão geral em grade"
              >
                <Grid size={13} />
                <span className="hidden sm:inline">Grade</span>
              </button>
              <button
                onClick={handleDownloadActivePng}
                disabled={exportStatus.active}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium"
                title="Baixar este slide como PNG"
              >
                <ImageIcon size={13} />
                <span className="hidden sm:inline">PNG</span>
              </button>
              <button
                onClick={toggleFullscreen}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium"
                title="Tela cheia (F)"
              >
                {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
              </button>
            </div>
          </div>

          {/* Grid Overview */}
          {showGrid ? (
            <div className="no-print grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 bg-[#10131c] border border-white/10 rounded-xl p-4">
              {pages.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setActiveSlideIdx(idx);
                    setShowGrid(false);
                  }}
                  className={`text-left p-3.5 rounded-lg border transition-colors ${
                    idx === activeSlideIdx
                      ? 'bg-amber-500/15 border-amber-500/60 text-white'
                      : 'bg-black/40 border-white/10 hover:border-white/25 text-slate-300'
                  }`}
                >
                  <div className="text-[10px] font-semibold tabular-nums text-amber-400">
                    Slide {idx + 1}
                  </div>
                  <div className="text-xs font-bold mt-1 line-clamp-2">{p.title}</div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">{p.subtitle}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="no-print rounded-xl overflow-hidden shadow-2xl">
              <ScaledPage width={pageWidth} height={pageHeight}>
                {activePage?.render()}
              </ScaledPage>
            </div>
          )}

          {/* Slide strip navigator */}
          <div className="no-print flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => {
                  setActiveSlideIdx(idx);
                  setShowGrid(false);
                }}
                className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 border transition-colors ${
                  idx === activeSlideIdx
                    ? 'bg-amber-500 text-black border-amber-400 font-bold'
                    : 'bg-[#10131c] text-slate-400 border-white/10 hover:text-white'
                }`}
              >
                {idx + 1}. {p.title.length > 26 ? `${p.title.slice(0, 26)}…` : p.title}
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* PDF PREVIEW VIEW (All A4 Landscape pages stacked vertically) */
        /* ================================================================= */
        <div className="no-print space-y-6">
          {/* Quick jump strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => {
                  const el = document.getElementById(`preview-${p.id}`);
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 bg-[#10131c] border border-white/10 text-slate-300 hover:border-amber-500/50 hover:text-white transition-colors"
              >
                P{idx + 1}: {p.title.length > 24 ? `${p.title.slice(0, 24)}…` : p.title}
              </button>
            ))}
          </div>

          {pages.map(p => (
            <div key={p.id} id={`preview-${p.id}`} className="scroll-mt-24 shadow-2xl rounded-sm overflow-hidden">
              <ScaledPage width={pageWidth} height={pageHeight}>
                {p.render()}
              </ScaledPage>
            </div>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* UNSCALED STAGING CONTAINER FOR CRISP PDF / PNG EXPORT & PRINT */}
      {/* ================================================================= */}
      <div
        ref={exportStageRef}
        aria-hidden="true"
        className="fixed -left-[20000px] top-0 pointer-events-none -z-10 print:static print:left-auto print:top-auto print:z-auto print:pointer-events-auto print:block"
      >
        {pages.map(p => (
          <div key={`export-${p.id}`} style={{ pageBreakAfter: 'always', breakAfter: 'page' }}>
            {p.render()}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReportBuilder;
