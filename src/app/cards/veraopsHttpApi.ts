import { hubspot } from '@hubspot/ui-extensions';
import type { AfterAction, ClientStatus, VeraOpsApi } from '@veraops/shared/api';
import type { ContactIntelligence } from '@veraops/shared/types';

/**
 * HTTP adapter for the VeraOps backend, called through `hubspot.fetch`.
 *
 * HubSpot signs each request, so the backend can check it came from this app
 * and knows which portal and user sent it. The base URL must be listed in
 * `permittedUrls.fetch` in app-hsmeta.json. It is a placeholder here: the
 * experiment stopped before this adapter was switched on.
 */
const BASE_URL = 'https://api.example.com/hubspot';

async function call<T>(
  path: string,
  method: 'GET' | 'POST',
  body?: Record<string, unknown>,
): Promise<T> {
  const response = await hubspot.fetch(`${BASE_URL}${path}`, {
    method,
    body,
    timeout: 10_000,
  });
  if (!response.ok) {
    throw new Error(`VeraOps backend returned ${response.status} for ${path}`);
  }
  return (await response.json()) as T;
}

export const httpApi: VeraOpsApi = {
  getContact: (contactId) => call<ContactIntelligence>(`/contacts/${contactId}`, 'GET'),
  refresh: async (contactId, what) => {
    const result = await call<{ message: string }>(`/contacts/${contactId}/refresh`, 'POST', { what });
    return result.message;
  },
  setAfterAction: (contactId, action: AfterAction) =>
    call<void>(`/contacts/${contactId}/after-action`, 'POST', { action }),
  setLinkedInProfile: (contactId, slugOrNone) =>
    call<void>(`/contacts/${contactId}/linkedin`, 'POST', { slug: slugOrNone }),
  setClientStatus: (contactId, status: ClientStatus) =>
    call<void>(`/contacts/${contactId}/client-status`, 'POST', { ...status }),
};
