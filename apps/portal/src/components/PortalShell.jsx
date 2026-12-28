import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePortalView } from '../context/PortalViewContext';
import { SignalLogo } from './SignalLogo';
import { UserAccountMenu } from './UserAccountMenu';
import { dashboardPath } from './dashboard/LayoutSwitch';
import { Tab, Tabs } from './design-system';

const NAV_ITEMS = [
  { label: 'Dashboard', value: 'dashboard', path: '/dashboard', managersOnly: false },
  { label: 'Reports', value: 'reports', path: '/reports', managersOnly: false },
  { label: 'Payments', value: 'invoice-payment', path: '/invoice-payment', managersOnly: false },
  { label: 'Customer Management', value: 'user-management', path: '/users', managersOnly: true },
];

const VIEW_ROLES = [
  { id: 'admin', label: 'Admin' },
  { id: 'franchise_owner', label: 'Franchise Owner' },
  { id: 'customer', label: 'Customer' },
];

/** `activeNav` matches a top tab value, or `false` when the page is not in the main nav. */
export function PortalShell({ activeNav = 'reports', banner, headerExtra, mainSx, children }) {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { role, isAdmin, canManageUsers, setRole } = usePortalView();
  const navItems = NAV_ITEMS.filter((item) => canManageUsers || !item.managersOnly);
  const tabValue = navItems.some((item) => item.value === activeNav) ? activeNav : false;

  useEffect(() => {
    if (!canManageUsers && location.pathname.startsWith('/users')) {
      navigate('/dashboard', { replace: true });
    }
    if (isAdmin && location.pathname.startsWith('/settings/payment-methods')) {
      navigate('/settings', { replace: true });
    }
  }, [isAdmin, canManageUsers, location.pathname, navigate]);

  return (
    <Box sx={{ minHeight: '100vh', m: 0, backgroundColor: theme.palette.surfaceWhite }}>
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: theme.zIndex.appBar,
          backgroundColor: theme.palette.surfaceWhite,
          px: '32px',
          py: '20px',
          borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
        }}
      >
        {/* Centred nav between logo and account from md up. Below that the three
            tabs plus both ends are wider than a phone, so the row wraps and the
            nav takes a line of its own rather than pushing the account menu off
            the right edge. */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap={{ xs: 'wrap', md: 'nowrap' }}
          sx={{ width: '100%', position: 'relative' }}
        >
          <Box sx={{ zIndex: 1 }}>
            <SignalLogo width={86} height={24} />
          </Box>

          <Box
            sx={{
              position: { xs: 'static', md: 'absolute' },
              left: { md: '50%' },
              transform: { md: 'translateX(-50%)' },
              flexBasis: { xs: '100%', md: 'auto' },
              minWidth: 0,
              // Last in the wrapped order so the logo and the account menu keep
              // each other company on the first line, and the nav takes the
              // second — rather than the account being pushed onto a third.
              order: { xs: 3, md: 0 },
              mt: { xs: 1.25, md: 0 },
            }}
          >
            <Tabs
              value={tabValue}
              // Scrollable so a fourth destination, or a longer label in
              // translation, slides rather than spilling off the phone.
              variant="scrollable"
              scrollButtons={false}
              onChange={(_, value) => {
                const item = navItems.find((nav) => nav.value === value);
                if (item) navigate(item.value === 'dashboard' ? dashboardPath() : item.path);
              }}
              sx={{
                minHeight: 34,
                '& .MuiTabs-flexContainer': { gap: 0.5 },
                '& .MuiTabs-scroller': { overflowX: { xs: 'auto', md: 'visible' } },
                '& .MuiTabs-indicator': { display: 'none' },
                '& .MuiTab-root': {
                  minHeight: 34,
                  px: 1.75,
                  py: 0.5,
                  minWidth: 'auto',
                  textTransform: 'none',
                  fontSize: 14,
                  fontWeight: 500,
                  color: theme.palette.textSecondary2,
                  borderRadius: '8px',
                },
                '& .Mui-selected': {
                  color: `${theme.palette.textBrand} !important`,
                  backgroundColor: theme.palette.surfaceBrandSubtle,
                },
              }}
            >
              {navItems.map((item) => (
                <Tab key={item.value} label={item.label} value={item.value} disableRipple />
              ))}
            </Tabs>
          </Box>

          <Stack direction="row" alignItems="center" spacing={2} sx={{ zIndex: 1 }}>
            {headerExtra}
            <UserAccountMenu />
          </Stack>
        </Stack>
      </Box>

      {banner}

      <Box
        component="main"
        sx={{
          width: '100%',
          px: '32px',
          pt: banner ? 0 : 3,
          pb: 2,
          m: 0,
          backgroundColor: theme.palette.surfaceWhite,
          ...mainSx,
        }}
      >
        {children}
      </Box>

      <Box
        role="group"
        aria-label="View as"
        sx={{
          position: 'fixed',
          right: 20,
          bottom: 20,
          zIndex: theme.zIndex.speedDial,
          display: 'flex',
          p: '3px',
          borderRadius: '10px',
          border: `1px solid ${theme.palette.borderSubtle1}`,
          backgroundColor: theme.palette.surfaceWhite,
          boxShadow: '0px 4px 12px -2px rgba(16, 24, 40, 0.12), 0px 1px 2px 0px rgba(16, 24, 40, 0.06)',
        }}
      >
        {VIEW_ROLES.map((option) => {
          const selected = role === option.id;
          return (
            <Box
              key={option.id}
              component="button"
              type="button"
              aria-pressed={selected}
              onClick={() => setRole(option.id)}
              sx={{
                height: 32,
                px: 1.5,
                border: 0,
                borderRadius: '8px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: 13,
                fontWeight: 500,
                color: selected ? theme.palette.textBrand : theme.palette.textSecondary2,
                backgroundColor: selected ? theme.palette.surfaceBrandSubtle : 'transparent',
                '&:hover': {
                  color: selected ? theme.palette.textBrand : theme.palette.textPrimary,
                },
                '&:focus-visible': {
                  outline: `2px solid ${theme.palette.textBrandOnSubtle}`,
                  outlineOffset: 1,
                },
              }}
            >
              {option.label}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
