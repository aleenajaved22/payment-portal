import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import { FranchiseOwnerEmailAdornment } from './FranchiseOwnerEmailAdornment';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Drawer, TextField } from './design-system';
import { MultiSelectWithChips } from './MultiSelectWithChips';
import { usePortalView } from '../context/PortalViewContext';
import {
  FRANCHISE_OPTIONS,
  getCompaniesForFranchises,
  getSitesForCompanies,
  getSitesForFranchises,
} from '../data/franchiseSiteCatalog';
import {
  getFranchiseOwnerInviteMock,
  INVITE_EMAIL_VERIFY_MS,
  isFranchiseOwnerInviteEmail,
  SIGNED_IN_OWNER_FRANCHISES,
} from '../data/inviteFranchiseOwnerMock';
import { DEFAULT_USER_PERMISSIONS, normalizeUserPermissions } from '../data/userPermissionCatalog';
import { UserPermissionsPanel } from './UserPermissionsPanel';

const DEFAULT_INVITE_ROLE_LABEL = 'Viewer';

const DRAWER_WIDTH = 'min(860px, 96vw)';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

function combineDisplayName(firstName, lastName) {
  return [firstName, lastName].map((part) => part.trim()).filter(Boolean).join(' ');
}

function FieldLabel({ children, htmlFor, required = false, sx }) {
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
        ...sx,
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

/**
 * Right-hand "Invite User" panel from CBX — invite flow for the customer portal demo.
 *
 * Admins pick franchise, company and property. A franchise owner invites within
 * their own franchises, so those are implied and only company and property show.
 */
export function InviteUserDrawer({ open, onClose, onInvite, emailInUse }) {
  const theme = useTheme();
  const { isFranchiseOwner } = usePortalView();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [franchises, setFranchises] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [sites, setSites] = useState([]);
  const [permissions, setPermissions] = useState(() => normalizeUserPermissions(DEFAULT_USER_PERMISSIONS));
  const [emailVerifyState, setEmailVerifyState] = useState('idle');
  const [franchiseOwnerLocked, setFranchiseOwnerLocked] = useState(false);
  const [error, setError] = useState(null);
  const verifyRequestRef = useRef(0);

  const companyOptions = useMemo(() => getCompaniesForFranchises(franchises), [franchises]);
  const siteOptions = useMemo(() => getSitesForCompanies(franchises, companies), [franchises, companies]);

  useEffect(() => {
    if (!open) return;
    setFirstName('');
    setLastName('');
    setEmail('');
    setFranchises(isFranchiseOwner ? SIGNED_IN_OWNER_FRANCHISES : []);
    setCompanies([]);
    setSites([]);
    setPermissions(normalizeUserPermissions(DEFAULT_USER_PERMISSIONS));
    setEmailVerifyState('idle');
    setFranchiseOwnerLocked(false);
    setError(null);
    verifyRequestRef.current += 1;
  }, [open, isFranchiseOwner]);

  useEffect(() => {
    setCompanies((previous) => previous.filter((company) => companyOptions.includes(company)));
  }, [companyOptions]);

  useEffect(() => {
    setSites((previous) => previous.filter((site) => siteOptions.includes(site)));
  }, [siteOptions]);

  useEffect(() => {
    // The owner lookup assigns whole franchises, which only an admin may do.
    if (isFranchiseOwner) return undefined;

    const trimmed = email.trim();
    const hasEmailShape = trimmed.includes('@') && trimmed.length > 3;

    if (!hasEmailShape) {
      setEmailVerifyState('idle');
      setFranchiseOwnerLocked((wasLocked) => {
        if (wasLocked) {
          setFranchises([]);
          setCompanies([]);
          setSites([]);
          setPermissions(normalizeUserPermissions(DEFAULT_USER_PERMISSIONS));
        }
        return false;
      });
      return undefined;
    }

    const requestId = verifyRequestRef.current + 1;
    verifyRequestRef.current = requestId;
    setEmailVerifyState('verifying');
    setFranchiseOwnerLocked(false);

    const resolveTimer = window.setTimeout(() => {
      if (verifyRequestRef.current !== requestId) return;

      if (!EMAIL_PATTERN.test(trimmed)) {
        setEmailVerifyState('verifying');
        return;
      }

      if (isFranchiseOwnerInviteEmail(trimmed)) {
        const mock = getFranchiseOwnerInviteMock();
        setFirstName(mock.firstName ?? '');
        setLastName(mock.lastName ?? '');
        setFranchises(mock.franchises);
        setCompanies(mock.companies);
        setSites(mock.sites);
        setPermissions(mock.permissions);
        setFranchiseOwnerLocked(true);
        setEmailVerifyState('franchise_owner');
        return;
      }

      setEmailVerifyState('idle');
      setFranchiseOwnerLocked(false);
    }, INVITE_EMAIL_VERIFY_MS);

    return () => window.clearTimeout(resolveTimer);
  }, [email, isFranchiseOwner]);

  const submit = () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return setError('Email address is required');
    if (!EMAIL_PATTERN.test(trimmedEmail)) return setError('Enter a valid email address');
    if (emailInUse?.(trimmedEmail)) return setError('Someone with this email is already on the account');

    const displayName = combineDisplayName(firstName, lastName);
    // An owner never picks a franchise, so keep only those the chosen properties sit in.
    const invitedFranchises =
      isFranchiseOwner && sites.length > 0
        ? franchises.filter((franchise) => getSitesForFranchises([franchise]).some((site) => sites.includes(site)))
        : franchises;
    onInvite(trimmedEmail, DEFAULT_INVITE_ROLE_LABEL, displayName, {
      franchises: invitedFranchises,
      companies,
      sites,
      permissions,
      franchiseOwner: franchiseOwnerLocked,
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
          boxShadow: theme.shadows?.[16] ?? '0 8px 32px rgba(0,0,0, 0.2)',
        },
      }}
    >
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          px: 3,
          py: 3,
        }}
      >
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          spacing={1.125}
          sx={{ width: '100%' }}
        >
          <Box sx={{ flex: 1, minWidth: 0, pr: 2 }}>
            <Typography
              sx={{
                fontSize: 20,
                fontWeight: 700,
                lineHeight: '28px',
                color: theme.palette.textPrimary,
              }}
            >
              Invite User
            </Typography>
          </Box>
          <IconButton
            onClick={onClose}
            aria-label="Close invite user panel"
            size="small"
            sx={{
              flexShrink: 0,
              ml: 1,
              mr: -1,
              color: theme.palette.textSecondary2,
            }}
          >
            <CloseIcon sx={{ fontSize: 24 }} />
          </IconButton>
        </Stack>

        <Divider sx={{ mt: 2, mb: 2, borderColor: theme.palette.borderSubtle1 }} />

        <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
          <Stack spacing={3}>
            <Box sx={{ width: '100%', maxWidth: '100%', alignSelf: 'stretch' }}>
              <FieldLabel htmlFor="invite-email" required>
                Email
              </FieldLabel>
              <TextField
                id="invite-email"
                fullWidth
                type="email"
                placeholder="Enter email address"
                error={Boolean(error)}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError(null);
                }}
                InputProps={{
                  endAdornment: <FranchiseOwnerEmailAdornment phase={emailVerifyState} />,
                }}
                sx={{
                  ...fieldInputSx(theme),
                  ...(emailVerifyState !== 'idle'
                    ? { '& .MuiOutlinedInput-root': { pr: 0 } }
                    : null),
                }}
              />
              {error ? (
                <Typography role="alert" sx={{ mt: 0.75, fontSize: 12, color: theme.palette.textAlert }}>
                  {error}
                </Typography>
              ) : null}
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} alignItems={{ sm: 'flex-start' }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <FieldLabel htmlFor="invite-first-name">
                  First Name
                </FieldLabel>
                <TextField
                  id="invite-first-name"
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
                <FieldLabel htmlFor="invite-last-name">Last Name</FieldLabel>
                <TextField
                  id="invite-last-name"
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
                  {isFranchiseOwner
                    ? 'Associated Company and Property'
                    : 'Associated Franchise, Company and Property'}
                </Typography>
                <Typography sx={{ mt: 0.5, fontSize: 12, lineHeight: '20px', color: theme.palette.textPlaceholder }}>
                  {isFranchiseOwner
                    ? 'Select the associated companies and properties for the email address above'
                    : 'Select the associated franchises, companies and properties for the email address above'}
                </Typography>
              </Box>

              <Stack direction="column" spacing={3}>
                {isFranchiseOwner ? null : (
                  <Box sx={{ width: '100%', minWidth: 0 }}>
                    <MultiSelectWithChips
                      id="invite-franchises"
                      label="Franchise"
                      required={!franchiseOwnerLocked}
                      placeholder="Select Franchise"
                      options={FRANCHISE_OPTIONS}
                      value={franchises}
                      onChange={setFranchises}
                      disabled={franchiseOwnerLocked}
                    />
                  </Box>
                )}
                <Box sx={{ width: '100%', minWidth: 0 }}>
                  <MultiSelectWithChips
                    id="invite-companies"
                    label="Company"
                    required={!franchiseOwnerLocked}
                    placeholder="Select Company"
                    options={companyOptions}
                    value={companies}
                    onChange={setCompanies}
                    disabled={franchiseOwnerLocked || franchises.length === 0}
                  />
                </Box>
                <Box sx={{ width: '100%', minWidth: 0 }}>
                  <MultiSelectWithChips
                    id="invite-sites"
                    label="Property"
                    required={!franchiseOwnerLocked}
                    placeholder="Select Property"
                    options={siteOptions}
                    value={sites}
                    onChange={setSites}
                    disabled={franchiseOwnerLocked || companies.length === 0}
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
                idPrefix="invite-permissions"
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
              Send Invite
            </Button>
          </Stack>
        </Box>
      </Box>
    </Drawer>
  );
}
