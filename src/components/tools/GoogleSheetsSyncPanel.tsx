import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  FileSpreadsheet,
  FolderOpen,
  RefreshCw,
  Plus,
  Upload,
  Download,
  ExternalLink,
  LogOut,
  Search,
  AlertTriangle,
  CheckCircle2,
  Send,
  Database,
} from 'lucide-react';
import { useCompanion } from '../../context/CompanionContext';
import { useToast } from '../../context/ToastContext';
import {
  clearCachedAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../../lib/googleWorkspaceAuth';
import {
  appendSheetRows,
  createPalmonSpreadsheet,
  DriveSpreadsheetFile,
  extractSpreadsheetId,
  getSpreadsheetMetadata,
  GoogleApiError,
  isSafeHttpsUrl,
  listUserSpreadsheets,
  readSheetValues,
  SpreadsheetMetadata,
  writeSheetValues,
} from '../../lib/googleSheetsClient';
import {
  buildPalmanacMasterSheetRows,
  CONNECTED_PALMANAC_SHEET_URL,
  CONNECTED_PALMANAC_SPREADSHEET_ID,
  isPalmanacFormatRows,
} from '../../lib/palmanacSheetSync';
import {
  CONNECTED_TITLES_SHEET_URL,
  CONNECTED_TRAITS_SHEET_URL,
  isTitlesFormatRows,
} from '../../lib/titlesSheetSync';
import { isTraitsFormatRows } from '../../lib/traitsSheetSync';
import { cn } from '../../lib/utils';

type ExportDataset =
  | 'palmanac-master'
  | 'roster-saved'
  | 'roster-all'
  | 'checklist'
  | 'squad';

export const GoogleSheetsSyncPanel: React.FC = () => {
  const {
    palmon,
    preferences,
    sheetSyncState,
    titlesSyncState,
    traitsSyncState,
    traitsSheetRowsCount,
    refreshPalmanacFromSheet,
    refreshTitlesFromSheet,
    refreshTraitsFromSheet,
    addChecklistTask,
  } = useCompanion();
  const { showToast, confirmAction } = useToast();

  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [driveSearch, setDriveSearch] = useState('');
  const [spreadsheets, setSpreadsheets] = useState<DriveSpreadsheetFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  const [manualUrlInput, setManualUrlInput] = useState(CONNECTED_PALMANAC_SHEET_URL);
  const [newSheetTitle, setNewSheetTitle] = useState('PALMON HUB Tracker');
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);

  const [activeSheet, setActiveSheet] = useState<SpreadsheetMetadata | null>(null);
  const [selectedTab, setSelectedTab] = useState<string>('');
  const [sheetRows, setSheetRows] = useState<string[][]>([]);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);
  const [isWritingSheet, setIsWritingSheet] = useState(false);

  const [exportDataset, setExportDataset] = useState<ExportDataset>('palmanac-master');
  const [appendText, setAppendText] = useState('');
  const [apiError, setApiError] = useState<string | null>(null);

  const handleApiFailure = useCallback(
    (err: unknown, fallbackMessage: string) => {
      if (err instanceof GoogleApiError && err.status === 401) {
        clearCachedAccessToken();
        setNeedsAuth(true);
        const msg = 'Your Google session expired. Please sign in with Google again.';
        setApiError(msg);
        showToast(msg, 'warning');
        return;
      }
      const msg = err instanceof Error ? err.message : fallbackMessage;
      setApiError(msg);
      showToast(msg, 'error');
    },
    [showToast]
  );

  const openSpreadsheetById = useCallback(
    async (spreadsheetId: string, preferredTab?: string) => {
      const token = await getAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }

      setIsLoadingSheet(true);
      setApiError(null);
      try {
        const meta = await getSpreadsheetMetadata(token, spreadsheetId);
        setActiveSheet(meta);

        const nextTab =
          preferredTab && meta.sheets.some((s) => s.title === preferredTab)
            ? preferredTab
            : meta.sheets[0]?.title || '';
        setSelectedTab(nextTab);

        if (nextTab) {
          const rows = await readSheetValues(token, meta.spreadsheetId, nextTab);
          setSheetRows(rows);
        } else {
          setSheetRows([]);
        }
      } catch (err) {
        handleApiFailure(err, 'Unable to open the selected Google Sheet.');
      } finally {
        setIsLoadingSheet(false);
      }
    },
    [handleApiFailure]
  );

  const loadDriveSpreadsheets = useCallback(
    async (queryText?: string) => {
      const token = await getAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }

      setIsLoadingFiles(true);
      setApiError(null);
      try {
        const files = await listUserSpreadsheets(token, queryText);
        setSpreadsheets(files);
      } catch (err) {
        handleApiFailure(err, 'Unable to load Google Drive spreadsheets.');
      } finally {
        setIsLoadingFiles(false);
      }
    },
    [handleApiFailure]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
        void loadDriveSpreadsheets();
        void openSpreadsheetById(CONNECTED_PALMANAC_SPREADSHEET_ID);
      },
      (knownUser) => {
        setUser(knownUser);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, [loadDriveSpreadsheets, openSpreadsheetById]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setApiError(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setNeedsAuth(false);
      showToast('Connected to Google Sheets', 'success');
      await Promise.all([
        loadDriveSpreadsheets(driveSearch),
        openSpreadsheetById(CONNECTED_PALMANAC_SPREADSHEET_ID),
      ]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Google sign-in was cancelled or blocked.';
      setApiError(msg);
      showToast(msg, 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setSpreadsheets([]);
    setActiveSheet(null);
    setSelectedTab('');
    setSheetRows([]);
    setApiError(null);
    showToast('Signed out from Google Workspace', 'info');
  };

  const handleRefreshConnectedPalmanac = async () => {
    try {
      const [palCount, titleCount, traitCount] = await Promise.all([
        refreshPalmanacFromSheet(),
        refreshTitlesFromSheet(),
        refreshTraitsFromSheet(),
      ]);
      showToast(
        `Synced ${palCount} Palmanac forms, ${titleCount} titles, and ${traitCount} traits from Google Sheet`,
        'success'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sync connected Google Sheet.';
      showToast(msg, 'error');
    }
  };

  const handleTabChange = async (nextTab: string) => {
    setSelectedTab(nextTab);
    if (!activeSheet || !nextTab) return;
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    setIsLoadingSheet(true);
    setApiError(null);
    try {
      const rows = await readSheetValues(token, activeSheet.spreadsheetId, nextTab);
      setSheetRows(rows);
    } catch (err) {
      handleApiFailure(err, 'Unable to read tab values.');
    } finally {
      setIsLoadingSheet(false);
    }
  };

  const handleOpenManualUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractSpreadsheetId(manualUrlInput);
    if (!id) {
      showToast('Paste a valid Google Sheets URL or spreadsheet ID', 'warning');
      return;
    }
    await openSpreadsheetById(id);
  };

  const handleCreateSpreadsheet = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newSheetTitle.trim() || 'PALMON HUB Tracker';
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    const confirmed = await confirmAction({
      title: 'Create new Google Sheet?',
      message: `This will create a new spreadsheet named "${cleanTitle}" in your Google Drive with tabs for Palmanac Roster, Checklist, and Squad Planner.`,
      confirmLabel: 'Create Sheet',
    });
    if (!confirmed) return;

    setIsCreatingSheet(true);
    setApiError(null);
    try {
      const created = await createPalmonSpreadsheet(token, cleanTitle);
      setActiveSheet(created);
      const firstTab = created.sheets[0]?.title || '';
      setSelectedTab(firstTab);
      setSheetRows([]);
      showToast(`Created "${created.title}" in Google Drive`, 'success');
      await loadDriveSpreadsheets(driveSearch);
    } catch (err) {
      handleApiFailure(err, 'Failed to create spreadsheet.');
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const exportRowsPayload = useMemo(() => {
    const realPalmon = palmon.filter((p) => p.verificationStatus !== 'Sample Content');

    switch (exportDataset) {
      case 'palmanac-master': {
        const rows = buildPalmanacMasterSheetRows(palmon);
        return {
          label: `Palmanac Master Sheet (${rows.length - 1} Palmon lines)`,
          rows,
        };
      }
      case 'roster-all': {
        return {
          label: `Full Palmanac Roster (${realPalmon.length} forms)`,
          rows: [
            ['Name', 'Rarity', 'Element', 'Evolution Stage', 'Formation Row', 'Favorited', 'Owned'],
            ...realPalmon.map((p) => [
              p.name,
              p.rarity,
              p.element,
              p.evolutionStage || 'Unknown',
              p.formationRow || 'Unknown',
              preferences.savedPalmonIds.includes(p.id) ? 'Yes' : 'No',
              (preferences.ownedPalmonIds || []).includes(p.id) ? 'Yes' : 'No',
            ]),
          ],
        };
      }
      case 'roster-saved': {
        const tracked = realPalmon.filter(
          (p) =>
            preferences.savedPalmonIds.includes(p.id) ||
            (preferences.ownedPalmonIds || []).includes(p.id)
        );
        return {
          label: `Saved & Owned Palmon (${tracked.length} entries)`,
          rows: [
            ['Name', 'Rarity', 'Element', 'Evolution Stage', 'Formation Row', 'Favorited', 'Owned'],
            ...tracked.map((p) => [
              p.name,
              p.rarity,
              p.element,
              p.evolutionStage || 'Unknown',
              p.formationRow || 'Unknown',
              preferences.savedPalmonIds.includes(p.id) ? 'Yes' : 'No',
              (preferences.ownedPalmonIds || []).includes(p.id) ? 'Yes' : 'No',
            ]),
          ],
        };
      }
      case 'checklist': {
        return {
          label: `Daily & Weekly Checklist (${preferences.dailyChecklist.length} tasks)`,
          rows: [
            ['Task', 'Cadence', 'Category', 'Completed'],
            ...preferences.dailyChecklist.map((t) => [
              t.title,
              t.cadence,
              t.category,
              t.completed ? 'Done' : 'Pending',
            ]),
          ],
        };
      }
      case 'squad': {
        return {
          label: '5-Slot Squad Role Planner',
          rows: [
            ['Slot', 'Row', 'Palmon', 'Rarity', 'Element', 'Role'],
            ...preferences.savedSquadSlots.map((slotId, idx) => {
              const unit = palmon.find((p) => p.id === slotId);
              return [
                `Slot ${idx + 1}`,
                idx < 2 ? 'Front Row' : 'Back Row',
                unit ? unit.name : 'Empty',
                unit ? unit.rarity : '-',
                unit ? unit.element : '-',
                unit ? unit.role : '-',
              ];
            }),
          ],
        };
      }
    }
  }, [exportDataset, palmon, preferences]);

  const handleExportToSelectedTab = async () => {
    if (!activeSheet || !selectedTab) return;
    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    const rowCount = exportRowsPayload.rows.length;
    const confirmed = await confirmAction({
      title: `Overwrite "${selectedTab}" in "${activeSheet.title}"?`,
      message: `This will clear existing cells in the "${selectedTab}" tab and write ${rowCount} row(s) (${exportRowsPayload.label}). This modifies your Google Sheet.`,
      confirmLabel: 'Write to Google Sheet',
      destructive: true,
    });
    if (!confirmed) return;

    setIsWritingSheet(true);
    setApiError(null);
    try {
      const result = await writeSheetValues(
        token,
        activeSheet.spreadsheetId,
        selectedTab,
        exportRowsPayload.rows,
        true
      );
      showToast(`Wrote ${result.updatedRows} rows to "${selectedTab}"`, 'success');
      const refreshed = await readSheetValues(token, activeSheet.spreadsheetId, selectedTab);
      setSheetRows(refreshed);
    } catch (err) {
      handleApiFailure(err, 'Failed to write data to Google Sheet.');
    } finally {
      setIsWritingSheet(false);
    }
  };

  const handleAppendRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSheet || !selectedTab) return;
    const cells = appendText
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c.length > 0);
    if (cells.length === 0) {
      showToast('Enter comma-separated values to append', 'warning');
      return;
    }

    const token = await getAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }

    const confirmed = await confirmAction({
      title: `Append row to "${selectedTab}"?`,
      message: `Add 1 new row (${cells.join(' | ')}) to "${activeSheet.title}" (${selectedTab})?`,
      confirmLabel: 'Append Row',
    });
    if (!confirmed) return;

    setIsWritingSheet(true);
    setApiError(null);
    try {
      await appendSheetRows(token, activeSheet.spreadsheetId, selectedTab, [cells]);
      setAppendText('');
      showToast(`Appended row to "${selectedTab}"`, 'success');
      const refreshed = await readSheetValues(token, activeSheet.spreadsheetId, selectedTab);
      setSheetRows(refreshed);
    } catch (err) {
      handleApiFailure(err, 'Failed to append row to Google Sheet.');
    } finally {
      setIsWritingSheet(false);
    }
  };

  const handleSyncPalmanacFromActiveTab = async () => {
    if (!isPalmanacFormatRows(sheetRows)) {
      showToast('This tab does not have Palmanac columns (rarity, element, unevolved)', 'warning');
      return;
    }
    const count = await refreshPalmanacFromSheet(sheetRows);
    showToast(`Applied ${count} Palmanac forms from "${selectedTab}"`, 'success');
  };

  const handleSyncTitlesFromActiveTab = async () => {
    if (!isTitlesFormatRows(sheetRows)) {
      showToast('This tab does not have Titles columns (categories, title, description, effect)', 'warning');
      return;
    }
    const count = await refreshTitlesFromSheet(sheetRows);
    showToast(`Applied ${count} titles from "${selectedTab}"`, 'success');
  };

  const handleSyncTraitsFromActiveTab = async () => {
    if (!isTraitsFormatRows(sheetRows)) {
      showToast('This tab does not have Traits columns (categories, traits, effect, rarity)', 'warning');
      return;
    }
    const count = await refreshTraitsFromSheet(sheetRows);
    showToast(`Applied ${count} traits from "${selectedTab}"`, 'success');
  };

  const handleImportChecklistRows = () => {
    if (sheetRows.length === 0) {
      showToast('No rows available in this tab to import', 'warning');
      return;
    }

    const existingTitles = new Set(
      preferences.dailyChecklist.map((t) => t.title.trim().toLowerCase())
    );
    let imported = 0;

    sheetRows.forEach((row, idx) => {
      const title = (row[0] || '').trim();
      if (!title) return;
      if (idx === 0 && title.toLowerCase() === 'task') return;
      if (existingTitles.has(title.toLowerCase())) return;

      const cadenceRaw = (row[1] || '').trim().toLowerCase();
      const cadence: 'daily' | 'weekly' = cadenceRaw === 'weekly' ? 'weekly' : 'daily';
      addChecklistTask(title, cadence, 'Custom');
      existingTitles.add(title.toLowerCase());
      imported += 1;
    });

    if (imported === 0) {
      showToast('No new task rows found in the first column', 'info');
    } else {
      showToast(`Imported ${imported} task(s) into your browser checklist`, 'success');
    }
  };

  const safeConnectedSheetUrl = isSafeHttpsUrl(CONNECTED_PALMANAC_SHEET_URL)
    ? CONNECTED_PALMANAC_SHEET_URL
    : undefined;

  const isAnySyncing =
    sheetSyncState.status === 'syncing' ||
    titlesSyncState.status === 'syncing' ||
    traitsSyncState.status === 'syncing';

  const latestSyncTime =
    traitsSyncState.lastSyncedAt || titlesSyncState.lastSyncedAt || sheetSyncState.lastSyncedAt;

  const connectedSheetCard = (
    <div className="rounded-2xl border border-[#78E39B]/35 bg-[#191F1B] p-5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-3 min-w-0">
        <div className="h-10 w-10 rounded-xl border border-[#343E37] bg-[#202923] flex items-center justify-center shrink-0">
          <Database className="h-5 w-5 text-[#78E39B]" />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-semibold text-[#78E39B]">
            Connected Palmon Database Google Sheet
          </p>
          <p className="text-sm font-medium text-[#F5F7F5]">
            palmanac ({sheetSyncState.syncedFormsCount} forms) · titles ({titlesSyncState.syncedTitlesCount} entries) · traits ({traitsSyncState.syncedTraitsCount || traitsSheetRowsCount} entries)
          </p>
          <p className="text-[11px] text-[#A6B0A8] tabular-nums">
            {isAnySyncing
              ? 'Syncing latest rows from Google Sheet...'
              : latestSyncTime
                ? `Last synced ${new Date(latestSyncTime).toLocaleTimeString()}`
                : 'Using bundled snapshot'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleRefreshConnectedPalmanac()}
          disabled={isAnySyncing}
          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#78E39B]/50 bg-[#202923] px-3.5 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B] disabled:opacity-50"
        >
          <RefreshCw
            className={cn('h-3.5 w-3.5', isAnySyncing && 'animate-spin')}
          />
          <span>Refresh All Tabs</span>
        </button>

        {isSafeHttpsUrl(CONNECTED_TITLES_SHEET_URL) && (
          <a
            href={CONNECTED_TITLES_SHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3.5 text-xs font-semibold text-[#9DB8FF] hover:border-[#9DB8FF]/50"
          >
            <span>Open Titles Tab</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        {isSafeHttpsUrl(CONNECTED_TRAITS_SHEET_URL) && (
          <a
            href={CONNECTED_TRAITS_SHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3.5 text-xs font-semibold text-[#9DB8FF] hover:border-[#9DB8FF]/50"
          >
            <span>Open Traits Tab</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}

        {safeConnectedSheetUrl && (
          <a
            href={safeConnectedSheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3.5 text-xs font-semibold text-[#F5C76B] hover:border-[#F5C76B]/50"
          >
            <span>Open Master Sheet</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );

  if (needsAuth) {
    return (
      <div className="space-y-5">
        {connectedSheetCard}

        <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 rounded-xl border border-[#343E37] bg-[#202923] flex items-center justify-center shrink-0">
              <FileSpreadsheet className="h-5 w-5 text-[#78E39B]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-display text-lg font-bold text-[#F5F7F5]">
                Sign in with Google to Edit &amp; Manage Sheets
              </h3>
              <p className="text-xs sm:text-sm text-[#A6B0A8] leading-relaxed max-w-2xl">
                Your connected sheet already syncs read-only Palmanac updates automatically. Sign in
                with Google to open your sheet tabs inside PALMON HUB, append rows, or export
                normalized Palmanac, checklist, and squad data.
              </p>
            </div>
          </div>

          {apiError && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 flex items-start gap-2.5 text-xs text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{apiError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="gsi-material-button inline-flex items-center justify-center rounded-full border border-[#747775] bg-white px-4 py-2.5 text-sm font-medium text-[#1f1f1f] shadow-sm transition hover:bg-[#f7f8f8] disabled:opacity-60 cursor-pointer"
            >
              <div className="gsi-material-button-state" />
              <div className="gsi-material-button-content-wrapper flex items-center gap-3">
                <div className="gsi-material-button-icon h-5 w-5 shrink-0">
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="block h-5 w-5"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                    <path fill="none" d="M0 0h48v48H0z" />
                  </svg>
                </div>
                <span className="gsi-material-button-contents font-sans font-medium tracking-tight">
                  {isLoggingIn ? 'Connecting...' : 'Sign in with Google'}
                </span>
              </div>
            </button>

            {user && (
              <span className="text-xs text-[#A6B0A8]">
                Session refresh needed for {user.email || 'Google account'}.
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  const maxColumns = sheetRows.reduce((acc, r) => Math.max(acc, r.length), 0);
  const safeSheetUrl = isSafeHttpsUrl(activeSheet?.spreadsheetUrl)
    ? activeSheet.spreadsheetUrl
    : undefined;
  const tabIsPalmanacFormat = isPalmanacFormatRows(sheetRows);
  const tabIsTitlesFormat = isTitlesFormatRows(sheetRows);
  const tabIsTraitsFormat = isTraitsFormatRows(sheetRows);

  return (
    <div className="space-y-6">
      {connectedSheetCard}

      {/* Connected Account Bar */}
      <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <CheckCircle2 className="h-5 w-5 text-[#78E39B] shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#78E39B]">Google Account Connected</p>
            <p className="text-sm font-medium text-[#F5F7F5] truncate">
              {user?.displayName || user?.email || 'Signed-in Google Account'}
              {user?.displayName && user?.email ? ` (${user.email})` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3.5 text-xs font-semibold text-[#F5F7F5] hover:border-red-400/50 hover:text-red-300 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {apiError && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 flex items-start gap-2.5 text-xs text-red-300">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{apiError}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Browse Drive, Open URL, Create Sheet */}
        <div className="lg:col-span-4 space-y-5">
          {/* Drive Spreadsheet List */}
          <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#F5F7F5] flex items-center gap-2">
                <FolderOpen className="h-4 w-4 text-[#78E39B]" />
                <span>Your Google Sheets</span>
              </h3>
              <button
                type="button"
                onClick={() => void loadDriveSpreadsheets(driveSearch)}
                disabled={isLoadingFiles}
                aria-label="Refresh spreadsheets list"
                className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg border border-[#343E37] bg-[#202923] text-[#A6B0A8] hover:text-[#F5F7F5] disabled:opacity-50"
              >
                <RefreshCw className={cn('h-3.5 w-3.5', isLoadingFiles && 'animate-spin')} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void loadDriveSpreadsheets(driveSearch);
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#A6B0A8]" />
                <input
                  type="text"
                  value={driveSearch}
                  onChange={(e) => setDriveSearch(e.target.value)}
                  placeholder="Filter Drive sheets..."
                  className="w-full min-h-[38px] rounded-xl border border-[#343E37] bg-[#111512] pl-8 pr-3 text-xs text-[#F5F7F5]"
                />
              </div>
              <button
                type="submit"
                className="min-h-[38px] rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-semibold text-[#F5F7F5] hover:border-[#78E39B]/50"
              >
                Find
              </button>
            </form>

            <div className="max-h-64 overflow-y-auto space-y-1.5 pr-0.5">
              {isLoadingFiles ? (
                <p className="text-xs text-[#A6B0A8] py-4 text-center">Loading spreadsheets...</p>
              ) : spreadsheets.length === 0 ? (
                <p className="text-xs text-[#A6B0A8] py-4 text-center">
                  No spreadsheets found in Drive. Create one below or paste a Sheet URL.
                </p>
              ) : (
                spreadsheets.map((file) => {
                  const selected = activeSheet?.spreadsheetId === file.id;
                  return (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => void openSpreadsheetById(file.id)}
                      className={cn(
                        'w-full rounded-xl border p-3 text-left transition-colors',
                        selected
                          ? 'border-[#78E39B] bg-[#202923]'
                          : 'border-[#343E37] bg-[#111512] hover:border-[#78E39B]/40'
                      )}
                    >
                      <p className="text-xs font-semibold text-[#F5F7F5] truncate">{file.name}</p>
                      {file.modifiedTime && (
                        <p className="text-[11px] text-[#A6B0A8] mt-0.5 tabular-nums">
                          Updated {new Date(file.modifiedTime).toLocaleDateString()}
                        </p>
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Open by URL or ID */}
          <form
            onSubmit={handleOpenManualUrl}
            className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-[#F5F7F5]">Open by Link or Sheet ID</h3>
            <input
              type="text"
              value={manualUrlInput}
              onChange={(e) => setManualUrlInput(e.target.value)}
              placeholder="Paste Google Sheets URL or ID..."
              className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
            />
            <button
              type="submit"
              className="w-full min-h-[38px] rounded-xl border border-[#343E37] bg-[#202923] text-xs font-semibold text-[#9DB8FF] hover:border-[#9DB8FF]/50"
            >
              Load Spreadsheet
            </button>
          </form>

          {/* Create New Tracker Sheet */}
          <form
            onSubmit={handleCreateSpreadsheet}
            className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3"
          >
            <h3 className="text-sm font-semibold text-[#F5F7F5]">Create New Tracker Sheet</h3>
            <input
              type="text"
              value={newSheetTitle}
              onChange={(e) => setNewSheetTitle(e.target.value)}
              placeholder="Spreadsheet title..."
              className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
            />
            <button
              type="submit"
              disabled={isCreatingSheet}
              className="w-full min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#78E39B] text-xs font-semibold text-[#111512] hover:bg-[#66d48a] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              <span>{isCreatingSheet ? 'Creating...' : 'Create in Google Drive'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Active Spreadsheet Tabs, Live Table & Sync Actions */}
        <div className="lg:col-span-8 space-y-5">
          {!activeSheet ? (
            <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-10 text-center space-y-2">
              <FileSpreadsheet className="h-8 w-8 text-[#78E39B] mx-auto" />
              <p className="text-sm font-semibold text-[#F5F7F5]">
                Select or create a Google Sheet to view and sync data
              </p>
              <p className="text-xs text-[#A6B0A8] max-w-md mx-auto">
                Pick any spreadsheet from your Drive list, paste a Google Sheets link, or create a
                new PALMON HUB Tracker sheet.
              </p>
            </div>
          ) : (
            <>
              {/* Active Sheet Header & Dynamic Tabs */}
              <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#78E39B]">Active Spreadsheet</p>
                    <h3 className="font-display text-lg font-bold text-[#F5F7F5] truncate">
                      {activeSheet.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {tabIsPalmanacFormat && (
                      <button
                        type="button"
                        onClick={() => void handleSyncPalmanacFromActiveTab()}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#78E39B]/60 bg-[#202923] px-3 text-xs font-semibold text-[#78E39B] hover:border-[#78E39B]"
                      >
                        <Database className="h-3.5 w-3.5" />
                        <span>Apply to Palmanac</span>
                      </button>
                    )}

                    {tabIsTitlesFormat && (
                      <button
                        type="button"
                        onClick={() => void handleSyncTitlesFromActiveTab()}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#9DB8FF]/60 bg-[#202923] px-3 text-xs font-semibold text-[#9DB8FF] hover:border-[#9DB8FF]"
                      >
                        <Database className="h-3.5 w-3.5" />
                        <span>Apply to Titles</span>
                      </button>
                    )}

                    {tabIsTraitsFormat && (
                      <button
                        type="button"
                        onClick={() => void handleSyncTraitsFromActiveTab()}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#9DB8FF]/60 bg-[#202923] px-3 text-xs font-semibold text-[#9DB8FF] hover:border-[#9DB8FF]"
                      >
                        <Database className="h-3.5 w-3.5" />
                        <span>Apply to Traits</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleTabChange(selectedTab)}
                      disabled={isLoadingSheet || !selectedTab}
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-semibold text-[#F5F7F5] disabled:opacity-50"
                    >
                      <RefreshCw className={cn('h-3.5 w-3.5', isLoadingSheet && 'animate-spin')} />
                      <span>Refresh</span>
                    </button>

                    {safeSheetUrl && (
                      <a
                        href={safeSheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-semibold text-[#F5C76B] hover:border-[#F5C76B]/50"
                      >
                        <span>Open in Sheets</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* Sheet Tab Selector */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeSheet.sheets.map((tab) => (
                    <button
                      key={tab.sheetId}
                      type="button"
                      onClick={() => void handleTabChange(tab.title)}
                      className={cn(
                        'min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-colors',
                        selectedTab === tab.title
                          ? 'border-[#78E39B] bg-[#202923] text-[#78E39B]'
                          : 'border-[#343E37] bg-[#111512] text-[#A6B0A8] hover:text-[#F5F7F5]'
                      )}
                    >
                      {tab.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Export / Import Controls */}
              <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-4">
                <div className="grid sm:grid-cols-12 gap-3 items-end">
                  <div className="sm:col-span-6 space-y-1.5">
                    <label className="block text-xs font-semibold text-[#A6B0A8]">
                      Sync Dataset to &ldquo;{selectedTab}&rdquo;
                    </label>
                    <select
                      value={exportDataset}
                      onChange={(e) => setExportDataset(e.target.value as ExportDataset)}
                      className="w-full min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
                    >
                      <option value="palmanac-master">Palmanac Master Format (68 Lines)</option>
                      <option value="roster-saved">Saved &amp; Owned Palmon</option>
                      <option value="roster-all">Full Palmanac Roster (All Forms)</option>
                      <option value="checklist">Daily &amp; Weekly Checklist</option>
                      <option value="squad">5-Slot Squad Role Planner</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      disabled={isWritingSheet || !selectedTab}
                      onClick={() => void handleExportToSelectedTab()}
                      className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#78E39B] px-3 text-xs font-semibold text-[#111512] hover:bg-[#66d48a] disabled:opacity-60"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{isWritingSheet ? 'Writing...' : 'Write to Tab'}</span>
                    </button>
                  </div>

                  <div className="sm:col-span-3">
                    <button
                      type="button"
                      disabled={sheetRows.length === 0}
                      onClick={handleImportChecklistRows}
                      className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-3 text-xs font-semibold text-[#9DB8FF] hover:border-[#9DB8FF]/50 disabled:opacity-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Import Tasks</span>
                    </button>
                  </div>
                </div>

                {/* Append Quick Row */}
                <form
                  onSubmit={handleAppendRow}
                  className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-[#343E37]"
                >
                  <input
                    type="text"
                    value={appendText}
                    onChange={(e) => setAppendText(e.target.value)}
                    placeholder="Append row (comma-separated, e.g., Mythic, Fire, NewPalmon)"
                    className="flex-1 min-h-[40px] rounded-xl border border-[#343E37] bg-[#111512] px-3 text-xs text-[#F5F7F5]"
                  />
                  <button
                    type="submit"
                    disabled={isWritingSheet || !selectedTab}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#343E37] bg-[#202923] px-4 text-xs font-semibold text-[#F5C76B] hover:border-[#F5C76B]/50 disabled:opacity-50 shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Append Row</span>
                  </button>
                </form>
              </div>

              {/* Sheet Data Preview Table */}
              <div className="rounded-2xl border border-[#343E37] bg-[#191F1B] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-[#F5F7F5]">
                    Preview: {selectedTab || 'No tab selected'}
                  </h4>
                  <span className="text-xs text-[#A6B0A8] tabular-nums">
                    {sheetRows.length} {sheetRows.length === 1 ? 'row' : 'rows'}
                  </span>
                </div>

                {isLoadingSheet ? (
                  <p className="text-xs text-[#A6B0A8] py-8 text-center">Loading sheet cells...</p>
                ) : sheetRows.length === 0 ? (
                  <p className="text-xs text-[#A6B0A8] py-8 text-center">
                    This tab is currently empty. Use &ldquo;Write to Tab&rdquo; or &ldquo;Append
                    Row&rdquo; above to populate it.
                  </p>
                ) : (
                  <div className="overflow-x-auto max-h-[420px] rounded-xl border border-[#343E37]">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[#202923] sticky top-0">
                        <tr className="border-b border-[#343E37] text-[#78E39B]">
                          <th className="py-2.5 px-3 font-mono text-[11px] text-[#A6B0A8] w-10">
                            #
                          </th>
                          {Array.from({ length: maxColumns }).map((_, colIdx) => (
                            <th
                              key={colIdx}
                              className="py-2.5 px-3 font-semibold whitespace-nowrap"
                            >
                              {sheetRows[0]?.[colIdx] || `Col ${colIdx + 1}`}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#343E37] bg-[#111512]">
                        {sheetRows.slice(1, 151).map((row, rowIdx) => (
                          <tr key={rowIdx} className="hover:bg-[#191F1B]">
                            <td className="py-2 px-3 font-mono text-[11px] text-[#A6B0A8] tabular-nums">
                              {rowIdx + 2}
                            </td>
                            {Array.from({ length: maxColumns }).map((_, colIdx) => (
                              <td
                                key={colIdx}
                                className="py-2 px-3 text-[#F5F7F5] whitespace-nowrap max-w-[260px] truncate"
                                title={row[colIdx] ?? ''}
                              >
                                {row[colIdx] ?? ''}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
