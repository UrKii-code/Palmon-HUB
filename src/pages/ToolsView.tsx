import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  RotateCcw,
  Timer,
  Calculator,
  Scale,
  Users,
  Compass,
  Info,
  FileSpreadsheet,
} from 'lucide-react';
import { useCompanion } from '../context/CompanionContext';
import { useToast } from '../context/ToastContext';
import { NavRoute, PlannerTask } from '../types/companion';
import { PalmonAvatar } from '../components/common/PalmonAvatar';
import { GoogleSheetsSyncPanel } from '../components/tools/GoogleSheetsSyncPanel';
import { cn, getNextServerReset } from '../lib/utils';

interface ToolsViewProps {
  onNavigate: (route: NavRoute, id?: string) => void;
}

type ToolTab = 'checklist' | 'timer' | 'power' | 'compare' | 'squad' | 'season-prep' | 'sheets';

export const ToolsView: React.FC<ToolsViewProps> = ({ onNavigate }) => {
  const {
    palmon,
    titles,
    seasons,
    preferences,
    toggleChecklistTask,
    addChecklistTask,
    removeChecklistTask,
    resetChecklistCadence,
    updatePlannerSettings,
    toggleSeasonPrepItem,
    setSquadSlot,
  } = useCompanion();
  const { showToast, confirmAction } = useToast();

  const [tab, setTab] = useState<ToolTab>('checklist');

  // Checklist creation state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCadence, setNewTaskCadence] = useState<'daily' | 'weekly'>('daily');
  const [newTaskCategory, setNewTaskCategory] =
    useState<PlannerTask['category']>('Custom');

  // Pure Math Build Timer State
  const [baseHours, setBaseHours] = useState<number>(24);
  const [baseMinutes, setBaseMinutes] = useState<number>(0);
  const [speedBonusPct, setSpeedBonusPct] = useState<number>(35);
  const [guildHelpsCount, setGuildHelpsCount] = useState<number>(15);
  const [minsPerHelp, setMinsPerHelp] = useState<number>(3);

  // User-entered Power Breakdown State
  const [buildingPower, setBuildingPower] = useState<number>(0);
  const [researchPower, setResearchPower] = useState<number>(0);
  const [palmonPower, setPalmonPower] = useState<number>(0);
  const [squadGearPower, setSquadGearPower] = useState<number>(0);

  // Quick Comparison State
  const [comparePalmonA, setComparePalmonA] = useState<string>(palmon[0]?.id || '');
  const [comparePalmonB, setComparePalmonB] = useState<string>(palmon[1]?.id || '');
  const [compareTitleA, setCompareTitleA] = useState<string>(titles[0]?.id || '');
  const [compareTitleB, setCompareTitleB] = useState<string>(titles[1]?.id || '');

  const dailyTasks = preferences.dailyChecklist.filter((t) => t.cadence === 'daily');
  const weeklyTasks = preferences.dailyChecklist.filter((t) => t.cadence === 'weekly');
  const dailyDone = dailyTasks.filter((t) => t.completed).length;
  const weeklyDone = weeklyTasks.filter((t) => t.completed).length;
  const dailyPct = dailyTasks.length > 0 ? Math.round((dailyDone / dailyTasks.length) * 100) : 0;

  const resetCountdown = getNextServerReset(
    preferences.plannerSettings.serverResetHourUtc,
    preferences.plannerSettings.serverResetMinuteUtc
  );

  // Pure mathematical timer calculation (clearly explained as formula math)
  const timerResult = useMemo(() => {
    const rawMinutes = Math.max(0, baseHours * 60 + baseMinutes);
    const multiplier = 1 + Math.max(0, speedBonusPct) / 100;
    const afterSpeedBonus = rawMinutes / multiplier;
    const helpReduction = Math.max(0, guildHelpsCount) * Math.max(0, minsPerHelp);
    const finalMinutes = Math.max(0, Math.round(afterSpeedBonus - helpReduction));
    return {
      rawMinutes,
      afterSpeedBonus: Math.round(afterSpeedBonus),
      helpReduction,
      finalHours: Math.floor(finalMinutes / 60),
      finalRemainderMins: finalMinutes % 60,
    };
  }, [baseHours, baseMinutes, speedBonusPct, guildHelpsCount, minsPerHelp]);

  const totalEnteredPower =
    Math.max(0, buildingPower) +
    Math.max(0, researchPower) +
    Math.max(0, palmonPower) +
    Math.max(0, squadGearPower);

  const activeSeasonData =
    seasons.find((s) => s.id === preferences.currentSeason) || seasons[0];

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addChecklistTask(newTaskTitle, newTaskCadence, newTaskCategory);
    setNewTaskTitle('');
    showToast('Task added to browser checklist');
  };

  const handleResetCadence = async (cadence: 'daily' | 'weekly') => {
    const ok = await confirmAction({
      title: `Reset ${cadence} checklist?`,
      message: `Unchecks all ${cadence} tasks in this browser.`,
      confirmLabel: 'Reset Tasks',
    });
    if (ok) {
      resetChecklistCadence(cadence);
      showToast(`${cadence === 'daily' ? 'Daily' : 'Weekly'} tasks reset`);
    }
  };

  const palmonA = palmon.find((p) => p.id === comparePalmonA);
  const palmonB = palmon.find((p) => p.id === comparePalmonB);
  const titleA = titles.find((t) => t.id === compareTitleA);
  const titleB = titles.find((t) => t.id === compareTitleB);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#F5F7F5]">
          Planner &amp; Player Tools
        </h2>
        <p className="mt-1 text-sm text-[#A6B0A8]">
          Browser-local daily/weekly checklists, pure-math build timer calculator, personal power
          breakdown tracker, Palmon &amp; Title comparisons, and squad role planner.
        </p>
      </div>

      {/* Browser-Only Notice */}
      <div className="rounded-xl border border-[#78E39B]/30 bg-[#78E39B]/5 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-[#78E39B] shrink-0 mt-0.5" />
        <p className="text-xs text-[#A6B0A8] leading-relaxed">
          All checklists, squad slots, and tool settings are stored locally in your current
          browser&apos;s <code className="font-mono text-[#F5F7F5]">localStorage</code>. No account
          is required, and data does not sync across devices.
        </p>
      </div>

      {/* Tool Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {[
          { id: 'checklist', label: 'Daily & Weekly Checklist', icon: CheckSquare },
          { id: 'timer', label: 'Build Timer Math', icon: Timer },
          { id: 'power', label: 'Power Breakdown', icon: Calculator },
          { id: 'compare', label: 'Palmon & Title Compare', icon: Scale },
          { id: 'squad', label: 'Squad Role Planner', icon: Users },
          { id: 'season-prep', label: 'Season Prep', icon: Compass },
          { id: 'sheets', label: 'Google Sheets Sync', icon: FileSpreadsheet },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as ToolTab)}
              className={cn(
                'min-h-[40px] inline-flex items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors',
                active
                  ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                  : 'border-[#343E37] bg-[#191F1B] text-[#A6B0A8] hover:text-[#F5F7F5]'
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Daily & Weekly Checklist */}
      {tab === 'checklist' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* Progress & Reset Bar */}
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#A6B0A8]">
                    Daily Completion · Next UTC reset in{' '}
                    <span className="font-mono text-[#F5C76B] tabular-nums">
                      {resetCountdown.hoursLeft}h {resetCountdown.minutesLeft}m
                    </span>
                  </p>
                  <p className="text-lg font-bold text-[#F5F7F5] tabular-nums mt-0.5">
                    {dailyDone} / {dailyTasks.length} completed ({dailyPct}%)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleResetCadence('daily')}
                    className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-medium text-[#F5F7F5]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#78E39B]" />
                    <span>Reset Daily</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleResetCadence('weekly')}
                    className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-medium text-[#F5F7F5]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#9DB8FF]" />
                    <span>Reset Weekly</span>
                  </button>
                </div>
              </div>

              <div className="h-2.5 w-full rounded-full bg-[#111512] overflow-hidden">
                <div
                  className="h-full bg-[#78E39B] transition-[width] duration-300"
                  style={{ width: `${dailyPct}%` }}
                />
              </div>
            </div>

            {/* Daily Tasks */}
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#78E39B]">Daily Tasks</h3>
              <div className="space-y-2">
                {dailyTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#343E37] bg-[#202923] px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleChecklistTask(t.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left"
                    >
                      {t.completed ? (
                        <CheckSquare className="h-4 w-4 text-[#78E39B] shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-[#A6B0A8] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'text-xs sm:text-sm font-medium',
                            t.completed ? 'line-through text-[#A6B0A8]' : 'text-[#F5F7F5]'
                          )}
                        >
                          {t.title}
                        </p>
                        <p className="text-[11px] text-[#A6B0A8]">{t.category}</p>
                      </div>
                    </button>
                    {t.isCustom && (
                      <button
                        type="button"
                        onClick={() => removeChecklistTask(t.id)}
                        aria-label={`Delete ${t.title}`}
                        className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#A6B0A8] hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Weekly Tasks */}
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#9DB8FF]">Weekly Tasks</h3>
                <span className="text-xs text-[#A6B0A8] tabular-nums">
                  {weeklyDone}/{weeklyTasks.length} completed
                </span>
              </div>
              <div className="space-y-2">
                {weeklyTasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#343E37] bg-[#202923] px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => toggleChecklistTask(t.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left"
                    >
                      {t.completed ? (
                        <CheckSquare className="h-4 w-4 text-[#9DB8FF] shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-[#A6B0A8] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={cn(
                            'text-xs sm:text-sm font-medium',
                            t.completed ? 'line-through text-[#A6B0A8]' : 'text-[#F5F7F5]'
                          )}
                        >
                          {t.title}
                        </p>
                        <p className="text-[11px] text-[#A6B0A8]">{t.category}</p>
                      </div>
                    </button>
                    {t.isCustom && (
                      <button
                        type="button"
                        onClick={() => removeChecklistTask(t.id)}
                        aria-label={`Delete ${t.title}`}
                        className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#A6B0A8] hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Add Task + Reset Time */}
          <div className="lg:col-span-4 space-y-5">
            <form
              onSubmit={handleAddTask}
              className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3"
            >
              <h3 className="text-sm font-semibold text-[#F5F7F5]">Add Custom Task</h3>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="e.g., Request Builder Title before HQ..."
                className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={newTaskCadence}
                  onChange={(e) => setNewTaskCadence(e.target.value as 'daily' | 'weekly')}
                  className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-2.5 text-xs text-[#F5F7F5]"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
                <select
                  value={newTaskCategory}
                  onChange={(e) => setNewTaskCategory(e.target.value as PlannerTask['category'])}
                  className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-2.5 text-xs text-[#F5F7F5]"
                >
                  <option value="Custom">Custom</option>
                  <option value="Daily Missions">Daily Missions</option>
                  <option value="Guild Activities">Guild Activities</option>
                  <option value="Event Tasks">Event Tasks</option>
                  <option value="Building Upgrades">Building Upgrades</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#78E39B] text-xs font-semibold text-[#111512]"
              >
                <Plus className="h-4 w-4" />
                <span>Add to Browser Checklist</span>
              </button>
            </form>

            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#F5F7F5]">Server Reset Hour (UTC)</h3>
              <p className="text-[11px] text-[#A6B0A8]">
                Adjust to match your server&apos;s exact daily reset UTC hour.
              </p>
              <div className="flex items-center gap-2">
                <label className="text-xs text-[#A6B0A8]">UTC Hour:</label>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={preferences.plannerSettings.serverResetHourUtc}
                  onChange={(e) =>
                    updatePlannerSettings({
                      serverResetHourUtc: Math.min(23, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-20 min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5] tabular-nums"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Build Timer Math Calculator */}
      {tab === 'timer' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#F5F7F5]">
              Build / Research Timer Math Calculator
            </h3>
            <p className="text-xs text-[#A6B0A8]">
              Pure mathematical estimate using the standard formula{' '}
              <code className="font-mono text-[#78E39B]">
                (BaseTime / (1 + SpeedBonus%)) - (GuildHelps × MinsPerHelp)
              </code>
              . Verify your actual in-game speed bonus and help cap before burning speed-ups.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#A6B0A8] mb-1">Base Hours</label>
                <input
                  type="number"
                  min={0}
                  value={baseHours}
                  onChange={(e) => setBaseHours(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#A6B0A8] mb-1">Base Minutes</label>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={baseMinutes}
                  onChange={(e) => setBaseMinutes(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#A6B0A8] mb-1">Speed Bonus (%)</label>
                <input
                  type="number"
                  min={0}
                  value={speedBonusPct}
                  onChange={(e) => setSpeedBonusPct(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#A6B0A8] mb-1">Expected Guild Helps</label>
                <input
                  type="number"
                  min={0}
                  value={guildHelpsCount}
                  onChange={(e) => setGuildHelpsCount(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[#A6B0A8] mb-1">
                  Minutes Reduced per Guild Help
                </label>
                <input
                  type="number"
                  min={0}
                  value={minsPerHelp}
                  onChange={(e) => setMinsPerHelp(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#343E37] bg-[#202923] p-6 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold text-[#78E39B]">Estimated Remaining Duration</p>
            <p className="font-display text-4xl font-bold text-[#F5F7F5] tabular-nums">
              {timerResult.finalHours}h {timerResult.finalRemainderMins}m
            </p>
            <div className="space-y-1.5 text-xs text-[#A6B0A8] pt-3 border-t border-[#343E37] tabular-nums">
              <p>Base duration: {timerResult.rawMinutes} minutes</p>
              <p>After +{speedBonusPct}% speed bonus: {timerResult.afterSpeedBonus} minutes</p>
              <p>Guild Help reduction: -{timerResult.helpReduction} minutes</p>
            </div>
          </div>
        </div>
      )}

      {/* Power Breakdown Calculator */}
      {tab === 'power' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#F5F7F5]">
              Power Breakdown Tracker (User Input)
            </h3>
            <p className="text-xs text-[#A6B0A8]">
              Enter the exact category power values shown in your in-game profile to inspect your
              distribution.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#A6B0A8] mb-1">Building Power</label>
                <input
                  type="number"
                  min={0}
                  value={buildingPower}
                  onChange={(e) => setBuildingPower(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#A6B0A8] mb-1">Research Power</label>
                <input
                  type="number"
                  min={0}
                  value={researchPower}
                  onChange={(e) => setResearchPower(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#A6B0A8] mb-1">Palmon Roster Power</label>
                <input
                  type="number"
                  min={0}
                  value={palmonPower}
                  onChange={(e) => setPalmonPower(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[#A6B0A8] mb-1">Squad / Gear / Other</label>
                <input
                  type="number"
                  min={0}
                  value={squadGearPower}
                  onChange={(e) => setSquadGearPower(Number(e.target.value) || 0)}
                  className="w-full min-h-[42px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-sm text-[#F5F7F5] tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#343E37] bg-[#202923] p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#F5C76B]">Entered Total Power</p>
              <p className="font-display text-3xl font-bold text-[#F5F7F5] tabular-nums mt-1">
                {totalEnteredPower.toLocaleString()}
              </p>
            </div>
            <div className="space-y-2.5 text-xs tabular-nums">
              {[
                { label: 'Buildings', val: buildingPower, color: 'bg-[#78E39B]' },
                { label: 'Research', val: researchPower, color: 'bg-[#9DB8FF]' },
                { label: 'Palmon', val: palmonPower, color: 'bg-[#F5C76B]' },
                { label: 'Squad & Gear', val: squadGearPower, color: 'bg-emerald-400' },
              ].map((row) => {
                const pct =
                  totalEnteredPower > 0 ? Math.round((row.val / totalEnteredPower) * 100) : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-[#A6B0A8]">
                      <span>{row.label}</span>
                      <span>
                        {row.val.toLocaleString()} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#111512] overflow-hidden">
                      <div className={cn('h-full', row.color)} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Quick Side-by-Side Comparison */}
      {tab === 'compare' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#78E39B]">Palmon Comparison</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={comparePalmonA}
                onChange={(e) => setComparePalmonA(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-2.5 text-xs text-[#F5F7F5]"
              >
                {palmon.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={comparePalmonB}
                onChange={(e) => setComparePalmonB(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-2.5 text-xs text-[#F5F7F5]"
              >
                {palmon.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            {palmonA && palmonB && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[palmonA, palmonB].map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#343E37] bg-[#202923] p-3.5 space-y-2"
                  >
                    <p className="font-semibold text-[#F5F7F5]">{item.name}</p>
                    <p className="text-[#78E39B]">
                      {item.element} · {item.role}
                    </p>
                    <p className="text-[#A6B0A8]">F2P: {item.f2pUsability}</p>
                    <p className="text-[#A6B0A8] leading-relaxed">{item.recommendedUse}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#F5C76B]">Title Comparison</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={compareTitleA}
                onChange={(e) => setCompareTitleA(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-2.5 text-xs text-[#F5F7F5]"
              >
                {titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <select
                value={compareTitleB}
                onChange={(e) => setCompareTitleB(e.target.value)}
                className="min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-2.5 text-xs text-[#F5F7F5]"
              >
                {titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            {titleA && titleB && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[titleA, titleB].map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#343E37] bg-[#202923] p-3.5 space-y-2"
                  >
                    <p className="font-semibold text-[#F5F7F5]">{item.name}</p>
                    <p className="text-[#F5C76B]">{item.category}</p>
                    <p className="text-[#78E39B]">{item.benefits}</p>
                    <p className="text-[#A6B0A8]">{item.duration}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5-Slot Squad Role/Element Planner */}
      {tab === 'squad' && (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-[#F5F7F5]">
              5-Slot Squad Role &amp; Element Planner
            </h3>
            <p className="text-xs text-[#A6B0A8] mt-1">
              Plan frontline (Slots 1–2) and backline (Slots 3–5) role coverage cleanly without
              invented power scores.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {preferences.savedSquadSlots.map((slotId, idx) => {
              const unit = palmon.find((p) => p.id === slotId) || null;
              const rowLabel = idx < 2 ? 'Front Row' : 'Back Row';
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#343E37] bg-[#202923] p-4 space-y-3"
                >
                  <p className="text-[11px] font-semibold text-[#78E39B]">
                    Slot {idx + 1} · {rowLabel}
                  </p>
                  {unit ? (
                    <div className="flex items-center gap-2.5">
                      <PalmonAvatar name={unit.name} element={unit.element} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#F5F7F5] truncate">{unit.name}</p>
                        <p className="text-[11px] text-[#A6B0A8]">
                          {unit.element} · {unit.role}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#A6B0A8] py-2">Empty Slot</p>
                  )}

                  <select
                    aria-label={`Select Palmon for Slot ${idx + 1}`}
                    value={slotId || ''}
                    onChange={(e) => setSquadSlot(idx, e.target.value || null)}
                    className="w-full min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] px-2.5 text-xs text-[#F5F7F5]"
                  >
                    <option value="">Empty</option>
                    {palmon.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.role})
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Season Prep */}
      {tab === 'season-prep' && (
        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[#F5F7F5]">
                {activeSeasonData.name} — Preparation Checklist
              </h3>
              <p className="text-xs text-[#A6B0A8]">
                Switch active season in the sidebar or Season Guides page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('seasons', activeSeasonData.id)}
              className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#202923] px-3.5 text-xs font-semibold text-[#78E39B]"
            >
              Open Full {activeSeasonData.id} Hub
            </button>
          </div>

          <div className="space-y-2.5">
            {activeSeasonData.preparationChecklist.map((item, idx) => {
              const checkId = `${activeSeasonData.id}_prep_${idx}`;
              const checked = preferences.seasonPrepCheckedIds.includes(checkId);
              return (
                <button
                  key={checkId}
                  type="button"
                  onClick={() => toggleSeasonPrepItem(checkId)}
                  className="w-full flex items-center gap-3 rounded-xl border border-[#343E37] bg-[#202923] p-3.5 text-left"
                >
                  {checked ? (
                    <CheckSquare className="h-4 w-4 text-[#78E39B] shrink-0" />
                  ) : (
                    <Square className="h-4 w-4 text-[#A6B0A8] shrink-0" />
                  )}
                  <span
                    className={cn(
                      'text-xs sm:text-sm',
                      checked ? 'line-through text-[#A6B0A8]' : 'text-[#F5F7F5]'
                    )}
                  >
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional Google Sheets Sync */}
      {tab === 'sheets' && <GoogleSheetsSyncPanel />}
    </div>
  );
};
