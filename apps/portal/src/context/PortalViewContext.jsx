import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'filtergo_portal_view_role';

const PortalViewContext = createContext(null);

function readStoredRole() {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === 'customer' ? 'customer' : 'admin';
  } catch {
    return 'admin';
  }
}

export function PortalViewProvider({ children }) {
  const [role, setRoleState] = useState(readStoredRole);

  const setRole = useCallback((next) => {
    const role = next === 'customer' ? 'customer' : 'admin';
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
