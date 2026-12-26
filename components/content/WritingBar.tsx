'use client';

import { useEffect, useMemo } from 'react';
import { IconMaximize, IconMinimize, IconDeviceFloppy } from '@tabler/icons-react';

type Props = {
  body: string;
  markdown?: boolean;
  focused: boolean;
  onFocusChange: (value: boolean) => void;
  locked: boolean;
  saving: boolean;
  save: () => void;
};

export function WritingBar({ body, markdown, focused, onFocusChange, locked, saving, save }: Props) {
  const words = useMemo(() => {
    const text = markdown
      ? body.replace(/!?(\[[^\]]*\])\([^)]+\)/g, '$1')
      : body.replace(/<[^>]*>/g, ' ').replace(/&(?:#\d+|\w+);/g, ' ');
    return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  }, [body, markdown]);

  useEffect(() => {
    if (!focused) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) onFocusChange(false);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [focused, onFocusChange]);

  return (
    <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-sm backdrop-blur">
      <span className="text-xs font-medium text-slate-500 tabular-nums">
        {words.toLocaleString()} {words === 1 ? 'word' : 'words'}
        {words > 0 ? ' · ' + Math.ceil(words / 220) + ' min read' : ''}
      </span>
      <div className="flex items-center gap-2">
        {focused && !locked && (
          <button
            type="button"
            disabled={saving}
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <IconDeviceFloppy size={15} />
            {saving ? 'Saving…' : 'Save draft'}
          </button>
        )}
        <button
          type="button"
          aria-pressed={focused}
          onClick={() => onFocusChange(!focused)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
        >
          {focused ? (
            <>
              <IconMinimize size={15} />
              Exit focus <kbd className="hidden rounded border border-blue-200 px-1 sm:inline">Esc</kbd>
            </>
          ) : (
            <>
              <IconMaximize size={15} />
              Focus mode
            </>
          )}
        </button>
      </div>
    </div>
  );
}
