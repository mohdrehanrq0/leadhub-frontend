import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { placeTour, type Box } from './placement';
import type { Task } from './guides';

type Props = { task?: Task; step: number; onPage: boolean; children: ReactNode; onClose: () => void };

export function TourLayer({ task, step, onPage, children, onClose }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  });
  useLayoutEffect(() => {
    const host = layer.current!,
      panel = card.current!,
      spot = shade.current!;
    const content = panel.firstElementChild as HTMLElement;
    const viewport = window.visualViewport;
    const previous = document.activeElement;
    let target: HTMLElement | null = null;
    let frame = 0,
      ready = false,
      fallback = false;
    const main =
      document.querySelector<HTMLElement>('.dashboard-shell main') ?? document.querySelector('main');
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(layout);
    };
    const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    sizes?.observe(content);
    if (content.lastElementChild) sizes?.observe(content.lastElementChild);
    if (main) sizes?.observe(main);
    function layout() {
      frame = 0;
      const hidden = Array.from(
        document.querySelectorAll<HTMLElement>('[role="dialog"],dialog[open]'),
      ).some((el) => !host.contains(el) && el.getClientRects().length);
      host.hidden = hidden;
      if (hidden) return;
      const left = viewport?.offsetLeft ?? 0,
        top = viewport?.offsetTop ?? 0;
      const view = {
        left,
        top,
        right: left + (viewport?.width ?? innerWidth),
        bottom: top + (viewport?.height ?? innerHeight),
      };
      const el = task && onPage ? main?.querySelector<HTMLElement>('[data-practice="' + task + '"]') : null;
      const next = (task === 'research' ? el?.closest('form') : el) ?? null;
      if (next !== target) {
        if (target) sizes?.unobserve(target);
        target = next;
        if (target) {
          sizes?.observe(target);
          const rect = target.getBoundingClientRect();
          if (rect.top < top || rect.top > view.bottom - 64)
            target.scrollIntoView?.({ block: 'center', behavior: 'instant' });
        }
      }
      let anchor: Box | null = null;
      if (target) {
        const rect = target.getBoundingClientRect(),
          clip = main?.getBoundingClientRect();
        const box = {
          left: Math.max(left, rect.left - 5),
          right: Math.min(view.right, rect.right + 5),
          top: Math.max(top, clip?.top ?? top, rect.top - 5),
          bottom: Math.min(view.bottom, clip?.bottom ?? view.bottom, rect.bottom + 5),
        };
        if (box.right > box.left + 10 && box.bottom > box.top + 10) {
          // On phones point to the writing area without covering the first lines.
          if (task === 'linkedin' && box.left - left < 420 && view.right - box.right < 420)
            box.bottom = Math.min(box.bottom, box.top + 92);
          anchor = box;
        }
      }
      if (task && !anchor && !fallback && !ready) {
        host.dataset.ready = 'false';
        host.dataset.mode = 'floating';
        return;
      }
      const width = placeTour(view, anchor, 0, !task).width;
      panel.style.width = width + 'px';
      const pos = placeTour(view, anchor, content.scrollHeight, !task);
      // Keep the workspace accessible when the user has scrolled past the control.
      if (task && !anchor) pos.y = view.bottom - 14 - Math.min(content.scrollHeight, pos.maxHeight);
      panel.style.maxHeight = pos.maxHeight + 'px';
      panel.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)';
      panel.style.setProperty('--tip', pos.arrow + 'px');
      panel.dataset.side = pos.side;
      host.dataset.mode = task ? (anchor ? 'target' : 'floating') : 'modal';
      const hole = anchor ?? { left, top, right: left, bottom: top };
      spot.style.transform = 'translate3d(' + hole.left + 'px,' + hole.top + 'px,0)';
      spot.style.width = hole.right - hole.left + 'px';
      spot.style.height = hole.bottom - hole.top + 'px';
      if (!ready) {
        ready = true;
        host.dataset.ready = 'true';
        content.scrollTop = 0;
        if (!target?.contains(document.activeElement)) panel.focus({ preventScroll: true });
      }
    }
    function key(e: KeyboardEvent) {
      if (host.hidden || !ready) return;
      if (e.key === 'Escape' && (!task || host.contains(e.target as Node))) {
        e.preventDefault();
        close.current();
        return;
      }
      if (task || e.key !== 'Tab') return;
      const items = panel.querySelectorAll<HTMLElement>('button:not(:disabled)');
      const first = items[0],
        last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    const changes = new MutationObserver((records) => {
      if (records.some((r) => !host.contains(r.target))) schedule();
    });
    changes.observe(document.body, { childList: true, subtree: true });
    const timer = setTimeout(
      () => {
        fallback = true;
        schedule();
      },
      onPage ? 900 : 1500,
    );
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, true);
    viewport?.addEventListener('resize', schedule);
    viewport?.addEventListener('scroll', schedule);
    document.addEventListener('keydown', key);
    layout();
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      changes.disconnect();
      sizes?.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule, true);
      viewport?.removeEventListener('resize', schedule);
      viewport?.removeEventListener('scroll', schedule);
      document.removeEventListener('keydown', key);
      if (previous instanceof HTMLElement && previous.isConnected && host.contains(document.activeElement))
        previous.focus({ preventScroll: true });
    };
  }, [step, task, onPage]);
  return createPortal(
    <div ref={layer} className="gs-tour-layer">
      <div aria-hidden ref={shade} className="gs-spot" />
      <div
        className="gs-tour-card"
        ref={card}
        tabIndex={-1}
        role="dialog"
        aria-modal={!task}
        aria-label={'GrowSeeker tour, step ' + (step + 1) + ' of 7'}
      >
        <div className="gs-coach">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
