import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { Button } from '../design-system';
import { CardHeading, GridCell } from '../dashboard/DashboardGrid';
import { InvoiceRow } from '../dashboard/InvoiceRow';
import { PaidUpOutstanding } from '../dashboard/PaidUpOutstanding';
import { formatInvoiceTotal, parseInvoiceAmount, parseInvoiceDate } from '../../data/mockInvoices';

/**
 * Layout B · Outstanding, grouped by what the customer has to do:
 *
 *   Needs attention — late or failed: act now
 *   Due this week   — next seven days
 *   Later           — collapsed until asked for
 *
 * Each group carries one Pay action instead of a Pay button on every row;
 * a single invoice is paid from its preview (click the row).
 */

const WEEK = 7;

function sumOf(invoices) {
  return invoices.reduce((sum, invoice) => sum + parseInvoiceAmount(invoice.amount), 0);
}

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

/** Timing always in words, so "10d" can never mean both late and upcoming. */
function timingFor(invoice) {
  if (invoice.status === 'Payment Failed') return 'Payment failed';
  const days = invoice.daysToDue;
  if (days === null || days === undefined) return null;
  if (days < 0) return `${plural(Math.abs(days), 'day')} late`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}

export function groupOutstanding(invoices) {
  const byDue = (a, b) =>
    (parseInvoiceDate(a.dueDate)?.getTime() ?? 0) - (parseInvoiceDate(b.dueDate)?.getTime() ?? 0);
  const attention = invoices
    .filter((i) => i.status === 'Overdue' || i.status === 'Payment Failed' || (i.daysToDue ?? 0) < 0)
    .sort(byDue);
  const rest = invoices.filter((i) => !attention.includes(i)).sort(byDue);
  const thisWeek = rest.filter((i) => (i.daysToDue ?? 0) <= WEEK);
  const later = rest.filter((i) => (i.daysToDue ?? 0) > WEEK);
  return { attention, thisWeek, later };
}

function GroupHeader({ tone, title, invoices, onPay, payLabel, first }) {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.25}
      sx={{
        mt: first ? 3 : 2.5,
        pt: first ? 0 : 2.5,
        pb: 0.5,
        borderTop: first ? 'none' : `1px solid ${theme.palette.borderSubtle1}`,
      }}
    >
      <Box sx={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: tone, flexShrink: 0 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography component="span" sx={{ fontSize: 14, fontWeight: 700, color: theme.palette.textPrimary }}>
          {title}
        </Typography>
        <Typography component="span" sx={{ fontSize: 13, color: theme.palette.textSecondary2 }}>
          {' · '}
          {plural(invoices.length, 'invoice')} · {formatInvoiceTotal(sumOf(invoices))}
        </Typography>
      </Box>
      {onPay ? (
        <Button
          variant="secondaryGrey"
          size="small"
          onClick={() => onPay(invoices)}
          sx={{ flexShrink: 0, minWidth: 'auto', px: 1.5 }}
        >
          {payLabel}
        </Button>
      ) : null}
    </Stack>
  );
}

export function OutstandingPanelB({
  invoices,
  totalBilled,
  site,
  lastPayment,
  paidInvoices,
  paymentMethod,
  onPay,
  onPayAll,
  onViewAll,
  onOpenInvoice,
  onManageAutopay,
  flex = 1.7,
}) {
  const theme = useTheme();
  const [showLater, setShowLater] = useState(false);
  const { attention, thisWeek, later } = groupOutstanding(invoices);
  const hasOutstanding = invoices.length > 0;

  const attentionTotal = sumOf(attention);
  const soonTotal = sumOf(thisWeek) + sumOf(later);
  const outstanding = attentionTotal + soonTotal;
  const track = Math.max(totalBilled ?? 0, outstanding);

  const red = theme.palette.surfaceAlertStrong;
  const amber = theme.palette.surfaceWarningStrong;
  const grey = theme.palette.borderStrong1;

  const row = (invoice, index, list) => (
    <InvoiceRow
      key={invoice.id}
      invoice={invoice}
      isLast={index === list.length - 1}
      onOpen={onOpenInvoice}
      /* The group header carries the colour; an empty dot keeps names aligned. */
      dot={{ backgroundColor: 'transparent' }}
      timing={timingFor(invoice)}
      timingColor={
        invoice.status === 'Payment Failed' || (invoice.daysToDue ?? 0) < 0
          ? theme.palette.textAlert
          : theme.palette.textSecondary2
      }
      action={
        invoice.status === 'Payment Failed' && onPay ? (
          <Button
            variant="tertiaryGrey"
            size="small"
            onClick={(event) => {
              event.stopPropagation();
              onPay([invoice]);
            }}
            sx={{ minWidth: 'auto', px: 1.25, color: theme.palette.textAlert }}
          >
            Retry
          </Button>
        ) : null
      }
    />
  );

  return (
    <GridCell flex={flex} sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardHeading
        title="Outstanding"
        action={
          <Stack direction="row" alignItems="center" spacing={1}>
            {onViewAll ? (
              <Button variant="tertiaryGrey" size="small" onClick={onViewAll} sx={{ color: theme.palette.textBrandOnSubtle }}>
                View all
              </Button>
            ) : null}
            {hasOutstanding && onPayAll ? (
              <Button variant="primary" onClick={() => onPayAll(invoices)}>
                Pay all
              </Button>
            ) : null}
          </Stack>
        }
      />

      {!hasOutstanding ? (
        /* Paid up: balance, any card risk, then what was paid. "Coming up"
           lives in the right column in this layout, so it isn't repeated. */
        <PaidUpOutstanding
          site={site}
          lastPayment={lastPayment}
          paidInvoices={paidInvoices}
          method={paymentMethod}
          onManageAutopay={onManageAutopay}
          onViewAll={onViewAll}
          onOpenInvoice={onOpenInvoice}
          hideUpcoming
        />
      ) : (
        <>
          <Typography
            sx={{
              fontSize: 30,
              fontWeight: 700,
              lineHeight: '38px',
              letterSpacing: '-0.02em',
              fontVariantNumeric: 'tabular-nums',
              color: theme.palette.textPrimary,
            }}
          >
            {formatInvoiceTotal(outstanding)}
          </Typography>

          {/* The legend states the amounts, so the bar is a picture of numbers
              already on the page, not the only place they live. */}
          <Stack direction="row" flexWrap="wrap" columnGap={2} rowGap={0.5} sx={{ mt: 0.5 }}>
            {attentionTotal > 0 ? (
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: red }} />
                <Typography sx={{ fontSize: 13, color: theme.palette.textSecondary2 }}>
                  <Box component="span" sx={{ fontWeight: 600, color: theme.palette.textAlert }}>
                    {formatInvoiceTotal(attentionTotal)}
                  </Box>{' '}
                  needs attention
                </Typography>
              </Stack>
            ) : null}
            {soonTotal > 0 ? (
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: amber }} />
                <Typography sx={{ fontSize: 13, color: theme.palette.textSecondary2 }}>
                  <Box component="span" sx={{ fontWeight: 600, color: theme.palette.textPrimary }}>
                    {formatInvoiceTotal(soonTotal)}
                  </Box>{' '}
                  coming due
                </Typography>
              </Stack>
            ) : null}
          </Stack>

          <Box
            sx={{
              height: 10,
              mt: 1.5,
              borderRadius: '999px',
              backgroundColor: theme.palette.borderSubtle1,
              overflow: 'hidden',
            }}
          >
            <Box sx={{ display: 'flex', gap: '3px', height: '100%', width: `${(outstanding / track) * 100}%` }}>
              {attentionTotal > 0 ? <Box sx={{ flex: `${attentionTotal} 1 0`, backgroundColor: red }} /> : null}
              {soonTotal > 0 ? <Box sx={{ flex: `${soonTotal} 1 0`, backgroundColor: amber }} /> : null}
            </Box>
          </Box>

          {attention.length ? (
            <>
              <GroupHeader
                first
                tone={red}
                title="Needs attention"
                invoices={attention}
                onPay={onPay}
                payLabel={attention.length === 1 ? 'Pay' : `Pay ${attention.length}`}
              />
              <Stack>{attention.map(row)}</Stack>
            </>
          ) : null}

          {thisWeek.length ? (
            <>
              <GroupHeader
                first={!attention.length}
                tone={amber}
                title="Due this week"
                invoices={thisWeek}
                onPay={onPay}
                payLabel={thisWeek.length === 1 ? 'Pay' : `Pay ${thisWeek.length}`}
              />
              <Stack>{thisWeek.map(row)}</Stack>
            </>
          ) : null}

          {later.length ? (
            <>
              <GroupHeader
                first={!attention.length && !thisWeek.length}
                tone={grey}
                title="Later"
                invoices={later}
              />
              {showLater ? (
                <Stack>{later.map(row)}</Stack>
              ) : (
                <Box>
                  <Button
                    variant="tertiaryGrey"
                    size="small"
                    onClick={() => setShowLater(true)}
                    endIcon={<ExpandMoreRoundedIcon sx={{ fontSize: 18 }} />}
                    sx={{ ml: -1, color: theme.palette.textBrandOnSubtle }}
                  >
                    Show {plural(later.length, 'invoice')}
                  </Button>
                </Box>
              )}
            </>
          ) : null}
        </>
      )}
    </GridCell>
  );
}
