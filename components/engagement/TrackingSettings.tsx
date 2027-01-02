import { SettingsCard } from '@/components/settings/primitives';
import { field, type Cadence, type State } from './data';

const options: [Cadence, string, string][] = [
  ['balanced', 'Balanced', 'Recommended for most accounts.'],
  ['fast', 'Fast', 'Catches comments sooner, with more activity on your account.'],
  ['light', 'Light', 'Fewest checks, for quieter accounts.'],
];
const span = (h: number) => (h < 48 ? (h === 1 ? '1 hour' : h + ' hours') : h / 24 + ' days');

export function TrackingSettings({
  data,
  locked,
  onChange,
}: {
  data: State;
  locked?: boolean;
  onChange?: (patch: Partial<State['settings']>) => void;
}) {
  const plan = data.tracking?.schedule;
  if (!plan) return null;
  const p = data.settings;
  const cadence = locked ? 'balanced' : (p.cadence ?? 'balanced');
  const hours = plan.cadences[cadence];
  const now = Date.parse(data.now);
  const band = (at?: string) => {
    const age = (now - Date.parse(at ?? '')) / 86400000;
    return Math.max(0, plan.bands.findIndex((b) => b.until == null || age < b.until));
  };
  const perDay = (['linkedin', 'x'] as const).reduce((sum, k) => {
    const mine = data.posts.filter((r) => r.platform === k && p[k] && r.key);
    return mine.length ? sum + 24 / Math.min(...mine.map((r) => hours[band(r.published_at)])) : sum;
  }, 0);
  return (
    <SettingsCard
      title="Post tracking"
      description="GrowSeeker checks all your posts together and opens a post only when its comments change. Newer posts are checked more often."
    >
      <div className="space-y-4 text-sm">
        {!locked && (
          <div className="grid gap-3 md:grid-cols-3">
            {options.map(([k, label, hint]) => (
              <button
                key={k}
                type="button"
                aria-pressed={cadence === k}
                onClick={() => onChange?.({ cadence: k })}
                className={
                  'rounded-xl border p-4 text-left ' +
                  (cadence === k ? 'border-blue-500 bg-blue-50 text-blue-900' : 'border-slate-200')
                }
              >
                <strong>{label}</strong>
                <span className="mt-1 block text-xs leading-5">{hint}</span>
              </button>
            ))}
          </div>
        )}
        <table className="w-full text-left">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2 font-medium">Post age</th>
              <th className="py-2 font-medium">Checked every</th>
            </tr>
          </thead>
          <tbody>
            {plan.bands.map((b, i) =>
              i && (plan.bands[i - 1].until ?? 0) >= p.days ? null : (
                <tr key={b.label} className="border-t border-slate-100">
                  <td className="py-2">{b.label}</td>
                  <td className="py-2 font-medium">{span(hours[i])}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
        {!locked && (
          <label className="block max-w-xs">
            Days to monitor
            <input
              type="number"
              className={field}
              min={1}
              max={90}
              value={p.days}
              onChange={(e) => onChange?.({ days: Number(e.target.value) })}
            />
          </label>
        )}
        <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600">
          <li>
            {perDay
              ? `About ${Math.max(1, Math.round(perDay))} combined checks a day for your current posts.`
              : 'Turn on a channel with published posts to see an estimate.'}
          </li>
          <li>Up to {plan.perHour} comment scans an hour per platform. The rest wait their turn.</li>
          <li>An older post that gets new comments is checked more often for 12 hours.</li>
          <li>
            LinkedIn analytics are read at {plan.milestones.map(span).join(', ')} after publishing.
          </li>
          <li>Failed checks retry up to 3 times, after 5, 15 and 60 minutes.</li>
        </ul>
      </div>
    </SettingsCard>
  );
}
