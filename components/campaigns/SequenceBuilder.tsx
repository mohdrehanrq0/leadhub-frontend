'use client';

import { useEffect, useRef, useState } from 'react';
import {
  IconPlus,
  IconTrash,
  IconUserPlus,
  IconUserCheck,
  IconMessage,
  IconEye,
  IconHeart,
  IconMessages,
  IconAddressBook,
  IconArrowUp,
  IconArrowDown,
  IconClock,
  IconRefresh,
  IconThumbUp,
} from '@tabler/icons-react';
import { MessageTemplateEditor } from '@/components/campaigns/MessageTemplateEditor';
import { inputClass } from '@/components/ui/styles';
import type { TemplateLead } from '@/lib/message-template';
import {
  MAX_SEQUENCE_STEPS,
  type CampaignSequence,
  type CampaignSequenceStep,
  type ReactionType,
  type SequenceSendIf,
  type SequenceStepKind,
  defaultInviteThenMessageSequence,
  defaultMessage1stSequence,
} from '@/lib/campaigns';

type SequenceBuilderProps = {
  value: CampaignSequence;
  onChange: (sequence: CampaignSequence) => void;
  mode: 'invite_then_message' | 'message_1st';
  disabled?: boolean;
  leads?: TemplateLead[];
  onNeedLeads?: () => void;
};

const SEND_IF_OPTIONS: Array<{ value: SequenceSendIf; label: string }> = [
  { value: 'always', label: 'Always' },
  { value: 'if_no_reply', label: 'If no reply' },
  { value: 'if_reply', label: 'If replied' },
];

const ADDABLE_KINDS: Array<{ kind: SequenceStepKind; label: string }> = [
  { kind: 'message', label: 'Message' },
  { kind: 'follow', label: 'Follow' },
  { kind: 'visit', label: 'Visit profile' },
  { kind: 'react', label: 'React to latest post' },
  { kind: 'comment', label: 'Comment on latest post' },
  { kind: 'like_profile_posts', label: 'Like profile posts' },
  { kind: 'contact_info', label: 'Find contact info' },
];

const REACTION_OPTIONS: Array<{ value: ReactionType; label: string }> = [
  { value: 'LIKE', label: 'Like' },
  { value: 'PRAISE', label: 'Celebrate' },
  { value: 'EMPATHY', label: 'Love' },
  { value: 'APPRECIATION', label: 'Support' },
  { value: 'INTEREST', label: 'Insightful' },
  { value: 'ENTERTAINMENT', label: 'Funny' },
  { value: 'RANDOM', label: 'Random' },
];

const actionIcons = {
  invitation: IconUserPlus,
  check_connection: IconUserCheck,
  message: IconMessage,
  follow: IconHeart,
  visit: IconEye,
  react: IconThumbUp,
  comment: IconMessages,
  like_profile_posts: IconHeart,
  contact_info: IconAddressBook,
} satisfies Record<SequenceStepKind, typeof IconMessage>;

function newId() {
  return crypto.randomUUID();
}

function updateStep(
  sequence: CampaignSequence,
  stepId: string,
  patch: Partial<CampaignSequenceStep>,
): CampaignSequence {
  return {
    ...sequence,
    steps: sequence.steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s)),
  };
}

/** Always keep a linear next-pointer chain so delays stay relative to the previous step. */
function rewireLinear(steps: CampaignSequenceStep[]): CampaignSequenceStep[] {
  return steps.map((step, i) => ({
    ...step,
    onNoReply: steps[i + 1]?.id ?? null,
    onReply: steps[i + 1]?.id ?? null,
  }));
}

/** Cumulative calendar day from sequence start if every prior wait runs as configured. */
export function cumulativeDayAt(steps: CampaignSequenceStep[], index: number): number {
  let day = 0;
  for (let i = 0; i <= index && i < steps.length; i += 1) {
    day += Math.max(0, steps[i]?.delayDays ?? 0);
  }
  return day;
}

function delaySummary(delayDays: number, index: number): string {
  if (index === 0 || delayDays <= 0) return 'Runs immediately when this step is reached';
  if (delayDays === 1) return 'Waits 1 day after the previous step succeeds';
  return `Waits ${delayDays} days after the previous step succeeds`;
}

function defaultLabel(kind: SequenceStepKind): string {
  switch (kind) {
    case 'invitation':
      return 'Send invite';
    case 'check_connection':
      return 'Check connection';
    case 'message':
      return 'Message';
    case 'follow':
      return 'Follow';
    case 'visit':
      return 'Visit profile';
    case 'react':
      return 'React to latest post';
    case 'comment':
      return 'Comment on latest post';
    case 'like_profile_posts':
      return 'Like profile posts';
    case 'contact_info':
      return 'Find contact info';
    default:
      return kind;
  }
}

function isRemovable(step: CampaignSequenceStep, steps: CampaignSequenceStep[]): boolean {
  if (step.kind === 'invitation' || step.kind === 'check_connection') return false;
  if (step.kind === 'message') {
    return steps.filter((s) => s.kind === 'message').length > 1;
  }
  return true;
}

export function SequenceBuilder({
  value,
  onChange,
  mode,
  disabled,
  leads,
  onNeedLeads,
}: SequenceBuilderProps) {
  const steps = value.steps;
  const [selectedId, selectStep] = useState<string | null>(null);
  const step = steps.find((s) => s.id === selectedId) ?? steps.find((s) => s.kind === 'message') ?? steps[0];
  const index = steps.indexOf(step);
  const timeline = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = timeline.current;
    const item = list?.children[index] as HTMLElement | undefined;
    if (!list || !item) return;
    const start = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (start < 0) list.scrollTop += start;
    else if (start + item.offsetHeight > list.clientHeight)
      list.scrollTop += start + item.offsetHeight - list.clientHeight;
  }, [index, step?.id]);
  const locked = (s: CampaignSequenceStep) => s.kind === 'invitation' || s.kind === 'check_connection';
  // Keep the starting action and connection prerequisites in place.
  const canMove = (to: number) =>
    !disabled && index > 0 && to > 0 && to < steps.length && !locked(step) && !locked(steps[to]);
  function move(to: number) {
    if (!canMove(to)) return;
    const next = steps.slice();
    [next[index], next[to]] = [next[to], next[index]];
    selectStep(step.id);
    commit(next);
  }

  const commit = (nextSteps: CampaignSequenceStep[]) => {
    onChange({ version: 1, steps: rewireLinear(nextSteps) });
  };

  const setSteps = (next: CampaignSequenceStep[]) => {
    commit(next);
  };

  const patchStep = (stepId: string, patch: Partial<CampaignSequenceStep>) => {
    commit(updateStep(value, stepId, patch).steps);
  };

  const addStep = (kind: SequenceStepKind) => {
    if (disabled || steps.length >= MAX_SEQUENCE_STEPS) return;
    const id = newId();
    const n =
      kind === 'message'
        ? steps.filter((s) => s.kind === 'message').length + 1
        : steps.filter((s) => s.kind === kind).length + 1;
    const prev = steps[steps.length - 1];
    const nextSteps: CampaignSequenceStep[] = [
      ...steps,
      {
        id,
        kind,
        label: kind === 'message' ? `Message ${n}` : defaultLabel(kind),
        bodyTemplate: kind === 'message' || kind === 'comment' ? '' : undefined,
        delayDays: prev?.kind === 'message' || prev?.kind === 'comment' ? 3 : 0,
        sendIf: kind === 'message' || kind === 'comment' ? 'if_no_reply' : 'always',
        onNoReply: null,
        onReply: null,
        reactionType: kind === 'react' || kind === 'like_profile_posts' ? 'LIKE' : undefined,
        postResolve: kind === 'react' || kind === 'comment' ? 'latest' : undefined,
        postCount: kind === 'like_profile_posts' ? 5 : undefined,
      },
    ];
    selectStep(id);
    setSteps(nextSteps);
  };

  const removeStep = (stepId: string) => {
    if (disabled) return;
    const step = steps.find((s) => s.id === stepId);
    if (!step || !isRemovable(step, steps)) return;
    const remaining = steps.filter((s) => s.id !== stepId);
    if (index === 0 && remaining.length) remaining[0] = { ...remaining[0], delayDays: 0 };
    selectStep(remaining[index]?.id ?? remaining[index - 1]?.id ?? null);
    setSteps(remaining);
  };

  const resetDefault = () => {
    if (disabled) return;
    if (!window.confirm('Reset this sequence? Only your first message will be kept.')) return;
    selectStep(null);
    const firstMsg = steps.find((s) => s.kind === 'message')?.bodyTemplate ?? '';
    onChange(
      mode === 'message_1st'
        ? defaultMessage1stSequence(firstMsg)
        : defaultInviteThenMessageSequence(firstMsg),
    );
  };

  const prevLabel = steps[index - 1]?.label?.trim();
  const control =
    'inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-blue-50 disabled:opacity-35';
  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-slate-950">Campaign sequence</h3>
          <p className="mt-1 text-xs text-slate-500">
            {steps.length} of {MAX_SEQUENCE_STEPS} steps · Days show the earliest timing. Each wait starts
            after the previous step finishes.
          </p>
        </div>
        {disabled ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">Read only</span>
        ) : (
          <button
            type="button"
            onClick={resetDefault}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-blue-700"
          >
            <IconRefresh size={15} />
            Reset sequence
          </button>
        )}
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(250px,32%)_minmax(0,1fr)]">
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50 p-3">
          <ol
            ref={timeline}
            aria-label="Sequence timeline"
            className="max-h-[42dvh] space-y-1 overflow-y-auto p-1 xl:max-h-[65dvh]"
          >
            {steps.map((item, i) => {
              const Icon = actionIcons[item.kind];
              const current = item.id === step.id;
              return (
                <li key={item.id}>
                  {i > 0 && (
                    <div className="ml-7 flex items-center gap-1.5 border-l border-dashed border-slate-300 py-2 pl-4 text-xs text-slate-500">
                      <IconClock size={13} />
                      {item.delayDays
                        ? 'Wait ' + item.delayDays + (item.delayDays === 1 ? ' day' : ' days')
                        : 'Immediately'}
                    </div>
                  )}
                  <button
                    type="button"
                    aria-pressed={current}
                    onClick={() => selectStep(item.id)}
                    className={
                      'flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ' +
                      (current
                        ? 'border-blue-500 bg-white shadow-sm ring-2 ring-blue-100'
                        : 'border-slate-200 bg-white hover:border-blue-300')
                    }
                  >
                    <span
                      className={
                        'grid size-9 shrink-0 place-items-center rounded-xl ' +
                        (current ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700')
                      }
                    >
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-medium text-slate-500">
                        Step {i + 1} · Day {cumulativeDayAt(steps, i)}
                      </span>
                      <span className="block truncate text-sm font-semibold text-slate-900">
                        {item.label?.trim() || defaultLabel(item.kind)}
                      </span>
                      <span className="block text-xs text-blue-700">
                        {SEND_IF_OPTIONS.find((opt) => opt.value === item.sendIf)?.label}
                      </span>
                      {(item.kind === 'message' || item.kind === 'comment') && !item.bodyTemplate?.trim() && (
                        <span className="text-xs text-amber-700">Text needed</span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {!disabled && (
            <label className="mt-3 flex items-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50 px-3 text-sm font-semibold text-blue-700">
              <IconPlus size={17} />
              <select
                aria-label="Add step"
                className="h-11 min-w-0 flex-1 bg-transparent"
                value=""
                disabled={steps.length >= MAX_SEQUENCE_STEPS}
                onChange={(e) => addStep(e.target.value as SequenceStepKind)}
              >
                <option value="" disabled>
                  {steps.length >= MAX_SEQUENCE_STEPS ? 'Step limit reached' : 'Add step'}
                </option>
                {ADDABLE_KINDS.map((item) => (
                  <option key={item.kind} value={item.kind}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        {step && (
          <div
            key={step.id}
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-medium text-blue-700">
                  Step {index + 1} · Day {cumulativeDayAt(steps, index)}
                </p>
                <h4 className="text-base font-semibold text-slate-900">{defaultLabel(step.kind)}</h4>
              </div>
              {!disabled && (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    className={control}
                    disabled={!canMove(index - 1)}
                    title="Move step up"
                    aria-label="Move step up"
                    onClick={() => move(index - 1)}
                  >
                    <IconArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    className={control}
                    disabled={!canMove(index + 1)}
                    title="Move step down"
                    aria-label="Move step down"
                    onClick={() => move(index + 1)}
                  >
                    <IconArrowDown size={16} />
                  </button>
                  {isRemovable(step, steps) && (
                    <button
                      type="button"
                      className={control + ' hover:text-rose-600'}
                      title="Remove step"
                      aria-label="Remove step"
                      onClick={() => removeStep(step.id)}
                    >
                      <IconTrash size={16} />
                    </button>
                  )}
                </div>
              )}
            </div>
            <label className="mb-3 block text-xs font-medium text-slate-600">
              Step name
              <input
                className={inputClass + ' mt-1'}
                placeholder={defaultLabel(step.kind)}
                value={step.label ?? ''}
                disabled={disabled}
                onChange={(e) => patchStep(step.id, { label: e.target.value })}
              />
            </label>
            <div className="mb-3 grid gap-3 sm:grid-cols-2">
              <label className="block text-xs font-medium text-slate-600">
                Wait after previous step (days)
                <input
                  type="number"
                  min={0}
                  max={90}
                  className={`${inputClass} mt-1`}
                  value={step.delayDays}
                  disabled={disabled || index === 0}
                  onChange={(e) =>
                    patchStep(step.id, {
                      delayDays: Math.max(0, Math.min(90, Number(e.target.value) || 0)),
                    })
                  }
                />
                <span className="mt-1 block text-[11px] font-normal text-slate-500">
                  {index === 0
                    ? 'First step has no wait.'
                    : delaySummary(step.delayDays, index) + (prevLabel ? ` (after “${prevLabel}”).` : '.')}
                </span>
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Run condition
                <select
                  className={`${inputClass} mt-1`}
                  value={step.sendIf}
                  disabled={disabled}
                  onChange={(e) => patchStep(step.id, { sendIf: e.target.value as SequenceSendIf })}
                >
                  {SEND_IF_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {step.kind === 'message' || step.kind === 'comment' ? (
              <MessageTemplateEditor
                value={step.bodyTemplate ?? ''}
                onChange={(bodyTemplate) => patchStep(step.id, { bodyTemplate })}
                disabled={disabled}
                leads={leads}
                onNeedLeads={onNeedLeads}
              />
            ) : step.kind === 'react' || step.kind === 'like_profile_posts' ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-medium text-slate-600">
                  Reaction
                  <select
                    className={`${inputClass} mt-1`}
                    value={step.reactionType ?? 'LIKE'}
                    disabled={disabled}
                    onChange={(e) => patchStep(step.id, { reactionType: e.target.value as ReactionType })}
                  >
                    {REACTION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
                {step.kind === 'like_profile_posts' ? (
                  <label className="block text-xs font-medium text-slate-600">
                    Number of posts
                    <input
                      type="number"
                      min={1}
                      max={20}
                      className={`${inputClass} mt-1`}
                      value={step.postCount ?? 5}
                      disabled={disabled}
                      onChange={(e) =>
                        patchStep(step.id, {
                          postCount: Math.max(1, Math.min(20, Number(e.target.value) || 5)),
                        })
                      }
                    />
                  </label>
                ) : (
                  <p className="self-end text-xs text-slate-500">Uses the prospect&apos;s latest post.</p>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {step.kind === 'invitation'
                  ? 'Blank connection request (no note).'
                  : step.kind === 'check_connection'
                    ? 'Checks whether they accepted before messaging.'
                    : step.kind === 'follow'
                      ? 'Follows the prospect (does not send a connection request).'
                      : step.kind === 'visit'
                        ? 'Opens the profile to register a view.'
                        : step.kind === 'contact_info'
                          ? 'Scrapes email/phone from LinkedIn contact info when visible.'
                          : null}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ensureSequence(
  sequence: CampaignSequence | undefined,
  mode: 'invite_then_message' | 'message_1st',
  messageTemplate: string,
): CampaignSequence {
  if (sequence?.steps?.length) return sequence;
  return mode === 'message_1st'
    ? defaultMessage1stSequence(messageTemplate)
    : defaultInviteThenMessageSequence(messageTemplate);
}
