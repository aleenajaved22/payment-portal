import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { Button } from '../design-system';

/** Small pieces every paid-up layout uses. */

export function methodName(method) {
  const last4 = method?.details?.last4 ?? method?.details?.accountLast4;
  if (!method) return 'your saved method';
  if (method.details?.brand && last4) {
    const brand = method.details.brand;
    return `${brand.charAt(0).toUpperCase()}${brand.slice(1)} •••• ${last4}`;
  }
  if (last4) return `Bank •••• ${last4}`;
  return method.label ?? 'your saved method';
}

export function Eyebrow({ children, sx }) {
  const theme = useTheme();
  return (
    <Typography
      sx={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: theme.palette.textSecondary3,
        ...sx,
      }}
    >
      {children}
    </Typography>
  );
}

/** Section label used by levels two and three. */
export function SectionTitle({ children, aside }) {
  const theme = useTheme();
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mt: 3.5, mb: 1.25 }}>
      <Eyebrow>{children}</Eyebrow>
      {aside ? <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>{aside}</Typography> : null}
    </Stack>
  );
}

/** How a bill gets collected: quiet when it's handled, an action when it isn't. */
export function Collection({ autopay, method, onManageAutopay, compact = false }) {
  const theme = useTheme();
  if (autopay) {
    return (
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: theme.palette.textSecondary3, minWidth: 0 }}>
        <AutorenewRoundedIcon sx={{ fontSize: 14, color: theme.palette.textBrand }} />
        <Typography sx={{ fontSize: 12, color: 'inherit' }} noWrap>
          {compact ? 'Auto Pay' : `Auto Pay · ${methodName(method)}`}
        </Typography>
      </Stack>
    );
  }
  if (onManageAutopay) {
    return (
      <Button
        variant="onlyText"
        size="small"
        onClick={(event) => {
          event.stopPropagation();
          onManageAutopay();
        }}
        sx={{ p: 0, minWidth: 0, fontSize: 12, color: theme.palette.textBrand }}
      >
        Set up Auto Pay
      </Button>
    );
  }
  return (
    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ color: theme.palette.textSecondary3 }}>
      <MailOutlineRoundedIcon sx={{ fontSize: 14 }} />
      <Typography sx={{ fontSize: 12, color: 'inherit' }}>Manual</Typography>
    </Stack>
  );
}

export function ReceiptButton({ onClick, label = 'Receipt', iconOnly = false }) {
  const theme = useTheme();
  if (iconOnly) {
    return (
      <Box
        component="button"
        type="button"
        aria-label={label}
        onClick={onClick}
        sx={{
          width: 30,
          height: 30,
          p: 0,
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
          color: theme.palette.textSecondary2,
          '&:hover': { backgroundColor: theme.palette.surfaceGreySubtle },
        }}
      >
        <FileDownloadOutlinedIcon sx={{ fontSize: 18 }} />
      </Box>
    );
  }
  return (
    <Button
      variant="tertiaryGrey"
      size="small"
      onClick={onClick}
      startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
      sx={{ minWidth: 'auto', px: 1.25, color: theme.palette.textSecondary2 }}
    >
      {label}
    </Button>
  );
}
