import { CalendarCheck, MessageCircle, UserCheck } from 'lucide-react';
import s from './Home.module.css';

// Progressively closer ridges carry denser silhouettes at the foot of the scene.
function Pines({ layer }: { layer: number }) {
  const color = ['#76a6ca', '#417dab', '#205280', '#10375f'][layer];
  const count = 135 - layer * 15;
  const trees = Array.from({ length: count }, (_, i) => {
    const x = (i * 1020) / count - 10;
    const y = 486 + layer * 49 + 50 * Math.sin(x / 185 + layer * 1.5) - x * 0.112;
    const h = (12 + layer * 12) * (0.55 + ((i * 47) % 37) / 36) * (x > 870 ? 1.6 : 1);
    return { x, y, h };
  });
  return (
    <g fill={color}>
      <path
        d={
          'M-10 710 ' +
          trees.map(({ x, y }) => 'L' + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ') +
          ' V710Z'
        }
      />
      {trees.map(({ x, y, h }, i) => (
        <use
          key={i}
          href="#fir"
          transform={`translate(${x.toFixed(1)} ${(y + 6).toFixed(1)}) scale(${(h / 100).toFixed(2)})`}
        />
      ))}
    </g>
  );
}

export default function Journey() {
  return (
    <div className={s.journey} aria-label="Example LinkedIn conversation">
      <svg className={s.land} viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <path
            id="fir"
            d="M0 -100L-9 -66L-5 -68L-15 -47L-10 -49L-21 -25L-14 -28L-26 0H26L14 -28L21 -25L10 -49L15 -47L5 -68L9 -66Z"
          />
          <linearGradient id="mist" x2="0" y2="1">
            <stop stopColor="#93c1e4" />
            <stop offset="1" stopColor="#e5f5ff" />
          </linearGradient>
          <linearGradient id="sun" x2="0" y2="1">
            <stop stopColor="#ffda88" />
            <stop offset="1" stopColor="#fff6df" />
          </linearGradient>
        </defs>
        <circle cx="785" cy="284" r="113" fill="url(#sun)" />
        <g fill="#fff" opacity=".77">
          <path d="M116 213Q130 196 171 201Q215 127 268 190Q322 177 343 213Z" />
          <path d="M760 121Q787 94 815 102Q864 40 907 98Q958 85 974 121Z" />
        </g>
        <path
          fill="url(#mist)"
          d="M0 465L192 326L225 331L338 236L402 295L437 282L587 373L660 314L684 319L766 243L792 254L855 190L900 229L929 225L1000 272V700H0Z"
        />
        <path
          fill="#f6fcff"
          d="M266 297L338 236L402 295L358 272L365 290L330 259L308 290L313 271ZM688 315L766 243L792 254L855 190L900 229L929 225L970 253L921 239L897 247L850 211L863 253L837 236L798 294L800 270L774 287L762 260Z"
        />
        <path
          fill="#85b5d8"
          d="M0 494L170 368L375 464L536 377L626 407L858 281L915 309L1000 255V700H0Z"
        />
        {[0, 1, 2, 3].map((layer) => (
          <Pines layer={layer} key={layer} />
        ))}
      </svg>
      <svg className={s.flight} viewBox="0 0 600 530" aria-hidden="true">
        <path
          d="M20 448 C151 429 378 466 375 354 S52 325 105 189 C155 60 375 242 342 112 C323 48 222 137 414 94"
          fill="none"
          stroke="#265bd8"
          strokeWidth="2.2"
          strokeDasharray="6 8"
          strokeLinecap="round"
        />
        <g className={s.plane}>
          <path fill="#1951db" d="M380 76L546 22L438 110L428 94Z" />
          <path fill="#699bff" d="M380 76L546 22L428 94Z" />
          <path fill="#10399b" d="M428 94L546 22L438 110L418 132Z" />
          <path fill="#5488fc" d="M418 132L438 110L452 121Z" />
          <path fill="#3471fb" d="M438 110L546 22L488 160Z" />
        </g>
      </svg>
      <div className={s.events}>
        <div>
          <UserCheck />
          <span>
            <b>Invitation accepted</b>Maya Chen · Founder, Northline
          </span>
        </div>
        <div>
          <MessageCircle />
          <span>
            <b>Maya replied</b>“Could you show me how it works?”
          </span>
        </div>
        <div>
          <CalendarCheck />
          <span>
            <b>Intro call booked</b>Thursday · 10:30 AM
          </span>
        </div>
      </div>
    </div>
  );
}
