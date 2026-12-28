import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { getPaymentMethodRowDisplay, getPaymentMethodType } from '../data/paymentMethodCategories';
import { MethodMarkSlot } from './PaymentMethodListRow';
import { PAYMENT_METHOD_TYPES } from './payment-method-logos';

/**
 * One saved method in a grey card: its mark, whose it is and the number or
 * email it is known by, with the provider named on the right. Cards carry their
 * expiry above the provider.
 */
export function PaymentMethodSummaryCard({ method }) {
  const theme = useTheme();
  if (!method) return null;

  const type = getPaymentMethodType(method.typeId, PAYMENT_METHOD_TYPES);
  const display = getPaymentMethodRowDisplay(method);
  const [identifier, extra] = display.fields;
  const isCard = method.typeId === 'credit-card';
  const isBank = method.typeId === 'ach';

  const valueSx = { fontSize: 14, fontWeight: 600, lineHeight: '20px', color: theme.palette.textPrimary };
  const labelSx = { fontSize: 12, lineHeight: '18px', color: theme.palette.textSecondary2 };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 1.75,
        py: 1.5,
        borderRadius: '10px',
        backgroundColor: theme.palette.surfaceGreySubtle,
      }}
    >
      <MethodMarkSlot
        method={method}
        Logo={type?.Logo}
        listLogoSize={type?.listLogoSize}
        sx={{ backgroundColor: theme.palette.surfaceWhite }}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={valueSx}>{display.primary}</Typography>
        {identifier ? (
          <Typography sx={{ ...labelSx, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>
            {isBank ? (
              <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                {display.reference}{' '}
              </Box>
            ) : null}
            <Box component="span" sx={isBank ? { whiteSpace: 'nowrap' } : undefined}>
              {identifier.value}
            </Box>
          </Typography>
        ) : null}
      </Box>
      <Box
        sx={{
          /* On a phone the name and email need this width: a wallet's logo already
             names it, and a bank account is named beside its number instead. */
          display: isCard ? 'block' : { xs: 'none', sm: 'block' },
          flexShrink: 0,
          textAlign: 'right',
        }}
      >
        {isCard && extra ? (
          <Typography sx={{ ...valueSx, fontVariantNumeric: 'tabular-nums' }}>{extra.value}</Typography>
        ) : null}
        <Typography sx={labelSx}>{display.reference}</Typography>
      </Box>
    </Box>
  );
}
