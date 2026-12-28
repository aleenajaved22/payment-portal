import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { FILTERGO_CONTACT } from '../../data/receiptMock';
import freshAirBlurb from '../../assets/receipt/fresh-air-blurb.svg';
import gustyRunning from '../../assets/receipt/gusty-running.svg';
import mastercard from '../../assets/receipt/mastercard.svg';
import wordmarkWhite from '../../assets/receipt/wordmark-white.svg';
import { ReceiptDivider } from './ReceiptDivider';
import { ReceiptFooter } from './ReceiptFooter';
import { COLUMN_WIDTH } from './receiptBrand';

const bodyTextSx = { fontSize: 14, fontWeight: 500, lineHeight: '19px', color: 'textPrimary' };

function ReceiptHero() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        position: 'relative',
        height: 300,
        borderRadius: '15px',
        backgroundColor: theme.palette.surfaceBrand,
      }}
    >
      <Box
        component="img"
        src={wordmarkWhite}
        alt="Filtergo"
        sx={{ position: 'absolute', top: 26, left: { xs: 24, sm: 31 } }}
      />
      <Box
        component="img"
        src={freshAirBlurb}
        alt="Fresh Air Delivered"
        sx={{
          position: 'absolute',
          top: 70,
          left: { xs: '50%', sm: 147 },
          transform: { xs: 'translateX(-50%) scale(0.85)', sm: 'none' },
          transformOrigin: 'top center',
        }}
      />
      {/* Gusty's feet hang 28px below the banner, as drawn. */}
      <Box
        component="img"
        src={gustyRunning}
        alt=""
        sx={{
          position: 'absolute',
          right: { xs: 8, sm: 31.6 },
          bottom: -28,
          transform: { xs: 'scale(0.72)', sm: 'none' },
          transformOrigin: 'bottom right',
        }}
      />
      {/* On phones it wraps to two lines beside Gusty. */}
      <Typography
        sx={{
          position: 'absolute',
          left: { xs: 24, sm: 36 },
          bottom: 36,
          width: { xs: 'calc(100% - 168px)', sm: 300 },
          fontSize: { xs: 'clamp(14px, 4.7vw, 20px)', sm: 22 },
          fontWeight: 500,
          lineHeight: 1.2,
          letterSpacing: '-0.02em',
          textTransform: 'uppercase',
          color: theme.palette.textOnColor,
        }}
      >
        Payment Confirmation
      </Typography>
    </Box>
  );
}

function ReceiptDetail({ label, labelSize = 14, children }) {
  const theme = useTheme();

  return (
    <Stack spacing="4px" sx={{ minWidth: 0 }}>
      <Typography
        component="dt"
        sx={{ fontSize: labelSize, fontWeight: 700, lineHeight: 'normal', color: theme.palette.textPrimary }}
      >
        {label}
      </Typography>
      <Typography
        component="dd"
        sx={{
          m: 0,
          display: 'flex',
          alignItems: 'center',
          minHeight: 17,
          fontSize: 14,
          lineHeight: 'normal',
          letterSpacing: '0.2875px',
          color: theme.palette.textSecondary1,
        }}
      >
        {children}
      </Typography>
    </Stack>
  );
}

function ReceiptCard({ receipt }) {
  const theme = useTheme();
  const { customerName, site, nextBillingDate, paymentMethod } = receipt;

  return (
    <Stack
      spacing="32px"
      sx={{
        p: { xs: '24px', sm: '32px' },
        borderRadius: '12px',
        backgroundColor: theme.palette.surfaceWhite,
      }}
    >
      <Box sx={{ maxWidth: 460 }}>
        <Typography sx={{ ...bodyTextSx, mb: '17px', lineHeight: 'normal' }}>
          Hi {customerName},
        </Typography>
        <Typography
          component="h1"
          sx={{
            fontSize: { xs: 28, sm: 34 },
            fontWeight: 700,
            lineHeight: 'normal',
            color: theme.palette.textSecondary1,
          }}
        >
          Your payment was{' '}
          <Box component="span" sx={{ color: theme.palette.textBrand }}>
            successful!
          </Box>
        </Typography>
      </Box>

      <Typography sx={bodyTextSx}>
        It’s been a pleasure working with you, and we’re happy to continue supporting your business. Your payment has
        been received successfully, and your service will continue without interruption.
      </Typography>

      <Box
        component="dl"
        sx={{
          m: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          columnGap: '9px',
          rowGap: '14px',
        }}
      >
        <ReceiptDetail label="Company">{site}</ReceiptDetail>
        <ReceiptDetail label="Next Billing Date">{nextBillingDate}</ReceiptDetail>
        <Box sx={{ gridColumn: '1 / -1' }}>
          <ReceiptDetail label="Payment Method" labelSize={12}>
            <Box
              component="span"
              sx={{ display: 'flex', alignItems: 'center', gap: '12px', height: 24, letterSpacing: 'normal' }}
            >
              <img src={mastercard} alt={paymentMethod.brand} />
              <span>
                <span aria-hidden>•••• •••• •••• </span>
                {paymentMethod.last4}
              </span>
            </Box>
          </ReceiptDetail>
        </Box>
      </Box>

      <ReceiptDivider color={theme.palette.borderSubtle1} />

      <Stack spacing="4px">
        <Typography sx={bodyTextSx}>Best,</Typography>
        <Typography sx={{ ...bodyTextSx, fontSize: 16, color: theme.palette.textBrand }}>Team Filtergo</Typography>
      </Stack>

      <Typography sx={bodyTextSx}>
        We’re here to help if you need it, Contact us at:{' '}
        <Link href={FILTERGO_CONTACT.emailHref} color="inherit" underline="always" sx={{ textDecorationColor: 'inherit' }}>
          {FILTERGO_CONTACT.email}
        </Link>
      </Typography>
    </Stack>
  );
}

/** "Your payment was successful": the emailed confirmation, as a page. */
export function ReceiptConfirmation({ receipt }) {
  return (
    <>
      <Box
        sx={{
          flex: 1,
          width: '100%',
          maxWidth: COLUMN_WIDTH,
          mx: 'auto',
          px: { xs: '16px', sm: '20px' },
          pb: { xs: '24px', sm: '48px' },
        }}
      >
        <Stack spacing="48px">
          <ReceiptHero />
          <ReceiptCard receipt={receipt} />
        </Stack>
      </Box>
      <ReceiptFooter />
    </>
  );
}
