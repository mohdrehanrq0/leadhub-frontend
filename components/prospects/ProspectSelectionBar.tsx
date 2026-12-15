'use client';

import {
  IconDownload,
  IconLoader2,
  IconTrash,
  IconChecklist,
  IconSelectAll,
} from '@tabler/icons-react';

type ProspectSelectionBarProps = {
  selectedCount: number;
  filteredCount: number;
  listCount: number;
  allFilteredSelected: boolean;
  allInListSelected: boolean;
  exporting?: boolean;
  onSelectFiltered: () => void;
  onSelectEverything: () => void;
  onClear: () => void;
  onExportCsv: () => void;
  onExportXlsx: () => void;
  onRemove: () => void;
};

export function ProspectSelectionBar({
  selectedCount,
  filteredCount,
  listCount,
  allFilteredSelected,
  allInListSelected,
  exporting = false,
  onSelectFiltered,
  onSelectEverything,
  onClear,
  onExportCsv,
  onExportXlsx,
  onRemove,
}: ProspectSelectionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2.5 text-xs text-slate-800">
      <span className="font-bold tabular-nums">{selectedCount.toLocaleString()} selected</span>

      {!allFilteredSelected && filteredCount > 0 ? (
        <button
          type="button"
          onClick={onSelectFiltered}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 font-semibold text-blue-700 hover:bg-blue-50"
        >
          <IconChecklist size={14} />
          Select all filtered ({filteredCount.toLocaleString()})
        </button>
      ) : null}

      {!allInListSelected && listCount > 0 && selectedCount < listCount ? (
        <button
          type="button"
          onClick={onSelectEverything}
          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 font-semibold text-blue-700 hover:bg-blue-50"
        >
          <IconSelectAll size={14} />
          Select everything ({listCount.toLocaleString()})
        </button>
      ) : null}

      <button
        type="button"
        onClick={onClear}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-slate-600 hover:bg-slate-50"
      >
        Clear
      </button>
      <button
        type="button"
        onClick={onExportCsv}
        disabled={exporting}
        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-semibold text-emerald-800 disabled:opacity-40"
      >
        {exporting ? <IconLoader2 size={14} className="animate-spin" /> : <IconDownload size={14} />}
        Export CSV
      </button>
      <button
        type="button"
        onClick={onExportXlsx}
        disabled={exporting}
        className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 font-semibold text-teal-800 disabled:opacity-40"
      >
        {exporting ? <IconLoader2 size={14} className="animate-spin" /> : <IconDownload size={14} />}
        Export Excel
      </button>
      <button
        type="button"
        onClick={onRemove}
        disabled={exporting}
        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 disabled:opacity-40"
      >
        <IconTrash size={14} />
        Remove {selectedCount.toLocaleString()}
      </button>
    </div>
  );
}
