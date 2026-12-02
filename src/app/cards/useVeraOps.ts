import { useEffect, useState } from 'react';
import { useExtensionContext } from '@hubspot/ui-extensions';
import { mockApi, type VeraOpsApi } from '@veraops/shared/api';
import type { ContactIntelligence } from '@veraops/shared/types';

/**
 * The API every card uses. Fixtures by default; swap in `httpApi` from
 * `veraopsHttpApi.ts` once a backend is listening.
 */
export const api: VeraOpsApi = mockApi;

/** Loads the VeraOps view of the contact record the card sits on. */
export function useContactIntelligence(): {
  contactId: string;
  data: ContactIntelligence | null;
  error: string | null;
} {
  const context = useExtensionContext<'crm.record.tab'>();
  const contactId = String(context.crm.objectId);
  const [data, setData] = useState<ContactIntelligence | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    api
      .getContact(contactId)
      .then((result) => live && setData(result))
      .catch((err: unknown) => live && setError(String(err)));
    return () => {
      live = false;
    };
  }, [contactId]);

  return { contactId, data, error };
}
