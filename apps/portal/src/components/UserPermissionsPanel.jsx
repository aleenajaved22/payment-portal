import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { DEFAULT_USER_PERMISSIONS } from '../data/userPermissionCatalog';
import { UserPermissionsPanelV1 } from './UserPermissionsPanelV1';

export function UserPermissionsPanel({
  value = DEFAULT_USER_PERMISSIONS,
  onChange,
  idPrefix = 'user-permissions',
  readOnly = false,
}) {
  const theme = useTheme();

  return (
    <Stack spacing={1.5}>
      <Stack spacing={readOnly ? 0 : 0.5}>
        <Typography sx={{ fontSize: 14, fontWeight: 700, color: theme.palette.textPrimary }}>
          Permissions
        </Typography>
        {!readOnly ? (
          <Typography sx={{ fontSize: 12, lineHeight: '20px', color: theme.palette.textPlaceholder }}>
            These apply to every property selected above. A module needs &quot;View&quot; permission before its other
            permissions take effect.
          </Typography>
        ) : null}
      </Stack>

      <UserPermissionsPanelV1 value={value} onChange={onChange} idPrefix={idPrefix} readOnly={readOnly} />
    </Stack>
  );
}
