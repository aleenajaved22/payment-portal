import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';

/**
 * Review aid: flips the whole dashboard between Layout A (/dashboard, the
 * current design) and Layout B (/dashboard-b, the redesign in progress).
 * The last one picked is remembered so the Dashboard nav tab returns to it.
 */
const STORAGE_KEY = 'filtergo.dashboardLayout';

export const DASHBOARD_LAYOUTS = [
  { id: 'A', path: '/dashboard', hint: 'Current dashboard' },
  { id: 'B', path: '/dashboard-b', hint: 'Redesign in progress' },
];

/** Where the Dashboard nav tab should go: the layout last picked, else A. */
export function dashboardPath() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return DASHBOARD_LAYOUTS.find((layout) => layout.id === saved)?.path ?? '/dashboard';
  } catch {
    return '/dashboard';
  }
}

export function LayoutSwitch({ value }) {
  const theme = useTheme();
  const navigate = useNavigate();
  return (
    <Stack
      direction="row"
      role="tablist"
      aria-label="Dashboard layout"
      sx={{
        p: '3px',
        gap: '2px',
        borderRadius: '10px',
        backgroundColor: theme.palette.surfaceGreySubtle,
        border: `1px solid ${theme.palette.borderSubtle1}`,
      }}
    >
      {DASHBOARD_LAYOUTS.map((layout) => {
        const selected = layout.id === value;
        return (
          <Box
            key={layout.id}
            component="button"
            type="button"
            role="tab"
            aria-selected={selected}
            title={`Layout ${layout.id}: ${layout.hint}`}
            onClick={() => {
              try {
                window.localStorage.setItem(STORAGE_KEY, layout.id);
              } catch {
                /* Remembering is a convenience; switching still works. */
              }
              if (!selected) navigate(layout.path);
            }}
            sx={{
              width: 32,
              height: 28,
              p: 0,
              border: 'none',
              borderRadius: '7px',
              cursor: 'pointer',
              font: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              color: selected ? theme.palette.textBrandOnSubtle : theme.palette.textSecondary2,
              backgroundColor: selected ? theme.palette.surfaceWhite : 'transparent',
              boxShadow: selected ? '0 1px 2px rgba(16,24,40,.08), 0 1px 3px rgba(16,24,40,.06)' : 'none',
              transition: 'background-color .15s ease, color .15s ease',
              '&:hover': { color: theme.palette.textPrimary },
              '&:focus-visible': { outline: `2px solid ${theme.palette.textBrandOnSubtle}`, outlineOffset: 1 },
            }}
          >
            {layout.id}
          </Box>
        );
      })}
    </Stack>
  );
}
