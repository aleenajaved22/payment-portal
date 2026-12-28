import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import wordmarkInvoice from '../../assets/receipt/wordmark-invoice.svg';
import { ReceiptFooter } from './ReceiptFooter';
import { BRAND_SOOT, BRAND_WHITE, MINT_BACKDROP } from './receiptBrand';

/** The design is an A4 page at 72dpi. */
const SHEET_WIDTH = 595;

function ChargeRow({ label, amount, included = false, striped = false }) {
  const theme = useTheme();

  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      sx={{
        gap: '12px',
        px: '12px',
        py: '10px',
        fontSize: 13,
        lineHeight: '16px',
        color: BRAND_SOOT,
        backgroundColor: striped ? MINT_BACKDROP : theme.palette.surfaceWhite,
      }}
    >
      <Box component="dt">{label}</Box>
      <Box
        component="dd"
        sx={{ m: 0, whiteSpace: 'nowrap', color: included ? theme.palette.textBrand : 'inherit' }}
      >
        {amount}
      </Box>
    </Stack>
  );
}

/** The invoice behind the payment, laid out as the one-page document it is. */
export function ReceiptInvoice({ invoice }) {
  const theme = useTheme();
  const { dateLabel, billingAddressLines, charges, totalLabel, paidInFull, note } = invoice;

  return (
    <Box
      component="article"
      sx={{
        width: '100%',
        maxWidth: SHEET_WIDTH,
        mx: 'auto',
        mb: { xs: 0, sm: '48px' },
        backgroundColor: theme.palette.surfaceWhite,
      }}
    >
      <Stack
        component="header"
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          height: 80,
          gap: '16px',
          px: { xs: '24px', sm: '40px' },
          backgroundColor: theme.palette.surfaceBrand,
        }}
      >
        <img src={wordmarkInvoice} alt="Filtergo" />
        <Typography
          component="h1"
          sx={{ fontSize: 14, fontWeight: 500, lineHeight: 'normal', color: theme.palette.textOnColor }}
        >
          Invoice: {dateLabel}
        </Typography>
      </Stack>

      {/* The note sits under the address on the sheet, but stays with the charges
          it explains once the columns stack on a phone. */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'minmax(0, 1fr) 260px' },
          gridTemplateRows: { sm: 'auto 1fr' },
          gridTemplateAreas: {
            xs: '"address" "charges" "note"',
            sm: '"address charges" "note charges"',
          },
          columnGap: '24px',
          minHeight: { sm: 415 },
          px: { xs: '24px', sm: '40px' },
          pt: { xs: '32px', sm: '40px' },
          pb: '32px',
        }}
      >
        <Box component="dl" sx={{ gridArea: 'address', m: 0, fontSize: 12, lineHeight: '15px' }}>
          <Box component="dt" sx={{ mb: '6px', color: theme.palette.textPlaceholder }}>
            Billing Address
          </Box>
          <Box component="dd" sx={{ m: 0, color: theme.palette.textPrimary }}>
            {billingAddressLines.map((line) => (
              <Box key={line} component="span" sx={{ display: 'block' }}>
                {line}
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ gridArea: 'charges', mt: { xs: '24px', sm: 0 } }}>
          <Box component="dl" sx={{ m: 0 }}>
            {charges.map((charge, index) => (
              <ChargeRow key={charge.label} {...charge} striped={index % 2 === 0} />
            ))}
            <Stack
              direction="row"
              justifyContent="space-between"
              sx={{
                p: '12px',
                fontSize: 14,
                fontWeight: 700,
                lineHeight: '17px',
                color: BRAND_SOOT,
                borderTop: `1px solid ${theme.palette.borderSubtle1}`,
                backgroundColor: BRAND_WHITE,
              }}
            >
              <Box component="dt">Total Due</Box>
              <Box component="dd" sx={{ m: 0 }}>
                {totalLabel}
              </Box>
            </Stack>
          </Box>
          {paidInFull ? (
            <Typography
              sx={{
                px: '12px',
                py: '10px',
                fontSize: 20,
                fontWeight: 700,
                lineHeight: '28px',
                textAlign: 'right',
                color: theme.palette.textBrand,
              }}
            >
              Paid in Full
            </Typography>
          ) : null}
        </Box>

        <Typography
          sx={{
            gridArea: 'note',
            mt: { xs: 0, sm: '24px' },
            fontSize: 12,
            lineHeight: '15px',
            color: theme.palette.textSecondary3,
          }}
        >
          {note}
        </Typography>
      </Box>

      <ReceiptFooter />
    </Box>
  );
}
