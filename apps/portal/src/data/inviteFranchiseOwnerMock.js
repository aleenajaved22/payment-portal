import { FIGMA_EDIT_USER_ASSOCIATIONS, getCompaniesForSites } from './franchiseSiteCatalog';
import { mockUsers } from './mockUsers';
import {
  DEFAULT_USER_PERMISSIONS,
  normalizeUserPermissions,
  setFullAccessForAction,
} from './userPermissionCatalog';

/** Franchises of the signed-in user in the Franchise Owner view: the seeded owner's. */
export const SIGNED_IN_OWNER_FRANCHISES = mockUsers.find((user) => user.franchiseOwner)?.franchises ?? [];

/** Demo delay before invite email verification resolves (ms). */
export const INVITE_EMAIL_VERIFY_MS = 1600;

/** Invite demo: after verification, any syntactically valid email is treated as franchise owner. */
export function isFranchiseOwnerInviteEmail(email) {
  const normalized = email.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalized);
}

export function getFranchiseOwnerInviteMock() {
  let permissions = normalizeUserPermissions(DEFAULT_USER_PERMISSIONS);
  permissions = setFullAccessForAction('view', true, permissions);
  permissions = setFullAccessForAction('update', false, permissions);

  return {
    firstName: 'Morgan',
    lastName: 'Whitfield',
    franchises: [...FIGMA_EDIT_USER_ASSOCIATIONS.franchises],
    companies: getCompaniesForSites(FIGMA_EDIT_USER_ASSOCIATIONS.sites),
    sites: [...FIGMA_EDIT_USER_ASSOCIATIONS.sites],
    permissions,
  };
}