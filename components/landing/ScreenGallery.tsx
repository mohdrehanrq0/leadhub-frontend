import Image from 'next/image';
import { useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X, ZoomIn, ZoomOut } from 'lucide-react';
import s from './ScreenGallery.module.css';

// Keep one WebP per screen. The optional crop is in source pixels and only
// affects the inline preview. The dialog always shows the complete capture.
type Screen = {
  file: string;
  label: string;
  description: string;
  height: number;
  crop?: [number, number, number, number];
};

const screens = {
  connections: [
    {
      file: 'connections',
      label: 'Connections',
      description: 'LinkedIn connections, available contact details and enrichment progress',
      height: 1040,
      crop: [411, 185, 1598, 708],
    },
    {
      file: 'prospects',
      label: 'Prospect lists',
      description: 'Saved LinkedIn audiences with prospect counts and creation dates',
      height: 1014,
      crop: [405, 32, 1605, 968],
    },
  ],
  campaigns: [
    {
      file: 'campaigns',
      label: 'Campaigns',
      description: 'LinkedIn campaigns with sent invitations, progress and completion status',
      height: 901,
      crop: [402, 20, 1618, 881],
    },
  ],
  inbox: [
    {
      file: 'inbox',
      label: 'Campaign inbox',
      description: 'A LinkedIn campaign conversation with a reply asking for examples',
      height: 1000,
      crop: [416, 199, 1602, 798],
    },
  ],
  research: [
    {
      file: 'patterns',
      label: 'Patterns',
      description: 'Common post formats, hooks and topics across creators',
      height: 935,
      crop: [404, 222, 1610, 713],
    },
    {
      file: 'opportunities',
      label: 'Opportunities',
      description: 'Topic gaps with sources and options to start writing a post',
      height: 1050,
      crop: [408, 324, 1600, 726],
    },
    {
      file: 'creators',
      label: 'Creators',
      description: 'Creator watchlist and engagement filters for LinkedIn and X',
      height: 898,
      crop: [402, 0, 1616, 898],
    },
    {
      file: 'performance',
      label: 'Performance',
      description: 'Engagement sync and performance tracking for published posts',
      height: 1016,
      crop: [400, 0, 1620, 1016],
    },
  ],
  calendar: [
    {
      file: 'linkedin',
      label: 'LinkedIn',
      description: 'LinkedIn calendar showing published posts and an unscheduled draft',
      height: 940,
      crop: [418, 195, 1582, 745],
    },
    {
      file: 'x-threads',
      label: 'X threads',
      description: 'X calendar showing individual posts and threads',
      height: 940,
      crop: [418, 195, 1582, 745],
    },
    {
      file: 'composer',
      label: 'Post editor',
      description: 'LinkedIn editor, mobile preview, first comment and post scheduling options',
      height: 958,
      crop: [389, 0, 1641, 958],
    },
  ],
  articles: [
    {
      file: 'articles',
      label: 'Article editor',
      description:
        'Published LinkedIn article in the editor with cover image, formatting toolbar and SEO settings',
      height: 864,
      crop: [405, 132, 1610, 732],
    },
  ],
  engagement: [
    {
      file: 'engagement',
      label: 'Engagement inbox',
      description: 'Post comments, replies and filters for potential leads and pending approvals',
      height: 1015,
      crop: [402, 0, 1610, 1015],
    },
  ],
  analytics: [
    {
      file: 'analytics',
      label: 'Campaign analytics',
      description: 'Campaign sequence completion, reply rate and lead status breakdown',
      height: 843,
      crop: [408, 222, 1605, 621],
    },
  ],
  extension: [
    {
      file: 'extension',
      label: 'Chrome popup',
      description: 'GrowSeeker browser extension with today’s queue and reply checks',
      height: 990,
    },
    {
      file: 'settings',
      label: 'Connection settings',
      description: 'Connected browser extension and LinkedIn usage limits in workspace settings',
      height: 1020,
      crop: [503, 302, 1417, 718],
    },
  ],
} satisfies Record<string, Screen[]>;

type GalleryKey = keyof typeof screens;

function source(screen: Screen) {
  return '/landing/screens/' + screen.file + '.webp';
}

function Detail({ screen }: { screen: Screen }) {
  const [x, y, w, h] = screen.crop ?? [0, 0, 735, screen.height];
  const width = screen.crop ? 2030 : 735;
  return (
    <span
      className={s.clip}
      style={{ aspectRatio: w + '/' + h, width: 'min(100%, ' + (48 * w) / h + 'cqw)' }}
    >
      <Image
        unoptimized
        alt={screen.description}
        width={width}
        height={screen.height}
        src={source(screen)}
        style={{
          width: (100 * width) / w + '%',
          left: (-100 * x) / w + '%',
          top: (-100 * y) / h + '%',
        }}
      />
    </span>
  );
}

export default function ScreenGallery({ group }: { group: GalleryKey }) {
  const items: Screen[] = screens[group];
  const [current, select] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = items[current];
  const canvas = useRef<HTMLDivElement>(null);
  // Start at the visible panel on narrow screens, keeping the sidebar reachable.
  useLayoutEffect(() => {
    const panel = canvas.current;
    if (!zoom || !panel || !screen.crop) return;
    const [x, y] = screen.crop;
    const scale = panel.scrollWidth / 2030;
    panel.scrollLeft = x * scale;
    panel.scrollTop = y * scale;
  }, [screen, zoom]);
  function move(by: number) {
    setZoom(false);
    select((i) => (i + by + items.length) % items.length);
  }
  return (
    <div className={s.gallery} data-group={group}>
      <button
        type="button"
        className={s.stage}
        aria-haspopup="dialog"
        aria-label={'Enlarge ' + screen.label + ' screenshot'}
        onClick={() => dialog.current?.showModal()}
      >
        <span className={s.photo} key={screen.file}>
          {screen.file === 'extension' && (
            <span className={s.behind}>
              <Detail screen={items[1]} />
            </span>
          )}
          <Detail screen={screen} />
        </span>
        <span className={s.expand}>
          <Expand size={17} />
        </span>
      </button>
      {items.length > 1 && (
        <div className={s.tabs} role="group" aria-label={group + ' screenshots'}>
          {items.map(({ file, label }, i) => (
            <button key={file} type="button" aria-pressed={i === current} onClick={() => select(i)}>
              {label}
            </button>
          ))}
        </div>
      )}
      <dialog
        ref={dialog}
        className={s.viewer}
        aria-label={screen.label + ' screenshot'}
        onClose={() => setZoom(false)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        onKeyDown={(e) => {
          if (items.length > 1 && !zoom && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            e.preventDefault();
            move(e.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <div className={s.toolbar}>
          <strong aria-live="polite">{screen.label}</strong>
          {items.length > 1 && (
            <>
              <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)}>
                <ChevronLeft />
              </button>
              <span>
                {current + 1} / {items.length}
              </span>
              <button type="button" aria-label="Next screenshot" onClick={() => move(1)}>
                <ChevronRight />
              </button>
            </>
          )}
          <button
            type="button"
            aria-label={zoom ? 'Fit screenshot' : 'Zoom in'}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <button
            type="button"
            aria-label="Close screenshot"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div
          ref={canvas}
          className={s.canvas}
          key={screen.file + zoom}
          data-zoom={zoom}
          tabIndex={zoom ? 0 : undefined}
        >
          <Image
            unoptimized
            src={source(screen)}
            width={screen.crop ? 2030 : 735}
            height={screen.height}
            alt={screen.description}
          />
        </div>
        <p>{screen.description} · Sample data</p>
      </dialog>
    </div>
  );
}
