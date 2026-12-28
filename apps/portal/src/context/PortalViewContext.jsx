import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'filtergo_portal_view_role';

const ROLES = ['admin', 'franchise_owner', 'customer'];

const PortalViewContext = createContext(null);

function toRole(value) {
  return ROLES.includes(value) ? value : 'admin';
}

function readStoredRole() {
  try {
    return toRole(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return 'admin';
  }
}

export function PortalViewProvider({ children }) {
  const [role, setRoleState] = useState(readStoredRole);

  const setRole = useCallback((next) => {
    const role = toRole(next);
    setRoleState(role);
    try {
      sessionStorage.setItem(STORAGE_KEY, role);
    } catch {
      /* The switch still works for this visit if storage is blocked. */
    }
  }, []);

  const value = useMemo(
    () => ({
      role,
      isAdmin: role === 'admin',
      isFranchiseOwner: role === 'franchise_owner',
      /** Admins and franchise owners both invite and manage people. */
      canManageUsers: role === 'admin' || role === 'franchise_owner',
      setRole,
    }),
    [role, setRole],
  );

  return <PortalViewContext.Provider value={value}>{children}</PortalViewContext.Provider>;
}

export function usePortalView() {
  const ctx = useContext(PortalViewContext);
  if (!ctx) {
    throw new Error('usePortalView must be used within PortalViewProvider');
  }
  return ctx;
}
