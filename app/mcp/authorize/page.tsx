'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthSplitLayout } from '../../../components/layout/AuthSplitLayout';
import { authFieldClass, btnOutline, btnPrimary, spinnerClass } from '../../../components/ui/styles';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../lib/api';

type Workspace = { id: string; name: string };
type ContextResponse = { success: true; data: { clientName: string; workspaces: Workspace[] } };

function McpAuthorizeForm() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const request = searchParams.get('request') ?? '';

  const [clientName, setClientName] = useState<string>('An AI assistant');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspaceId, setWorkspaceId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<'approve' | 'deny' | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Not signed in: go to login and come back to this exact consent request.
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      const back = `/mcp/authorize?request=${encodeURIComponent(request)}`;
      router.replace(`/login?from=${encodeURIComponent(back)}`);
    }
  }, [authLoading, user, request, router]);

  useEffect(() => {
    if (authLoading || !user) return;
    if (!request) {
      setError('This connection link is missing its details. Start the connection again from your AI app.');
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get<ContextResponse>('/api/mcp-oauth/context', { params: { request } });
        if (cancelled) return;
        setClientName(res.data.data.clientName);
        setWorkspaces(res.data.data.workspaces);
        setWorkspaceId(res.data.data.workspaces[0]?.id ?? '');
      } catch (err: unknown) {
        if (cancelled) return;
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'This connection request is invalid or has expired. Start again from your AI app.';
        setError(message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, request]);

  async function decide(decision: 'approve' | 'deny') {
    setSubmitting(decision);
    setError(null);
    try {
      const res = await api.post<{ success: true; data: { redirectTo: string } }>(
        '/api/mcp-oauth/decision',
        { request, decision, workspaceId: decision === 'approve' ? workspaceId : undefined },
      );
      window.location.href = res.data.data.redirectTo;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Something went wrong. Please try again.';
      setError(message);
      setSubmitting(null);
    }
  }

  const busy = loading || authLoading || !user;

  return (
    <AuthSplitLayout
      panelTitle="Connect your AI assistant"
      panelSubtitle="Let Claude or Cursor draft, schedule, and manage your LinkedIn posts and articles in LeadHub."
      title={`Allow ${clientName} to use LeadHub?`}
      subtitle="You stay in control. You can disconnect at any time from LeadHub settings."
    >
      {busy && !error ? (
        <div className="flex justify-center py-10">
          <div className={spinnerClass} />
        </div>
      ) : (
        <div className="space-y-5">
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
          ) : null}

          {!error && (
            <>
              <div className="space-y-2 text-sm text-slate-600">
                <p>This connection will be able to:</p>
                <ul className="list-disc space-y-1 pl-5">
                  <li>View and search posts and articles in the workspace you choose</li>
                  <li>Create, edit, schedule, and cancel posts and articles</li>
                  <li>Upload images and documents for those posts</li>
                </ul>
              </div>

              {workspaces.length === 0 ? (
                <p className="text-sm text-slate-600">
                  You are not a member of any workspace yet. Create or join one in LeadHub first.
                </p>
              ) : (
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-slate-700">Workspace</span>
                  <select
                    className={authFieldClass}
                    value={workspaceId}
                    onChange={(e) => setWorkspaceId(e.target.value)}
                    disabled={submitting !== null}
                  >
                    {workspaces.map((ws) => (
                      <option key={ws.id} value={ws.id}>
                        {ws.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className={btnOutline}
                  onClick={() => decide('deny')}
                  disabled={submitting !== null}
                >
                  {submitting === 'deny' ? 'Cancelling…' : 'Deny'}
                </button>
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => decide('approve')}
                  disabled={submitting !== null || !workspaceId}
                >
                  {submitting === 'approve' ? 'Connecting…' : 'Allow'}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </AuthSplitLayout>
  );
}

export default function McpAuthorizePage() {
  return (
    <Suspense fallback={null}>
      <McpAuthorizeForm />
    </Suspense>
  );
}
