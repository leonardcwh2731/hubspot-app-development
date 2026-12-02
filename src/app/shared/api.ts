/**
 * The contract between the HubSpot app and the VeraOps backend.
 *
 * The cards only talk to `VeraOpsApi`. `mockApi` answers from fixtures and is
 * the default. The HTTP adapter (`cards/veraopsHttpApi.ts`) shows how the real
 * calls would go through `hubspot.fetch`; the experiment stopped before it was
 * switched on, so nothing here depends on it.
 */
import { contactIntelligence } from './fixtures.ts';
import type { ContactIntelligence } from './types.ts';

export type AfterAction = 'important' | 'normal' | 'do_not_contact' | 'allow_contact';

export interface ClientStatus {
  isClient: boolean;
  engagement: 'Engage' | 'Expand' | 'Ended';
  satisfaction: number;
}

export interface VeraOpsApi {
  /** Relationship context, signals and paths for one HubSpot contact. */
  getContact(contactId: string): Promise<ContactIntelligence>;
  /** Ask the backend to re-run signals (or another refresh) for a contact. */
  refresh(contactId: string, what: 'signals' | 'email' | 'path' | 'deals' | 'similar'): Promise<string>;
  /** Same choices as the digest email's after-action buttons. */
  setAfterAction(contactId: string, action: AfterAction): Promise<void>;
  /** Correct the LinkedIn profile we matched to this contact. */
  setLinkedInProfile(contactId: string, slugOrNone: string | null): Promise<void>;
  setClientStatus(contactId: string, status: ClientStatus): Promise<void>;
}

const REFRESH_LABEL: Record<string, string> = {
  signals: 'Signals refreshed',
  email: 'Email re-verified',
  path: 'Path refreshed',
  deals: 'Deal analysis refreshed',
  similar: 'Similar relationships refreshed',
};

/** Answers from fixtures, never touches the network. */
export const mockApi: VeraOpsApi = {
  async getContact() {
    return contactIntelligence();
  },
  async refresh(_contactId, what) {
    return REFRESH_LABEL[what] ?? 'Refreshed';
  },
  async setAfterAction() {},
  async setLinkedInProfile() {},
  async setClientStatus() {},
};
