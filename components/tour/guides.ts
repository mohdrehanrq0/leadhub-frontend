export const guides = {
  research: [
    '/dashboard/content/research',
    'Research Studio',
    'Add a creator’s LinkedIn profile',
    'Sync their recent posts',
    'Select posts to start a draft',
  ],
  lists: [
    '/dashboard/prospect-lists',
    'Prospect Lists',
    'Create a list for one audience',
    'Add people from LinkedIn',
    'Enrich profiles for available emails',
  ],
  campaigns: [
    '/dashboard/campaigns',
    'Campaigns',
    'Choose a prospect list',
    'Write your outreach sequence',
    'Review recipients before launching',
  ],
  linkedin: [
    '/dashboard/content',
    'LinkedIn posts',
    'Start a new post',
    'Preview your draft',
    'Choose a publishing time',
  ],
  engagement: [
    '/dashboard/engagement',
    'Engagement Inbox',
    'Choose posts to monitor and how often they are checked',
    'Review new comments',
    'Check reply settings before enabling automation',
  ],
  gemini: [
    '/dashboard/settings/profile',
    'AI settings',
    'Find the Gemini settings below',
    'Enter your own Gemini API key',
    'Save the key to enable AI tools',
  ],
} as const;

export type Guide = keyof typeof guides;
export type Progress = {
  guide: Guide | 'welcome';
  state: 'existing' | 'active' | 'skipped' | 'completed';
  step: number;
  revision: number;
  details?: Details;
};
export const destinations = [
  ['research', 'Research creators', guides.research[0]],
  ['linkedin', 'Write a LinkedIn post', '/dashboard/content/new'],
  ['lists', 'Organize prospects', guides.lists[0]],
  ['campaigns', 'Build a campaign', '/dashboard/campaigns/new'],
  ['extension', 'Connect the extension', '/dashboard/settings/extension'],
] as const;

export type Task = (typeof destinations)[number][0];
export type Goal = 'brand' | 'leads' | 'both';
export type Details = { goal: Goal; done: Exclude<Task, 'campaigns'>[] };
export function tourSteps(goal: Goal): Task[] {
  return goal === 'leads'
    ? ['extension', 'lists', 'campaigns', 'research', 'linkedin']
    : ['extension', 'research', 'linkedin', 'lists', 'campaigns'];
}
export function initialStep(rows: Progress[]) {
  const w = rows.find((r) => r.guide === 'welcome');
  return !w ? 0 : w.state === 'active' ? (w.details ? Math.min(6, w.step) : 0) : null;
}
export const prompts = {
  extension: [
    'Connect Chrome',
    'Click Connect extension to link your browser. You can also come back later.',
  ],
  research: [
    'Find a post idea',
    'In Profiles, paste a LinkedIn or X creator URL and click Add to sync posts. Look for a question you could answer.',
  ],
  linkedin: [
    'Write your first post',
    'Write a short tip and check the preview. Save draft to continue. Scheduling and publishing are separate actions.',
  ],
  lists: [
    'Organize your prospects',
    'Click Create list. Name it after one audience, like “Agency founders”. You can add LinkedIn contacts later.',
  ],
  campaigns: [
    'See how outreach works',
    'Explore the sample sequence and inboxes here. The builder below is live. Only launch when your real recipients and messages are ready.',
  ],
};
