export const PERMISSION_ACTIONS = ['view', 'update'];

export const USER_PERMISSION_MODULES = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    actions: { view: true, update: false },
  },
  {
    id: 'reports',
    label: 'Reports',
    actions: { view: true, update: false },
  },
  {
    id: 'payments',
    label: 'Payments / Payment Methods',
    actions: { view: true, update: true },
  },
];

export const DEFAULT_USER_PERMISSIONS = {
  modules: {
    dashboard: { view: true, update: false },
    reports: { view: true, update: false },
    payments: { view: true, update: true },
  },
};

export function normalizeUserPermissions(permissions) {
  const base = {
    modules: {
      ...DEFAULT_USER_PERMISSIONS.modules,
      ...(permissions?.modules ?? {}),
    },
  };

  for (const module of USER_PERMISSION_MODULES) {
    const current = { ...DEFAULT_USER_PERMISSIONS.modules[module.id], ...base.modules[module.id] };
    for (const action of PERMISSION_ACTIONS) {
      if (!module.actions[action]) {
        current[action] = false;
      } else if (!current.view && action !== 'view') {
        current[action] = false;
      }
    }
    base.modules[module.id] = current;
  }

  return base;
}

function modulesSupporting(action) {
  return USER_PERMISSION_MODULES.filter((module) => module.actions[action]);
}

export function isFullAccessChecked(action, permissions) {
  const supported = modulesSupporting(action);
  if (supported.length === 0) return false;
  return supported.every((module) => permissions.modules[module.id]?.[action]);
}

export function setFullAccessForAction(action, checked, permissions) {
  const next = normalizeUserPermissions(permissions);
  for (const module of modulesSupporting(action)) {
    next.modules[module.id] = {
      ...next.modules[module.id],
      [action]: checked,
    };
    if (!checked && action === 'view') {
      next.modules[module.id].update = false;
    }
  }
  return normalizeUserPermissions(next);
}

export function setModulePermission(moduleId, action, checked, permissions) {
  const next = normalizeUserPermissions(permissions);
  const moduleDef = USER_PERMISSION_MODULES.find((module) => module.id === moduleId);
  if (!moduleDef?.actions[action]) return next;

  next.modules[moduleId] = {
    ...next.modules[moduleId],
    [action]: checked,
  };

  if (action === 'view' && !checked) {
    next.modules[moduleId].update = false;
  }

  return normalizeUserPermissions(next);
}

export function hasAnyViewPermission(permissions) {
  return USER_PERMISSION_MODULES.some((module) => permissions.modules[module.id]?.view);
}

function pinV2DashboardView(permissions) {
  const next = normalizeUserPermissions(permissions);
  next.modules.dashboard = { ...next.modules.dashboard, view: true };
  return next;
}

/** V2 list layout: every module permission that applies is enabled. */
export function isV2FullAccessChecked(permissions) {
  return USER_PERMISSION_MODULES.every((module) => {
    const perms = permissions.modules[module.id] ?? {};
    return PERMISSION_ACTIONS.filter((action) => module.actions[action]).every((action) => perms[action]);
  });
}

export function setV2FullAccess(checked, permissions) {
  let next = normalizeUserPermissions(permissions);
  for (const module of USER_PERMISSION_MODULES) {
    const modulePerms = { ...next.modules[module.id] };
    for (const action of PERMISSION_ACTIONS) {
      if (module.actions[action]) modulePerms[action] = checked;
    }
    next.modules[module.id] = modulePerms;
  }
  return pinV2DashboardView(next);
}

export function isV2ViewReportsChecked(permissions) {
  return Boolean(permissions.modules.reports?.view);
}

export function setV2ViewReports(checked, permissions) {
  return pinV2DashboardView(setModulePermission('reports', 'view', checked, permissions));
}

export function isV2ViewInvoicesChecked(permissions) {
  return Boolean(permissions.modules.payments?.view);
}

export function setV2ViewInvoices(checked, permissions) {
  let next = setModulePermission('payments', 'view', checked, permissions);
  if (!checked) {
    next = setV2PayAndPaymentMethods(false, next);
  }
  return pinV2DashboardView(next);
}

export function isV2PayAndPaymentMethodsChecked(permissions) {
  const perms = permissions.modules.payments ?? {};
  return Boolean(perms.update);
}

export function setV2PayAndPaymentMethods(checked, permissions) {
  let next = normalizeUserPermissions(permissions);
  next.modules.payments = {
    ...next.modules.payments,
    view: checked ? true : next.modules.payments?.view,
    update: checked,
  };
  return pinV2DashboardView(next);
}
