import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';

/** Marks the account's default payment method, at checkout and in Settings. */
export function DefaultMethodBadge({ sx }) {
  const theme = useTheme();

  return (
    <Typography
      component="span"
      sx={{
        flexShrink: 0,
        px: 0.75,
        py: '1px',
        borderRadius: '999px',
        fontSize: 10,
        fontWeight: 600,
        letterSpacing: '0.02em',
        textTransform: 'uppercase',
        color: theme.palette.textBrandOnSubtle,
        backgroundColor: theme.palette.surfaceBrandSubtle,
        ...sx,
      }}
    >
      Default
    </Typography>
  );
}
