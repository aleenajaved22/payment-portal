import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { Button } from '../design-system';
import { formatInvoiceDueDate } from '../../data/mockInvoices';

/**
 * One line of the Outstanding table. Exported so the paid-up view can list
 * what was paid and what is coming in exactly the same table; `dot`, `sub`,
 * `timing`, `timingColor` and `action` override the unpaid-invoice defaults.
 */
export function InvoiceRow({ invoice, onPay, onOpen, isLast, dot, sub, timing: timingOverride, timingColor, action }) {
  const theme = useTheme();
  const days = invoice.daysToDue;
  const isOverdue = invoice.status === 'Overdue';
  const tone = isOverdue
    ? { dot: theme.palette.surfaceAlertStrong, text: theme.palette.textAlert }
    : { dot: theme.palette.surfaceWarningStrong, text: theme.palette.textSecondary2 };

  let timing = null;
  if (days !== null && days !== undefined) {
    if (days < 0) timing = `${Math.abs(days)}d`;
    else if (days === 0) timing = 'Today';
    else timing = `${days}d`;
  }
  if (timingOverride !== undefined) timing = timingOverride;

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      /* Rows that point at a real invoice open it, like the Payments table does. */
      {...(onOpen
        ? {
            role: 'button',
            tabIndex: 0,
            'aria-label': `Open ${invoice.invoiceNumber ?? invoice.site}`,
            onClick: () => onOpen(invoice),
            onKeyDown: (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onOpen(invoice);
              }
            },
          }
        : null)}
      sx={{
        py: 1.25,
        borderBottom: isLast ? 'none' : `1px solid ${theme.palette.borderSubtle1}`,
        ...(onOpen
          ? {
              cursor: 'pointer',
              mx: -1,
              px: 1,
              borderRadius: '8px',
              '&:hover': { backgroundColor: theme.palette.surfaceGreySubtle },
              '&:focus-visible': { outline: `2px solid ${theme.palette.textBrandOnSubtle}`, outlineOffset: -2 },
            }
          : null),
      }}
    >
      <Box
        sx={{ width: 9, height: 9, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box', backgroundColor: tone.dot, ...dot }}
      />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 500, color: theme.palette.textPrimary }} noWrap>
          {invoice.site}
        </Typography>
        <Typography sx={{ mt: '1px', fontSize: 12, color: theme.palette.textSecondary3 }} noWrap>
          {sub ?? `${invoice.invoiceNumber} · due ${formatInvoiceDueDate(invoice.dueDate)}`}
        </Typography>
      </Box>

      <Typography
        sx={{ fontSize: 12, fontWeight: 500, fontVariantNumeric: 'tabular-nums', color: timingColor ?? tone.text, flexShrink: 0 }}
      >
        {timing}
      </Typography>

      <Typography
        sx={{
          width: 96,
          textAlign: 'right',
          fontSize: 14,
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          color: theme.palette.textPrimary,
          flexShrink: 0,
        }}
      >
        {invoice.amount}
      </Typography>

      {action !== undefined ? (
        <Box sx={{ flexShrink: 0, display: 'flex', justifyContent: 'flex-end' }}>{action}</Box>
      ) : onPay ? (
        <Button
          variant="tertiaryGrey"
          size="small"
          onClick={() => onPay(invoice)}
          sx={{ flexShrink: 0, minWidth: 'auto', px: 1.5, color: theme.palette.textBrand }}
        >
          Pay
        </Button>
      ) : null}
    </Stack>
  );
}
