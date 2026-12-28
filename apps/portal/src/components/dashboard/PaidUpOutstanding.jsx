import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CreditCardOffOutlinedIcon from '@mui/icons-material/CreditCardOffOutlined';
import { Button, InvoiceStatusChip } from '../design-system';
import { formatInvoiceTotal, formatMMDDYY, parseInvoiceDate } from '../../data/mockInvoices';
import { InvoiceRow } from './InvoiceRow';
import { formatPaidWhen } from '../../data/dashboardMetrics';
import { daysUntil, getSiteBilling } from '../../data/paidUpMock';
import { methodName } from './paidUpShared';

/**
 * Outstanding, once nothing is owed — built from the same parts as the owed
 * view so flipping between the two keeps the panel's shape:
 *
 *  1. Balance   — the same figure, the same bar (now fully settled), Gusty
 *                 perched where the legend usually sits.
 *  2. Upcoming  — the next bills, in the same row grammar as unpaid invoices.
 *  3. Past      — what was just paid and what came before, with receipts.
 */

const DAY = 86400000;

/** Paid rows shown before handing off to the Payments page. */
const PAID_PREVIEW = 3;

/** First day the card no longer works (cards are good through their expiry month). */
function cardStopsWorking(method) {
  const month = Number(method?.details?.expiryMonth);
  let year = Number(method?.details?.expiryYear);
  if (!month || !year) return null;
  if (year < 100) year += 2000;
  return new Date(year, month, 1);
}

function formatExpiry(method) {
  const month = String(method.details.expiryMonth).padStart(2, '0');
  return `${month}/${String(method.details.expiryYear).slice(-2)}`;
}

/**
 * The one thing that can still go wrong at $0: an Auto Pay charge that will
 * land on a card that has expired. Shown only when it is true.
 */
function AutopayRisk({ method, autoSites, onManageAutopay }) {
  const theme = useTheme();
  const stops = cardStopsWorking(method);
  if (!stops) return null;
  const atRisk = autoSites.filter((entry) => entry.nextBill.date >= stops);
  if (!atRisk.length) return null;
  const firstDate = atRisk[0].nextBill.date;
  const atRiskTotal = atRisk.reduce((sum, entry) => sum + entry.nextBill.amount, 0);
  const detail =
    atRisk.length === 1
      ? `Your ${formatMMDDYY(firstDate)} Auto Pay charge for ${atRisk[0].site} will fail`
      : `${atRisk.length} Auto Pay charges from ${formatMMDDYY(firstDate)} (${formatInvoiceTotal(atRiskTotal)}) will fail`;
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.5}
      role="status"
      sx={{
        mt: 3,
        px: 1.5,
        py: 1.25,
        borderRadius: '10px',
        backgroundColor: theme.palette.surfaceWarningSubtle,
      }}
    >
      <CreditCardOffOutlinedIcon sx={{ fontSize: 20, color: theme.palette.surfaceWarningStrong, flexShrink: 0 }} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: '20px', color: theme.palette.textPrimary }}>
          {methodName(method)} expires {formatExpiry(method)}
        </Typography>
        <Typography sx={{ fontSize: 12, lineHeight: '18px', color: theme.palette.textSecondary2 }}>
          {detail}
        </Typography>
      </Box>
      {onManageAutopay ? (
        <Button
          variant="secondaryGrey"
          size="small"
          onClick={onManageAutopay}
          sx={{ flexShrink: 0, minWidth: 'auto', px: 1.5 }}
        >
          Update card
        </Button>
      ) : null}
    </Stack>
  );
}

/** Seeded paid invoices carry no paidAt; assume they cleared within terms. */
function approxPaidDate(invoice) {
  if (invoice.paidAt) return new Date(invoice.paidAt);
  const issued = parseInvoiceDate(invoice.invoiceDate);
  return issued ? new Date(issued.getTime() + 8 * DAY) : null;
}

/**
 * Everything the paid-up layouts draw on, derived once so the five tabs can
 * never disagree about what is coming or what was paid.
 */
export function getPaidUpData({ site, lastPayment, paidInvoices = [] }) {
  const sites = getSiteBilling(Array.isArray(site) ? site : site ? [site] : []);
  const upcoming = sites.slice().sort((a, b) => a.nextBill.date - b.nextBill.date);
  const autoSites = upcoming.filter((s) => s.autopay);
  const manualSites = upcoming.filter((s) => !s.autopay);
  const autoTotal = autoSites.reduce((sum, s) => sum + s.nextBill.amount, 0);
  const earlier = paidInvoices
    .filter((invoice) => !invoice.paidAt)
    .map((invoice) => ({ invoice, date: approxPaidDate(invoice) }))
    .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
    .slice(0, lastPayment ? 2 : 3);
  const paidWhen = lastPayment ? formatPaidWhen(lastPayment.paidAt) : null;
  const batchSites = lastPayment ? [...new Set((lastPayment.invoices ?? []).map((i) => i.site))] : [];
  return { sites, upcoming, autoSites, manualSites, autoTotal, earlier, paidWhen, batchSites };
}

/**
 * Level one, shared by every paid-up layout: the same figure and bar as the
 * owed view, with Gusty where the Overdue/Pending legend would be.
 */
export function PaidBalance({ lastPayment }) {
  const theme = useTheme();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const paidWhen = lastPayment ? formatPaidWhen(lastPayment.paidAt) : null;
  return (
    <>
    {/* 1 · Balance */}
    <Box sx={{ position: 'relative', pr: { sm: '110px' } }}>
      <Box>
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
          {formatInvoiceTotal(0)}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.5 }}>
          <CheckCircleRoundedIcon sx={{ fontSize: 16, color: theme.palette.textBrand }} />
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: theme.palette.textBrandOnSubtle }}>
            All paid up
          </Typography>
          {lastPayment ? (
            <Typography sx={{ fontSize: 13, color: theme.palette.textSecondary2 }}>
              · Last payment {formatInvoiceTotal(lastPayment.amount)} {paidWhen}
            </Typography>
          ) : null}
        </Stack>
      </Box>
      {/* Gusty stands on the right end of the bar, in the slot the
          Overdue/Pending legend holds when money is owed. */}
      <Box
        component="video"
        src="/gusty.mp4"
        autoPlay
        muted
        loop={!reducedMotion}
        playsInline
        aria-hidden="true"
        sx={{
          position: 'absolute',
          right: -8,
          bottom: -14,
          width: 96,
          height: 96,
          objectFit: 'contain',
          pointerEvents: 'none',
          display: { xs: 'none', sm: 'block' },
        }}
      />
    </Box>

    {/* Same track as the owed view, filled with the settled colour: the
        line is finished, not missing. */}
    <Box
      sx={{
        height: 10,
        mt: 1.5,
        borderRadius: '999px',
        backgroundColor: theme.palette.surfaceBrand,
      }}
    />

    </>
  );
}

/**
 * Heading over each table, styled like the card headings ("Filters Replaced"):
 * a bold title, a sentence-case sub-line, an optional action on the right.
 */
function TableLabel({ title, sub, aside, first }) {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      spacing={2}
      sx={{
        mt: first ? 3 : 0,
        pt: first ? 0 : 3,
        pb: 0.75,
        /* The break between the two tables: a full rule, then air. */
        borderTop: first ? 'none' : `1px solid ${theme.palette.borderSubtle1}`,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 700, lineHeight: '24px', color: theme.palette.textPrimary }}>
          {title}
        </Typography>
        {sub ? (
          <Typography sx={{ mt: '1px', fontSize: 13, lineHeight: '20px', color: theme.palette.textSecondary2 }}>
            {sub}
          </Typography>
        ) : null}
      </Box>
      {aside ? <Box sx={{ flexShrink: 0 }}>{aside}</Box> : null}
    </Stack>
  );
}

export function PaidUpOutstanding({
  site,
  lastPayment,
  paidInvoices = [],
  method,
  onManageAutopay,
  onDownloadReceipt,
  onViewAll,
  onOpenInvoice,
  /* Layout B shows what's coming in its own right-column panel. */
  hideUpcoming = false,
}) {
  const theme = useTheme();
  const { upcoming, autoSites, autoTotal, earlier, paidWhen } = getPaidUpData({ site, lastPayment, paidInvoices });

  /* Paid: the invoices just settled, in the order the owed table listed them,
     so the customer sees the same rows they were looking at — now cleared. */
  const paidRows = lastPayment
    ? (lastPayment.invoices ?? [])
        .slice()
        .sort((a, b) => (parseInvoiceDate(a.dueDate)?.getTime() ?? 0) - (parseInvoiceDate(b.dueDate)?.getTime() ?? 0))
        .map((invoice) => ({ invoice, date: new Date(lastPayment.paidAt) }))
    : earlier;

  return (
    <>
      <PaidBalance lastPayment={lastPayment} />

      <AutopayRisk method={method} autoSites={autoSites} onManageAutopay={onManageAutopay} />

      {/* Table 1 · what is coming */}
      {upcoming.length && !hideUpcoming ? (
        <>
          <TableLabel
            first
            title="Coming up"
            sub={
              autoTotal > 0
                ? `Next ${upcoming.length} ${upcoming.length === 1 ? 'bill' : 'bills'} · ${formatInvoiceTotal(autoTotal)} charges automatically`
                : `Next ${upcoming.length} ${upcoming.length === 1 ? 'bill' : 'bills'}`
            }
          />
          <Stack sx={{ mb: 3 }}>
            {upcoming.map((entry, index) => (
              <InvoiceRow
                key={entry.site}
                invoice={{
                  id: entry.site,
                  site: entry.site,
                  amount: `${entry.nextBill.estimate ? '~' : ''}${formatInvoiceTotal(entry.nextBill.amount)}`,
                }}
                isLast={index === upcoming.length - 1}
                dot={{ backgroundColor: 'transparent', border: `2px solid ${theme.palette.borderStrong1}` }}
                sub={`${entry.planLabel} · due ${formatMMDDYY(entry.nextBill.date)}${entry.nextBill.estimate ? ' · estimate' : ''}`}
                timing={`in ${daysUntil(entry.nextBill.date)}d`}
                timingColor={theme.palette.textSecondary2}
                action={
                  entry.autopay ? (
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ px: 1.5, color: theme.palette.textSecondary3 }}>
                      <AutorenewRoundedIcon sx={{ fontSize: 14 }} />
                      <Typography sx={{ fontSize: 12, color: 'inherit' }}>Auto Pay</Typography>
                    </Stack>
                  ) : onManageAutopay ? (
                    <Button
                      variant="tertiaryGrey"
                      size="small"
                      onClick={onManageAutopay}
                      sx={{ flexShrink: 0, minWidth: 'auto', px: 1.5, color: theme.palette.textBrand }}
                    >
                      Set up Auto Pay
                    </Button>
                  ) : (
                    <Typography sx={{ px: 1.5, fontSize: 12, color: theme.palette.textSecondary3 }}>Manual</Typography>
                  )
                }
              />
            ))}
          </Stack>
        </>
      ) : null}
      {/* Table 2 · what was paid */}
      {paidRows.length ? (
        <>
          <TableLabel
            first={!upcoming.length || hideUpcoming}
            /* A fixed label, like "Coming up": the date lives in the sub-line so
               the heading doesn't change from day to day. */
            title="Recently paid"
            sub={
              lastPayment
                ? `${paidRows.length} ${paidRows.length === 1 ? 'invoice' : 'invoices'} · ${methodName(method)} · paid ${paidWhen}`
                : `${paidRows.length} ${paidRows.length === 1 ? 'invoice' : 'invoices'}`
            }
            aside={
              <Button
                variant="tertiaryGrey"
                size="small"
                onClick={onDownloadReceipt}
                startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 16 }} />}
                sx={{ color: theme.palette.textBrandOnSubtle }}
              >
                Download all
              </Button>
            }
          />
          <Stack>
            {paidRows.slice(0, PAID_PREVIEW).map(({ invoice, date }, index, shown) => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                onOpen={onOpenInvoice ? () => onOpenInvoice({ ...invoice, status: 'Paid' }) : undefined}
                isLast={index === shown.length - 1}
                dot={{ backgroundColor: theme.palette.surfaceBrand }}
                sub={`${invoice.invoiceNumber} · paid ${date ? formatMMDDYY(date) : ''}`}
                timing={null}
                action={<InvoiceStatusChip status="Paid" />}
              />
            ))}
          </Stack>
          {/* The full ledger already lives on Payments, with search and paging. */}
          {paidRows.length > PAID_PREVIEW && onViewAll ? (
            <Box sx={{ pt: 1.25, borderTop: `1px solid ${theme.palette.borderSubtle1}` }}>
              <Button
                variant="tertiaryGrey"
                size="small"
                onClick={onViewAll}
                endIcon={<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />}
                sx={{ ml: -1, color: theme.palette.textBrandOnSubtle }}
              >
                View all {paidRows.length} in Payments
              </Button>
            </Box>
          ) : null}
        </>
      ) : null}

    </>
  );
}
