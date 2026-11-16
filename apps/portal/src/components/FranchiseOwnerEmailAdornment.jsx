import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { STATUS_PAID_GREEN } from '../data/invoiceStatusColors';

const emailStatusEnterSx = {
  animation: 'inviteEmailVerifyIn 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
  '@keyframes inviteEmailVerifyIn': {
    from: { opacity: 0, transform: 'translateX(10px) scale(0.96)' },
    to: { opacity: 1, transform: 'translateX(0) scale(1)' },
  },
};

/** Invite: verifying → identified. Edit: identified only (read-only email). */
export function FranchiseOwnerEmailAdornment({ phase }) {
  if (phase !== 'verifying' && phase !== 'franchise_owner') return null;
  const theme = useTheme();
  const isSuccess = phase === 'franchise_owner';

  return (
    <InputAdornment position="end" sx={{ maxWidth: '58%', ml: 1, pr: '14px' }}>
      <Stack
        key={phase}
        direction="row"
        alignItems="center"
        spacing={0.75}
        sx={{ minWidth: 0, flexShrink: 1, ...emailStatusEnterSx }}
      >
        <Box
          sx={{
            width: 18,
            height: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {isSuccess ? (
            <CheckCircleOutlineIcon sx={{ fontSize: 18, color: STATUS_PAID_GREEN }} />
          ) : (
            <CircularProgress size={16} sx={{ color: theme.palette.primary.main }} />
          )}
        </Box>
        <Typography
          noWrap
          sx={{
            fontSize: 12,
            fontWeight: 500,
            lineHeight: '16px',
            color: isSuccess ? STATUS_PAID_GREEN : theme.palette.textSecondary2,
          }}
        >
          {isSuccess ? 'Identified as a Franchise Owner' : 'Email verification in process'}
        </Typography>
      </Stack>
    </InputAdornment>
  );
}