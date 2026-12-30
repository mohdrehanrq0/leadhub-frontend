import api from './api';

export async function activateCampaign(id: string) {
  try {
    await api.post('/api/campaigns/' + id + '/start');
    return true;
  } catch (e) {
    if ((e as { response?: { data?: { code?: string } } }).response?.data?.code !== 'campaign_limit')
      throw e;
    const { data } = await api.get('/api/campaigns');
    const active = data.data.filter((c: { status: string }) => c.status === 'active');
    if (active.length !== 1) throw e;
    const old = active[0];
    if (
      !window.confirm(
        'Free includes one active campaign. Pause “' +
          old.name +
          '” and start this one? To keep both running, cancel and upgrade in Billing.',
      )
    )
      return false;
    await api.post('/api/campaigns/' + old.id + '/stop');
    try {
      await api.post('/api/campaigns/' + id + '/start');
      return true;
    } catch {
      throw new Error('Previous campaign paused. Check the new campaign before resuming.');
    }
  }
}
