import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';
import { primitive } from '@signal/design-tokens/colors';
import AddIcon from '@mui/icons-material/Add';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { FilterSelect } from '../components/FilterSelect';
import { FilterMultiSelect } from '../components/FilterMultiSelect';
import { PortalShell } from '../components/PortalShell';
import { toolbarSearchFieldSx, toolbarSearchIconSx } from '../components/toolbarSearchFieldSx';
import { InactivateUserDialog } from '../components/InactivateUserDialog';
import { EditUserDrawer } from '../components/EditUserDrawer';
import { InviteUserDrawer } from '../components/InviteUserDrawer';
import { UserDetailDrawer } from '../components/UserDetailDrawer';
import { Button, EmptyState, Search } from '../components/design-system';
import { UserInvitationStatusChip } from '../components/design-system/UserInvitationStatusChip';
import { useAuth } from '../auth/AuthContext';
import { useTeam } from '../context/TeamContext';
import {
  formatUserAddedAt,
  formatUserLastLogin,
  getUserAddedTime,
  getUserInvitationStatus,
  getUserLastLoginTime,
  getUserTypeLabel,
  USER_INVITATION_STATUS_COLORS,
  userInvitationStatusFilterOptions,
} from '../data/mockUsers';
import { getUserSiteFilterOptions, userFranchiseFilterOptions } from '../data/franchiseSiteCatalog';
import { getUserAssociations } from '../data/userAssociationsMock';

const ROWS_PER_PAGE = 15;
/** Stable invite column sort: Accepted → Pending → Expired. */
const INVITATION_STATUS_SORT_RANK = { accepted: 0, pending: 1, cancelled: 2, expired: 3 };
const SEARCH_PLACEHOLDER = 'Search';
const CELL_PADDING_X = '24px';
/** Matches InvoicesTable: bodyCellPy 2 + 14px/1.43 line (~52px total). */
const BODY_ROW_HEIGHT = 52;
const AVATAR_SIZE = 28;
/** Ghost edit control at the row’s trailing edge (matches payment-method row actions). */
const ROW_EDIT_ACTION_WIDTH = 30;
/** Fixed slot so invite row actions never collide with the edit control. */
const INVITE_ACTION_SLOT_WIDTH = 126;
const ROW_ACTION_GAP_PX = 8;
/** Expired rows: right gutter + resend slot + gap + edit (box includes cell pr). */
const ROW_EDIT_CELL_WIDTH =
  24 + INVITE_ACTION_SLOT_WIDTH + ROW_ACTION_GAP_PX + ROW_EDIT_ACTION_WIDTH + 24;
const NAME_COLUMN_WIDTH = 220;
const TYPE_COLUMN_WIDTH = 148;
const EMAIL_COLUMN_WIDTH = 280;
const USER_STATUS_COLUMN_WIDTH = 148;
const INVITATION_STATUS_COLUMN_WIDTH = 140;
/** Theme switch is 36×20; uniform scale keeps thumb centered on the track. */
const USER_STATUS_SWITCH_SCALE = 34 / 36;
const ADDED_AT_COLUMN_WIDTH = 165;
/** Fits `MM/DD/YY • HH:MM:SS` without bleeding into the sticky edit column. */
const LAST_LOGIN_COLUMN_WIDTH = 232;
const STICKY_LEFT_SHADOW = '4px 0 10px -2px rgba(16, 24, 40, 0.1)';
const STICKY_RIGHT_SHADOW = '-4px 0 10px -2px rgba(16, 24, 40, 0.1)';
function stickyLeftEdgeSx(theme) {
  return {
    borderRight: `1px solid ${theme.palette.borderSubtle1}`,
    boxShadow: STICKY_LEFT_SHADOW,
  };
}

function stickyLeadingCellSx(theme, width, { header = false } = {}) {
  return {
    position: 'sticky',
    left: 0,
    zIndex: header ? 13 : 12,
    width,
    minWidth: width,
    maxWidth: width,
    boxSizing: 'border-box',
    overflow: 'hidden',
    backgroundColor: theme.palette.surfaceWhite,
    ...stickyLeftEdgeSx(theme),
  };
}

function stickyEditCellSx(theme, { header = false } = {}) {
  return {
    position: 'sticky',
    right: 0,
    zIndex: header ? 12 : 11,
    width: ROW_EDIT_CELL_WIDTH,
    minWidth: ROW_EDIT_CELL_WIDTH,
    maxWidth: ROW_EDIT_CELL_WIDTH,
    boxSizing: 'border-box',
    overflow: 'hidden',
    backgroundColor: theme.palette.surfaceWhite,
    boxShadow: STICKY_RIGHT_SHADOW,
  };
}

function scrollBodyCellSx() {
  return {
    overflow: 'hidden',
    zIndex: 0,
  };
}

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function sortUsers(rows, sortField, sortDirection) {
  const dir = sortDirection === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    let aVal;
    let bVal;
    switch (sortField) {
      case 'email':
        aVal = a.email.toLowerCase();
        bVal = b.email.toLowerCase();
        break;
      case 'addedAt':
        aVal = getUserAddedTime(a);
        bVal = getUserAddedTime(b);
        break;
      case 'lastLogin':
        aVal = getUserLastLoginTime(a);
        bVal = getUserLastLoginTime(b);
        break;
      case 'invitationStatus':
        aVal = INVITATION_STATUS_SORT_RANK[getUserInvitationStatus(a)] ?? 99;
        bVal = INVITATION_STATUS_SORT_RANK[getUserInvitationStatus(b)] ?? 99;
        break;
      case 'type':
        aVal = getUserTypeLabel(a).toLowerCase();
        bVal = getUserTypeLabel(b).toLowerCase();
        break;
      default:
        aVal = a.name.toLowerCase();
        bVal = b.name.toLowerCase();
    }
    if (aVal < bVal) return -1 * dir;
    if (aVal > bVal) return 1 * dir;
    return 0;
  });
}

function UserManagementRow({
  user,
  onOpenUser,
  onEditUser,
  onResendInvite,
  onCancelInvite,
  onToggleAccess,
  lockReason,
}) {
  const theme = useTheme();
  const { session } = useAuth();
  const isCurrentUser =
    Boolean(session?.email) && user.email.toLowerCase() === session.email.toLowerCase();
  const isActive = user.status === 'active';
  const inviteStatus = getUserInvitationStatus(user);
  const isPendingInvite = inviteStatus === 'pending';
  const isExpiredInvite = inviteStatus === 'expired';
  const isCancelledInvite = inviteStatus === 'cancelled';
  const showResendInvite = isExpiredInvite || isCancelledInvite;
  const showCancelInvite = isPendingInvite;
  const showInviteAction = showResendInvite || showCancelInvite;
  const showEdit = !user.franchiseOwner;
  const showRowActions = showInviteAction || showEdit;
  const showInvitePendingAvatar = inviteStatus === 'pending' || inviteStatus === 'expired';

  const primaryCellTextSx = {
    color: theme.palette.textPrimary,
    fontWeight: 500,
    fontSize: 14,
    lineHeight: 1.43,
    m: 0,
  };

  const secondaryCellTextSx = {
    color: theme.palette.textSecondary2,
    fontWeight: 400,
    fontSize: 14,
    lineHeight: 1.43,
    m: 0,
  };

  const rowHoverBackground = alpha(theme.palette.textPrimary, 0.035);

  return (
    <TableRow
      onClick={() => onOpenUser(user)}
      sx={{
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
        '&:hover td': { backgroundColor: rowHoverBackground },
        '&:hover td.user-sticky-leading': { zIndex: 14 },
        '&:hover td.user-row-edit-cell': { zIndex: 14 },
        '&:hover .user-row-edit': { opacity: '1 !important' },
        '&:hover .user-row-resend-invite': { opacity: '1 !important' },
        '&:hover .user-row-cancel-invite': { opacity: '1 !important' },
        '& td': {
          borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
          boxSizing: 'border-box',
          height: BODY_ROW_HEIGHT,
          py: 0,
          px: CELL_PADDING_X,
          verticalAlign: 'middle',
        },
        '& td.user-row-edit-cell': {
          px: 0,
          pr: CELL_PADDING_X,
        },
        '&:last-child td': { borderBottom: 0 },
      }}
    >
      <TableCell className="user-sticky-leading" sx={stickyLeadingCellSx(theme, EMAIL_COLUMN_WIDTH)}>
        <Typography variant="body2" sx={{ ...primaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }} noWrap>
          {user.email}
          {isCurrentUser ? (
            <Box component="span" sx={{ color: primitive.grey[500], fontWeight: 400 }}>
              {' '}
              (You)
            </Box>
          ) : null}
        </Typography>
      </TableCell>
      <TableCell
        sx={{
          width: NAME_COLUMN_WIDTH,
          minWidth: NAME_COLUMN_WIDTH,
          maxWidth: NAME_COLUMN_WIDTH,
          position: 'relative',
          zIndex: 0,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ minWidth: 0 }}>
          <Avatar
            sx={{
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
              flexShrink: 0,
              fontSize: 12,
              fontWeight: 600,
              color: theme.palette.textSecondary2,
              backgroundColor: theme.palette.surfaceGreySubtle,
              opacity: showInvitePendingAvatar ? 0.6 : 1,
            }}
          >
            {initialsOf(user.name)}
          </Avatar>
          <Typography variant="body2" sx={{ ...secondaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }} noWrap>
            {user.name}
          </Typography>
        </Stack>
      </TableCell>
      <TableCell
        className="user-scroll-cell"
        sx={{ ...scrollBodyCellSx(), width: TYPE_COLUMN_WIDTH, minWidth: TYPE_COLUMN_WIDTH }}
      >
        <Typography variant="body2" sx={{ ...secondaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }} noWrap>
          {getUserTypeLabel(user)}
        </Typography>
      </TableCell>
      <TableCell
        className="user-scroll-cell"
        sx={{
          ...scrollBodyCellSx(),
          width: INVITATION_STATUS_COLUMN_WIDTH,
          minWidth: INVITATION_STATUS_COLUMN_WIDTH,
        }}
      >
        <UserInvitationStatusChip user={user} />
      </TableCell>
      <TableCell
        className="user-scroll-cell"
        sx={{ ...scrollBodyCellSx(), width: USER_STATUS_COLUMN_WIDTH, minWidth: USER_STATUS_COLUMN_WIDTH }}
        onClick={(event) => event.stopPropagation()}
      >
        <Tooltip title={lockReason ?? ''} placement="top" disableHoverListener={!lockReason}>
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              verticalAlign: 'middle',
              lineHeight: 0,
            }}
          >
            <Switch
              size="small"
              checked={isActive}
              disabled={Boolean(lockReason)}
              onClick={(event) => event.stopPropagation()}
              onChange={(event) => onToggleAccess(user, event.target.checked)}
              inputProps={{ 'aria-label': `Access for ${user.name}` }}
              sx={{
                transform: `scale(${USER_STATUS_SWITCH_SCALE})`,
                transformOrigin: 'left center',
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: `${theme.palette.primary.main} !important`,
                  opacity: 1,
                },
                '& .MuiSwitch-switchBase.Mui-disabled': {
                  opacity: 1,
                },
                '& .MuiSwitch-switchBase.Mui-disabled + .MuiSwitch-track': {
                  backgroundColor: `${theme.palette.borderSubtle1} !important`,
                  opacity: 1,
                },
                '& .MuiSwitch-switchBase.Mui-checked.Mui-disabled + .MuiSwitch-track': {
                  backgroundColor: `${theme.palette.primary.main} !important`,
                  opacity: 1,
                },
                '& .MuiSwitch-switchBase.Mui-disabled .MuiSwitch-thumb': {
                  backgroundColor: theme.palette.surfaceWhite,
                  boxShadow: 'none',
                },
              }}
            />
          </Box>
        </Tooltip>
      </TableCell>
      <TableCell sx={{ width: ADDED_AT_COLUMN_WIDTH, minWidth: ADDED_AT_COLUMN_WIDTH }}>
        <Typography variant="body2" sx={secondaryCellTextSx}>
          {formatUserAddedAt(user)}
        </Typography>
      </TableCell>
      <TableCell
        sx={{
          width: LAST_LOGIN_COLUMN_WIDTH,
          minWidth: LAST_LOGIN_COLUMN_WIDTH,
          maxWidth: LAST_LOGIN_COLUMN_WIDTH,
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        <Typography
          variant="body2"
          noWrap
          sx={{ ...secondaryCellTextSx, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis' }}
        >
          {formatUserLastLogin(user.lastActiveAt)}
        </Typography>
      </TableCell>
      <TableCell
        align="right"
        className="user-row-edit-cell"
        sx={{
          ...stickyEditCellSx(theme),
          pl: 0,
          pr: CELL_PADDING_X,
          py: 0,
        }}
        onClick={(event) => event.stopPropagation()}
      >
        {showRowActions ? (
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="flex-end"
            sx={{
              width: '100%',
              flexWrap: 'nowrap',
              gap: `${ROW_ACTION_GAP_PX}px`,
              minWidth:
                showInviteAction && showEdit
                  ? INVITE_ACTION_SLOT_WIDTH + ROW_ACTION_GAP_PX + ROW_EDIT_ACTION_WIDTH
                  : showInviteAction
                    ? INVITE_ACTION_SLOT_WIDTH
                    : ROW_EDIT_ACTION_WIDTH,
            }}
          >
            {showInviteAction ? (
              <Box
                sx={{
                  width: INVITE_ACTION_SLOT_WIDTH,
                  flexShrink: 0,
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  overflow: 'hidden',
                }}
              >
                {showCancelInvite ? (
                  <Box
                    component="button"
                    type="button"
                    className="user-row-cancel-invite"
                    aria-label={`Cancel invite for ${user.name}`}
                    onClick={() => onCancelInvite?.(user)}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      maxWidth: '100%',
                      opacity: 0,
                      border: 0,
                      background: 'none',
                      cursor: 'pointer',
                      p: 0,
                      m: 0,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: 13,
                      fontWeight: 500,
                      lineHeight: '20px',
                      color: theme.palette.textSecondary2,
                      whiteSpace: 'nowrap',
                      transition: 'opacity 0.15s ease, color 0.15s ease',
                      '&:hover': { color: theme.palette.textPrimary },
                      '&:focus-visible': {
                        opacity: '1 !important',
                        outline: `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: 2,
                        borderRadius: '4px',
                      },
                      '@media (hover: none)': { opacity: '1 !important' },
                    }}
                  >
                    <CloseOutlinedIcon sx={{ fontSize: 16, flexShrink: 0 }} aria-hidden />
                    Cancel Invite
                  </Box>
                ) : null}
                {showResendInvite ? (
                  <Box
                    component="button"
                    type="button"
                    className="user-row-resend-invite"
                    aria-label={`Resend invite to ${user.name}`}
                    onClick={() => onResendInvite?.(user)}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      maxWidth: '100%',
                      opacity: 0,
                      border: 0,
                      background: 'none',
                      cursor: 'pointer',
                      p: 0,
                      m: 0,
                      fontFamily: theme.typography.fontFamily,
                      fontSize: 13,
                      fontWeight: 500,
                      lineHeight: '20px',
                      color: theme.palette.textBrand,
                      whiteSpace: 'nowrap',
                      transition: 'opacity 0.15s ease, color 0.15s ease',
                      '&:hover': { color: theme.palette.textBrandHover ?? theme.palette.primary.dark },
                      '&:focus-visible': {
                        opacity: '1 !important',
                        outline: `2px solid ${theme.palette.primary.main}`,
                        outlineOffset: 2,
                        borderRadius: '4px',
                      },
                      '@media (hover: none)': { opacity: '1 !important' },
                    }}
                  >
                    <RefreshOutlinedIcon sx={{ fontSize: 16, flexShrink: 0 }} aria-hidden />
                    Resend Invite
                  </Box>
                ) : null}
              </Box>
            ) : null}
            {showEdit ? (
              <Box
                sx={{
                  width: ROW_EDIT_ACTION_WIDTH,
                  height: ROW_EDIT_ACTION_WIDTH,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <IconButton
                  className="user-row-edit"
                  size="small"
                  aria-label={`Edit ${user.name}`}
                  onClick={() => onEditUser?.(user)}
                  sx={{
                    width: ROW_EDIT_ACTION_WIDTH,
                    height: ROW_EDIT_ACTION_WIDTH,
                    p: 0,
                    flexShrink: 0,
                    color: theme.palette.textSecondary3,
                    opacity: 0,
                    transition: 'opacity 0.15s ease, color 0.15s ease',
                    '&:hover': { backgroundColor: 'transparent', color: theme.palette.textPrimary },
                    '&:focus-visible': { opacity: '1 !important' },
                    '@media (hover: none)': { opacity: '1 !important' },
                  }}
                >
                  <EditOutlinedIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            ) : null}
          </Stack>
        ) : null}
      </TableCell>
    </TableRow>
  );
}

export function UserManagementPage() {
  const theme = useTheme();
  const { session } = useAuth();
  const { users, inviteUser, updateUser, setUserActive, resendInvite, cancelInvite, isLastAdmin, emailInUse } =
    useTeam();
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [userPendingRemoval, setUserPendingRemoval] = useState(null);
  const [userPendingResend, setUserPendingResend] = useState(null);
  const [userPendingCancel, setUserPendingCancel] = useState(null);
  const [query, setQuery] = useState('');
  const [franchiseFilter, setFranchiseFilter] = useState([]);
  const [siteFilter, setSiteFilter] = useState([]);
  const [invitationStatusFilter, setInvitationStatusFilter] = useState('');
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');

  const siteFilterOptions = useMemo(
    () => getUserSiteFilterOptions(franchiseFilter),
    [franchiseFilter],
  );

  useEffect(() => {
    setPage(0);
  }, [query, franchiseFilter, siteFilter, invitationStatusFilter]);

  const handleFranchiseFilterChange = (nextFranchises) => {
    setFranchiseFilter(nextFranchises);
    const allowedSites = getUserSiteFilterOptions(nextFranchises).slice(1);
    setSiteFilter((previous) => previous.filter((site) => allowedSites.includes(site)));
  };

  const filteredUsers = useMemo(() => {
    let rows = [...users];
    const sessionEmail = session?.email?.trim().toLowerCase();
    if (sessionEmail) {
      rows = rows.filter((user) => user.email.toLowerCase() !== sessionEmail);
    }
    if (query.trim()) {
      const normalized = query.trim().toLowerCase();
      rows = rows.filter(
        (user) =>
          user.name.toLowerCase().includes(normalized) || user.email.toLowerCase().includes(normalized),
      );
    }
    if (franchiseFilter.length > 0) {
      rows = rows.filter((user) => {
        const { franchises } = getUserAssociations(user);
        return franchiseFilter.some((franchise) => franchises.includes(franchise));
      });
    }
    if (siteFilter.length > 0) {
      rows = rows.filter((user) => {
        const { sites } = getUserAssociations(user);
        return siteFilter.some((site) => sites.includes(site));
      });
    }
    if (invitationStatusFilter) {
      rows = rows.filter((user) => {
        const statusKey = getUserInvitationStatus(user);
        return USER_INVITATION_STATUS_COLORS[statusKey]?.label === invitationStatusFilter;
      });
    }
    return sortUsers(rows, sortField, sortDirection);
  }, [users, query, franchiseFilter, siteFilter, invitationStatusFilter, sortField, sortDirection, session?.email]);

  const resolveRosterUser = useCallback(
    (user) => {
      if (!user) return null;
      return users.find((entry) => entry.id === user.id) ?? user;
    },
    [users],
  );

  const detailUser = useMemo(
    () => resolveRosterUser(selectedUser),
    [resolveRosterUser, selectedUser],
  );

  const editUser = useMemo(() => resolveRosterUser(userToEdit), [resolveRosterUser, userToEdit]);

  const pagedUsers = filteredUsers.slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE);
  const total = filteredUsers.length;
  const from = total === 0 ? 0 : page * ROWS_PER_PAGE + 1;
  const to = Math.min((page + 1) * ROWS_PER_PAGE, total);
  const canPrev = page > 0;
  const canNext = (page + 1) * ROWS_PER_PAGE < total;

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getLockReason = (user) => {
    const isSelf = user.email.toLowerCase() === session?.email?.toLowerCase();
    if (isSelf) return "You can't change your own access. Another Admin can do it for you.";
    if (isLastAdmin(user.id)) return 'This is the only Admin. Promote someone else first.';
    return null;
  };

  const handleToggleAccess = (user, active) => {
    if (getLockReason(user)) return;
    if (active) {
      setUserActive(user.id, true);
      return;
    }
    setUserPendingRemoval(user);
  };

  const headerCellSx = {
    fontWeight: 500,
    fontSize: 13,
    color: theme.palette.textSecondary3,
    borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
    py: 1.25,
    px: CELL_PADDING_X,
    backgroundColor: theme.palette.surfaceWhite,
    whiteSpace: 'nowrap',
  };

  const sortLabelSx = {
    color: `${theme.palette.textSecondary3} !important`,
    '& .MuiTableSortLabel-icon': {
      color: `${theme.palette.textSecondary3} !important`,
      opacity: 1,
      fontSize: 16,
    },
  };

  return (
    <PortalShell activeNav="user-management">
      <Stack spacing={2.5} sx={{ width: '100%' }}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2.5}
          alignItems={{ xs: 'stretch', md: 'center' }}
          justifyContent="space-between"
          sx={{ width: '100%' }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={{ xs: 2, md: 1.5 }}
            alignItems={{ xs: 'stretch', md: 'center' }}
            sx={{ minWidth: 0, flexWrap: { md: 'nowrap' } }}
          >
            <Search
              placeholder={SEARCH_PLACEHOLDER}
              variant="outlined"
              size="small"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={toolbarSearchFieldSx(theme, {
                placeholder: SEARCH_PLACEHOLDER,
                query,
                extraWidthPx: 80,
              })}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={toolbarSearchIconSx(theme)} />
                  </InputAdornment>
                ),
              }}
            />
            <Stack direction="row" spacing={0.5} flexWrap="wrap" alignItems="center" sx={{ flexShrink: 0 }}>
              <FilterMultiSelect
                label="Franchise"
                value={franchiseFilter}
                onChange={handleFranchiseFilterChange}
                options={userFranchiseFilterOptions}
                searchable
                searchPlaceholder="Search franchises"
              />
              <FilterMultiSelect
                label="Properties"
                value={siteFilter}
                onChange={setSiteFilter}
                options={siteFilterOptions}
                searchable
                searchPlaceholder="Search properties"
              />
              <FilterSelect
                label="Status"
                value={invitationStatusFilter}
                onChange={setInvitationStatusFilter}
                options={userInvitationStatusFilterOptions}
              />
            </Stack>
          </Stack>
          <Button
            variant="primary"
            onClick={() => setInviteOpen(true)}
            startIcon={<AddIcon sx={{ fontSize: 18 }} />}
            sx={{ height: 36, px: 2.5, flexShrink: 0, alignSelf: { xs: 'flex-start', md: 'center' } }}
          >
            Invite User
          </Button>
        </Stack>

        <Box
          sx={{
            pt: 0.5,
            maxHeight: 'calc(100vh - 280px)',
            overflowY: 'auto',
            overflowX: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {filteredUsers.length === 0 ? (
            <EmptyState title="No users found" description="Try adjusting your search or filters." />
          ) : (
            <>
              <TableContainer
                sx={{
                  overflowX: 'auto',
                  overflowY: 'visible',
                  width: '100%',
                  maxWidth: '100%',
                  backgroundColor: theme.palette.surfaceWhite,
                  WebkitOverflowScrolling: 'touch',
                  isolation: 'isolate',
                }}
              >
                <Table sx={{ tableLayout: 'auto', width: 'max-content', minWidth: '100%' }}>
                  <colgroup>
                    <col style={{ width: EMAIL_COLUMN_WIDTH }} />
                    <col style={{ width: NAME_COLUMN_WIDTH }} />
                    <col style={{ width: TYPE_COLUMN_WIDTH }} />
                    <col style={{ width: INVITATION_STATUS_COLUMN_WIDTH }} />
                    <col style={{ width: USER_STATUS_COLUMN_WIDTH }} />
                    <col style={{ width: ADDED_AT_COLUMN_WIDTH }} />
                    <col style={{ width: LAST_LOGIN_COLUMN_WIDTH }} />
                    <col style={{ width: ROW_EDIT_CELL_WIDTH }} />
                  </colgroup>
                  <TableHead>
                    <TableRow>
                      <TableCell
                        className="user-sticky-leading"
                        sx={{ ...headerCellSx, ...stickyLeadingCellSx(theme, EMAIL_COLUMN_WIDTH, { header: true }) }}
                        sortDirection={sortField === 'email' ? sortDirection : false}
                      >
                        <TableSortLabel
                          active={sortField === 'email'}
                          direction={sortField === 'email' ? sortDirection : 'asc'}
                          onClick={() => handleSort('email')}
                          sx={sortLabelSx}
                        >
                          Email
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        sx={{ ...headerCellSx, width: NAME_COLUMN_WIDTH, minWidth: NAME_COLUMN_WIDTH }}
                        sortDirection={sortField === 'name' ? sortDirection : false}
                      >
                        <TableSortLabel
                          active={sortField === 'name'}
                          direction={sortField === 'name' ? sortDirection : 'asc'}
                          onClick={() => handleSort('name')}
                          sx={sortLabelSx}
                        >
                          Name
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        sx={{ ...headerCellSx, width: TYPE_COLUMN_WIDTH, minWidth: TYPE_COLUMN_WIDTH }}
                        sortDirection={sortField === 'type' ? sortDirection : false}
                      >
                        <TableSortLabel
                          active={sortField === 'type'}
                          direction={sortField === 'type' ? sortDirection : 'asc'}
                          onClick={() => handleSort('type')}
                          sx={sortLabelSx}
                        >
                          Type
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        sx={{
                          ...headerCellSx,
                          width: INVITATION_STATUS_COLUMN_WIDTH,
                          minWidth: INVITATION_STATUS_COLUMN_WIDTH,
                        }}
                        sortDirection={sortField === 'invitationStatus' ? sortDirection : false}
                      >
                        <TableSortLabel
                          active={sortField === 'invitationStatus'}
                          direction={sortField === 'invitationStatus' ? sortDirection : 'asc'}
                          onClick={() => handleSort('invitationStatus')}
                          sx={sortLabelSx}
                        >
                          Invitation Status
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        sx={{ ...headerCellSx, width: USER_STATUS_COLUMN_WIDTH, minWidth: USER_STATUS_COLUMN_WIDTH }}
                      >
                        Activate/Deactivate
                      </TableCell>
                      <TableCell
                        sx={{ ...headerCellSx, width: ADDED_AT_COLUMN_WIDTH, minWidth: ADDED_AT_COLUMN_WIDTH }}
                        sortDirection={sortField === 'addedAt' ? sortDirection : false}
                      >
                        <TableSortLabel
                          active={sortField === 'addedAt'}
                          direction={sortField === 'addedAt' ? sortDirection : 'desc'}
                          onClick={() => handleSort('addedAt')}
                          sx={sortLabelSx}
                        >
                          Added at
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        sx={{
                          ...headerCellSx,
                          width: LAST_LOGIN_COLUMN_WIDTH,
                          minWidth: LAST_LOGIN_COLUMN_WIDTH,
                          maxWidth: LAST_LOGIN_COLUMN_WIDTH,
                          boxSizing: 'border-box',
                        }}
                        sortDirection={sortField === 'lastLogin' ? sortDirection : false}
                      >
                        <TableSortLabel
                          active={sortField === 'lastLogin'}
                          direction={sortField === 'lastLogin' ? sortDirection : 'desc'}
                          onClick={() => handleSort('lastLogin')}
                          sx={sortLabelSx}
                        >
                          Last login
                        </TableSortLabel>
                      </TableCell>
                      <TableCell
                        className="user-row-edit-cell"
                        sx={{
                          ...headerCellSx,
                          ...stickyEditCellSx(theme, { header: true }),
                          pl: 0,
                          pr: CELL_PADDING_X,
                        }}
                        aria-hidden
                      />
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pagedUsers.map((user) => (
                      <UserManagementRow
                        key={user.id}
                        user={user}
                        lockReason={getLockReason(user)}
                        onOpenUser={setSelectedUser}
                        onEditUser={(user) => {
                          if (user.email.toLowerCase() === session?.email?.toLowerCase()) return;
                          setUserToEdit(user);
                        }}
                        onResendInvite={setUserPendingResend}
                        onCancelInvite={setUserPendingCancel}
                        onToggleAccess={handleToggleAccess}
                      />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={1.25} sx={{ pt: 2 }}>
                <Typography variant="body2" sx={{ color: theme.palette.textSecondary2, fontSize: 14 }}>
                  {from}-{to} of {total}
                </Typography>
                <IconButton
                  size="small"
                  disabled={!canPrev}
                  onClick={() => setPage((p) => p - 1)}
                  sx={{
                    border: `1px solid ${theme.palette.borderSubtle2}`,
                    borderRadius: '50%',
                    width: 32,
                    height: 32,
                    color: theme.palette.textSecondary2,
                    '&.Mui-disabled': { opacity: 0.4 },
                  }}
                >
                  <ChevronLeftIcon sx={{ fontSize: 18 }} />
                </IconButton>
                <IconButton
                  size="small"
                  disabled={!canNext}
                  onClick={() => setPage((p) => p + 1)}
                  sx={{
                    border: `1px solid ${theme.palette.borderSubtle2}`,
                    borderRadius: '50%',
                    width: 32,
                    height: 32,
                    color: theme.palette.textSecondary2,
                    '&.Mui-disabled': { opacity: 0.4 },
                  }}
                >
                  <ChevronRightIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Stack>
            </>
          )}
        </Box>
      </Stack>

      <InviteUserDrawer
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onInvite={inviteUser}
        emailInUse={emailInUse}
      />

      <UserDetailDrawer
        open={Boolean(selectedUser)}
        user={detailUser}
        onClose={() => setSelectedUser(null)}
        onEdit={(user) => {
          if (user.email.toLowerCase() === session?.email?.toLowerCase()) return;
          setSelectedUser(null);
          setUserToEdit(user);
        }}
      />

      <EditUserDrawer
        open={Boolean(userToEdit)}
        user={editUser}
        onClose={() => setUserToEdit(null)}
        onUpdate={(userId, patch) => {
          updateUser(userId, patch);
        }}
      />

      <InactivateUserDialog
        open={Boolean(userPendingRemoval)}
        userName={userPendingRemoval?.name}
        onClose={() => setUserPendingRemoval(null)}
        onConfirm={() => {
          const userId = userPendingRemoval.id;
          setUserActive(userId, false);
          setSelectedUser((current) =>
            current?.id === userId ? { ...current, status: 'inactive' } : current,
          );
          setUserPendingRemoval(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(userPendingResend)}
        tone="brand"
        icon={<RefreshOutlinedIcon sx={{ fontSize: 20 }} />}
        title={
          userPendingResend
            ? `Resend invite to ${userPendingResend.name}?`
            : 'Resend invitation?'
        }
        description={
          userPendingResend
            ? `A new invitation email will be sent to ${userPendingResend.email}. Their invitation status will return to Pending.`
            : null
        }
        confirmLabel="Resend Invite"
        onClose={() => setUserPendingResend(null)}
        onConfirm={() => {
          if (!userPendingResend) return;
          const userId = userPendingResend.id;
          resendInvite(userId);
          const now = new Date().toISOString();
          setSelectedUser((current) =>
            current?.id === userId
              ? { ...current, invitationStatus: 'pending', invitedAt: now }
              : current,
          );
          setUserPendingResend(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(userPendingCancel)}
        tone="neutral"
        icon={<CloseOutlinedIcon sx={{ fontSize: 20, color: 'inherit' }} />}
        title={
          userPendingCancel ? `Cancel invite for ${userPendingCancel.name}?` : 'Cancel invitation?'
        }
        description={
          userPendingCancel
            ? `The pending invitation to ${userPendingCancel.email} will be withdrawn. Their invitation status will change to Cancelled.`
            : null
        }
        confirmLabel="Cancel Invite"
        cancelLabel="Close"
        onClose={() => setUserPendingCancel(null)}
        onConfirm={() => {
          if (!userPendingCancel) return;
          const userId = userPendingCancel.id;
          cancelInvite(userId);
          setSelectedUser((current) =>
            current?.id === userId ? { ...current, invitationStatus: 'cancelled' } : current,
          );
          setUserPendingCancel(null);
        }}
      />
    </PortalShell>
  );
}
