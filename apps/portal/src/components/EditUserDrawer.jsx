import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import { useEffect, useMemo, useState } from 'react';
import { Button, Drawer, TextField } from './design-system';
import { FranchiseOwnerEmailAdornment } from './FranchiseOwnerEmailAdornment';
import { MultiSelectWithChips } from './MultiSelectWithChips';
import { FRANCHISE_OPTIONS, getSitesForFranchises } from '../data/franchiseSiteCatalog';
import { getUserAssociations } from '../data/userAssociationsMock';
import { DEFAULT_USER_PERMISSIONS, hasAnyViewPermission, normalizeUserPermissions } from '../data/userPermissionCatalog';
import { UserPermissionsPanel } from './UserPermissionsPanel';

const DRAWER_WIDTH = 'min(860px, 96vw)';

const fieldInputSx = (theme) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '8px',
    minHeight: 44,
    '& .MuiOutlinedInput-input': {
      fontSize: 16,
      lineHeight: '24px',
      py: '10px',
      px: '14px',
      '&::placeholder': {
        color: theme.palette.textPlaceholderField,
        opacity: 1,
      },
    },
  },
});

const readOnlyEmailSx = (theme, showAdornment) => ({
  ...fieldInputSx(theme),
  '& .MuiOutlinedInput-root': {
    ...fieldInputSx(theme)['& .MuiOutlinedInput-root'],
    backgroundColor: theme.palette.surfaceGreySubtle,
    ...(showAdornment ? { pr: 0 } : null),
  },
  '& .MuiOutlinedInput-input': {
    fontSize: 16,
    lineHeight: '24px',
    py: '10px',
    px: '14px',
    color: theme.palette.textSecondary2,
    WebkitTextFillColor: theme.palette.textSecondary2,
  },
});

function splitDisplayName(fullName) {
  const trimmed = (fullName ?? '').trim();
  if (!trimmed) return { firstName: '', lastName: '' };
  const spaceIndex = trimmed.indexOf(' ');
  if (spaceIndex === -1) return { firstName: trimmed, lastName: '' };
  return {
    firstName: trimmed.slice(0, spaceIndex),
    lastName: trimmed.slice(spaceIndex + 1).trim(),
  };
}

function combineDisplayName(firstName, lastName) {
  return [firstName, lastName].map((part) => part.trim()).filter(Boolean).join(' ');
}

function FieldLabel({ children, htmlFor, required = false }) {
  const theme = useTheme();
  return (
    <Typography
      component="label"
      htmlFor={htmlFor}
      sx={{
        display: 'block',
        mb: 0.75,
        fontSize: 14,
        fontWeight: 500,
        lineHeight: '20px',
        color: theme.palette.textSecondary3,
      }}
    >
      {children}
      {required ? (
        <Box component="span" sx={{ color: theme.palette.textAlert, ml: 0.25 }} aria-hidden="true">
          *
        </Box>
      ) : null}
    </Typography>
  );
}

/** CBX Edit User — same layout and franchise-owner treatment as Invite User; email read-only. */
export function EditUserDrawer({ open, user, onClose, onUpdate }) {
  const theme = useTheme();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [franchises, setFranchises] = useState([]);
  const [sites, setSites] = useState([]);
  const [permissions, setPermissions] = useState(() => normalizeUserPermissions(DEFAULT_USER_PERMISSIONS));
  const [error, setError] = useState(null);

  const franchiseOwnerLocked = Boolean(user?.franchiseOwner);
  const siteOptions = useMemo(() => getSitesForFranchises(franchises), [franchises]);

  useEffect(() => {
    if (!open || !user) return;
    const associations = getUserAssociations(user);
    const { firstName: first, lastName: last } = splitDisplayName(user.name);
    setFirstName(first);
    setLastName(last);
    setFranchises(associations.franchises ?? []);
    setSites(associations.sites ?? []);
    setPermissions(normalizeUserPermissions(user.permissions ?? DEFAULT_USER_PERMISSIONS));
    setError(null);
  }, [open, user]);

  useEffect(() => {
    setSites((previous) => previous.filter((site) => siteOptions.includes(site)));
  }, [siteOptions]);

  const submit = () => {
    if (!user) return undefined;
    if (!firstName.trim()) return setError('First name is required');
    if (!franchiseOwnerLocked && !hasAnyViewPermission(permissions)) {
      return setError('Select at least one module with View access');
    }

    onUpdate(user.id, {
      name: combineDisplayName(firstName, lastName),
      roleId: user.roleId,
      franchises,
      sites,
      permissions,
    });
    onClose();
    return undefined;
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      ModalProps={{ BackdropProps: { sx: { backgroundColor: 'rgba(0, 0, 0, 0.6)' } } }}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: DRAWER_WIDTH },
          maxWidth: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: theme.shadows?.[16] ?? '0 8px 32px rgba(0,0,0,0.2)',
        },
      }}
    >
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, px: 3, py: 3 }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.125} sx={{ width: '100%' }}>
          <Box sx={{ flex: 1, minWidth: 0, pr: 2 }}>
            <Typography sx={{ fontSize: 20, fontWeight: 700, lineHeight: '28px', color: theme.palette.textPrimary }}>
              Edit User
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            aria-label="Close edit user panel"
            size="small"
            sx={{ flexShrink: 0, ml: 1, mr: -1, color: theme.palette.textSecondary2 }}
          >
            <CloseIcon sx={{ fontSize: 24 }} />
          </IconButton>
        </Stack>

        <Divider sx={{ mt: 2, mb: 2, borderColor: theme.palette.borderSubtle1 }} />

        <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
          <Stack spacing={3}>
            <Box sx={{ width: '100%', maxWidth: '100%', alignSelf: 'stretch' }}>
              <FieldLabel htmlFor="edit-user-email" required>
                Email
              </FieldLabel>
              <TextField
                id="edit-user-email"
                fullWidth
                value={user?.email ?? ''}
                disabled
                InputProps={{
                  endAdornment: franchiseOwnerLocked ? (
                    <FranchiseOwnerEmailAdornment phase="franchise_owner" />
                  ) : null,
                }}
                sx={readOnlyEmailSx(theme, franchiseOwnerLocked)}
              />
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'flex-start' }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <FieldLabel htmlFor="edit-user-first-name">First Name</FieldLabel>
                <TextField
                  id="edit-user-first-name"
                  fullWidth
                  placeholder="Enter first name"
                  value={firstName}
                  disabled={franchiseOwnerLocked}
                  onChange={(event) => {
                    setFirstName(event.target.value);
                    if (error) setError(null);
                  }}
                  sx={fieldInputSx(theme)}
                />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <FieldLabel htmlFor="edit-user-last-name">Last Name</FieldLabel>
                <TextField
                  id="edit-user-last-name"
                  fullWidth
                  placeholder="Enter last name"
                  value={lastName}
                  disabled={franchiseOwnerLocked}
                  onChange={(event) => {
                    setLastName(event.target.value);
                    if (error) setError(null);
                  }}
                  sx={fieldInputSx(theme)}
                />
              </Box>
            </Stack>
            {error ? (
              <Typography role="alert" sx={{ mt: -1.5, fontSize: 12, color: theme.palette.textAlert }}>
                {error}
              </Typography>
            ) : null}

            <Divider sx={{ borderColor: theme.palette.borderSubtle1 }} />

            <Stack
              spacing={3}
              sx={{
                ...(franchiseOwnerLocked
                  ? {
                      userSelect: 'none',
                      transition: 'opacity 0.35s ease',
                      '& [data-overflow-chip="true"]': { pointerEvents: 'auto' },
                    }
                  : null),
              }}
            >
              <Box>
                <Typography sx={{ fontSize: 14, fontWeight: 700, color: theme.palette.textPrimary }}>
                  Associated Franchise and Property
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 12, lineHeight: '20px', color: theme.palette.textPlaceholder }}>
                  Select the associated franchise and properties for the email address above
                </Typography>
              </Box>

              <Stack direction="column" spacing={3}>
                <Box sx={{ width: '100%', minWidth: 0 }}>
                  <MultiSelectWithChips
                    id="edit-franchises"
                    label="Franchise"
                    required={!franchiseOwnerLocked}
                    placeholder="Select Franchise"
                    options={FRANCHISE_OPTIONS}
                    value={franchises}
                    onChange={setFranchises}
                    disabled={franchiseOwnerLocked}
                  />
                </Box>
                <Box sx={{ width: '100%', minWidth: 0 }}>
                  <MultiSelectWithChips
                    id="edit-sites"
                    label="Property"
                    required={!franchiseOwnerLocked}
                    placeholder="Select Property"
                    options={siteOptions}
                    value={sites}
                    onChange={setSites}
                    disabled={franchiseOwnerLocked || franchises.length === 0}
                  />
                </Box>
              </Stack>
            </Stack>

            <Divider sx={{ borderColor: theme.palette.borderSubtle1 }} />

            <Box
              sx={
                franchiseOwnerLocked
                  ? { pointerEvents: 'none', userSelect: 'none', transition: 'opacity 0.35s ease' }
                  : undefined
              }
            >
              <UserPermissionsPanel
                idPrefix="edit-permissions"
                value={permissions}
                onChange={setPermissions}
                readOnly={franchiseOwnerLocked}
              />
            </Box>
          </Stack>
        </Box>

        <Box sx={{ flexShrink: 0, pt: 2 }}>
          <Divider sx={{ mb: 2, borderColor: theme.palette.borderSubtle1 }} />
          <Stack direction="row" spacing={1.5} justifyContent="flex-end">
            <Button variant="secondaryGrey" onClick={onClose} sx={{ height: 36, px: 2 }}>
              Cancel
            </Button>
            <Button variant="primary" onClick={submit} sx={{ height: 36, px: 2 }}>
              Update
            </Button>
          </Stack>
        </Box>
      </Box>
    </Drawer>
  );
}