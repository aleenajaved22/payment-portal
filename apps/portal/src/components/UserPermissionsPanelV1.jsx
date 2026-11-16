import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { Checkbox } from './design-system';
import {
  DEFAULT_USER_PERMISSIONS,
  PERMISSION_ACTIONS,
  USER_PERMISSION_MODULES,
  isFullAccessChecked,
  setFullAccessForAction,
  setModulePermission,
} from '../data/userPermissionCatalog';

const ACTION_LABELS = {
  view: 'View',
  update: 'Edit',
};

const GRID_COLUMNS = 'minmax(0, 1fr) repeat(2, 86px)';

function PermissionActionHeader({ action }) {
  return (
    <Typography
      component="span"
      noWrap
      sx={{
        display: 'block',
        width: '100%',
        fontSize: 13,
        fontWeight: 600,
        lineHeight: '20px',
        textAlign: 'center',
      }}
    >
      {ACTION_LABELS[action]}
    </Typography>
  );
}

function PermissionDash() {
  const theme = useTheme();
  return (
    <Typography
      component="span"
      aria-hidden
      sx={{ display: 'block', textAlign: 'center', fontSize: 14, lineHeight: '20px', color: theme.palette.textSecondary3 }}
    >
      —
    </Typography>
  );
}

function PermissionCellCheckbox({ id, checked, disabled, onChange, ariaLabel }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <Checkbox
        id={id}
        size="small"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        inputProps={{ 'aria-label': ariaLabel }}
        sx={{ p: 0.5 }}
      />
    </Box>
  );
}

export function UserPermissionsPanelV1({
  value = DEFAULT_USER_PERMISSIONS,
  onChange,
  idPrefix = 'user-permissions',
  readOnly = false,
}) {
  const theme = useTheme();

  const headerSx = {
    display: 'grid',
    gridTemplateColumns: GRID_COLUMNS,
    alignItems: 'center',
    gap: 1,
    px: 1.5,
    py: 1,
    borderRadius: '8px 8px 0 0',
    borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
    backgroundColor: theme.palette.surfaceBrandSubtle,
    color: theme.palette.textPrimary,
    '& .MuiTypography-root': { color: `${theme.palette.textPrimary} !important` },
  };

  const rowSx = {
    display: 'grid',
    gridTemplateColumns: GRID_COLUMNS,
    alignItems: 'center',
    gap: 1,
    px: 1.5,
    py: 1.25,
    borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
    '&:last-child': { borderBottom: 0, borderRadius: '0 0 8px 8px' },
  };

  return (
    <Box
      sx={{
        border: `1px solid ${theme.palette.borderSubtle1}`,
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: theme.palette.surfaceWhite,
      }}
    >
      <Box sx={headerSx}>
        <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: '20px' }}>Modules</Typography>
        {PERMISSION_ACTIONS.map((action) => (
          <PermissionActionHeader key={action} action={action} />
        ))}
      </Box>

      <Box sx={rowSx}>
        <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: '20px', color: theme.palette.textPrimary }}>
          Has full access to all modules
        </Typography>
        {PERMISSION_ACTIONS.map((action) => {
          const supported = USER_PERMISSION_MODULES.some((module) => module.actions[action]);
          if (!supported) return <PermissionDash key={action} />;
          const fullViewOn = isFullAccessChecked('view', value);
          const disabled = readOnly ? true : action !== 'view' && !fullViewOn;
          return (
            <PermissionCellCheckbox
              key={action}
              id={`${idPrefix}-full-${action}`}
              checked={isFullAccessChecked(action, value)}
              disabled={disabled}
              onChange={(checked) => !readOnly && onChange?.(setFullAccessForAction(action, checked, value))}
              ariaLabel={`Full access — ${ACTION_LABELS[action]}`}
            />
          );
        })}
      </Box>

      {USER_PERMISSION_MODULES.map((module) => (
        <Box key={module.id} sx={rowSx}>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: '20px', color: theme.palette.textPrimary }}>
              {module.label}
            </Typography>
            {module.description ? (
              <Typography sx={{ mt: 0.25, fontSize: 12, lineHeight: '16px', color: theme.palette.textSecondary2 }}>
                {module.description}
              </Typography>
            ) : null}
          </Box>
          {PERMISSION_ACTIONS.map((action) => {
            if (!module.actions[action]) return <PermissionDash key={action} />;
            const modulePerms = value.modules[module.id] ?? {};
            const viewEnabled = modulePerms.view;
            const disabled = readOnly ? true : action !== 'view' && !viewEnabled;
            return (
              <PermissionCellCheckbox
                key={action}
                id={`${idPrefix}-${module.id}-${action}`}
                checked={Boolean(modulePerms[action])}
                disabled={disabled}
                onChange={(checked) =>
                  !readOnly && onChange?.(setModulePermission(module.id, action, checked, value))
                }
                ariaLabel={`${module.label} — ${ACTION_LABELS[action]}`}
              />
            );
          })}
        </Box>
      ))}
    </Box>
  );
}
