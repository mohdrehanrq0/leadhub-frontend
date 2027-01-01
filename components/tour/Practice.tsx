import { useState } from 'react';
import type { Task } from './guides';

const examples = [
  ['Invite', 'Hi Maya, I enjoyed your post about onboarding. Would love to connect.'],
  ['Follow up', 'After acceptance · Thanks for connecting! What do your new users ask about most?'],
  ['Remind', 'Three days later · Would a short onboarding checklist be useful?'],
  ['Inbox · Pro', 'Campaign reply from Maya · Yes, please share the checklist.'],
  ['Engagement', 'Comment on your post · How do you decide what to show first?'],
];

export function Practice({ task }: { task: Task }) {
  const [tab, setTab] = useState(0);
  const [text, setText] = useState(
    'One onboarding change that helped our team: show people how to complete one useful task first. What worked for you?',
  );
  return (
    <div className="gs-example">
      <strong>Practice only · Nothing is saved or sent</strong>
      {task === 'campaigns' ? (
        <>
          <div className="gs-buttons">
            {examples.map(([label], i) => (
              <button key={label} aria-pressed={tab === i} onClick={() => setTab(i)}>
                {label}
              </button>
            ))}
          </div>
          <p aria-live="polite">{examples[tab][1]}</p>
        </>
      ) : task === 'linkedin' ? (
        <>
          <div className="gs-buttons">
            {['Edit sample', 'Preview', 'Publishing options'].map((v, i) => (
              <button key={v} aria-pressed={tab === i} onClick={() => setTab(i)}>
                {v}
              </button>
            ))}
          </div>
          {!tab ? (
            <textarea
              aria-label="Practice draft"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          ) : tab === 1 ? (
            <p className="whitespace-pre-wrap break-words">
              <b>You · LinkedIn</b>
              <br />
              {text}
            </p>
          ) : (
            <p>
              Save a draft to keep editing. In the real editor, select a future date and time to schedule.
              Publish now sends immediately.
            </p>
          )}
        </>
      ) : task === 'research' ? (
        <>
          <p>Maya · Product designer · “Which onboarding step do people skip?”</p>
          <button onClick={() => setTab(1)}>Find a writing angle</button>
          {tab === 1 && (
            <p>Try sharing one step you removed and how that changed your customers’ first week.</p>
          )}
        </>
      ) : (
        <>
          <p>Agency founders · {tab} prospects</p>
          <button aria-pressed={!!tab} onClick={() => setTab(tab ? 0 : 1)}>
            {tab ? 'Remove' : 'Add'} Maya · Studio founder
          </button>
        </>
      )}
    </div>
  );
}
