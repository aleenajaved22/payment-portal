import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import useMediaQuery from '@mui/material/useMediaQuery';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { CardHeading, GridCell } from './DashboardGrid';
import { Button } from '../design-system';
import { formatInvoiceTotal } from '../../data/mockInvoices';
import { formatPaidWhen } from '../../data/dashboardMetrics';
import { PAID_UP_VARIANTS, PaidUpVariant } from './PaidUpVariants';
import { PaidUpOutstanding } from './PaidUpOutstanding';
import { InvoiceRow } from './InvoiceRow';

/* Tab 1 is the original mascot state; 2–5 are the redesigns. */
const TAB_ORDER = ['original', 'upNext', 'properties', 'timeline', 'standing'];
const LAYOUT_TABS = TAB_ORDER.map((id) => PAID_UP_VARIANTS.find((variant) => variant.id === id));

/**
 * Review aid: numbered tabs that flip the panel to each paid-up layout.
 * Clicking the active tab again returns to the live invoices.
 */
export function LayoutTabs({ value, onChange }) {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      role="tablist"
      aria-label="Paid-up layouts"
      sx={{
        p: '3px',
        gap: '2px',
        borderRadius: '10px',
        backgroundColor: theme.palette.surfaceGreySubtle,
        border: `1px solid ${theme.palette.borderSubtle1}`,
      }}
    >
      {LAYOUT_TABS.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <Box
            key={tab.id}
            component="button"
            type="button"
            role="tab"
            aria-selected={selected}
            title={`${tab.label.replace(/^\d · /, '')}: ${tab.hint}`}
            onClick={() => onChange(selected ? null : tab.id)}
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
              fontVariantNumeric: 'tabular-nums',
              color: selected ? theme.palette.textBrandOnSubtle : theme.palette.textSecondary2,
              backgroundColor: selected ? theme.palette.surfaceWhite : 'transparent',
              boxShadow: selected ? '0 1px 2px rgba(16,24,40,.08), 0 1px 3px rgba(16,24,40,.06)' : 'none',
              transition: 'background-color .15s ease, color .15s ease',
              '&:hover': { color: theme.palette.textPrimary },
              '&:focus-visible': { outline: `2px solid ${theme.palette.textBrandOnSubtle}`, outlineOffset: 1 },
            }}
          >
            {index + 1}
          </Box>
        );
      })}
    </Stack>
  );
}

/**
 * Everything owed, and the means to clear it — one surface instead of two.
 *
 * This used to be split between a per-site breakdown and a separate list of
 * invoices to pay, which restated the same balance twice within a screen's
 * height. Merged, the figure is stated once: the total, the overdue-against-
 * pending bar beneath it, then the individual invoices that make it up.
 *
 * Rows are per invoice rather than per site, because an invoice is the thing a
 * customer actually pays. The site leads each row since that is how an owner of
 * several locations thinks about the debt, and the invoice number sits beneath
 * it as the reference they will quote.
 */

const SEGMENT_GAP = '3px';

/**
 * The panel's figure, shared by both states.
 *
 * The empty state used to drop it entirely: money owed got a 30px total, money
 * cleared got a heading and then 244px of nothing. Keeping the slot filled means
 * the panel holds its shape as it flips, and $0.00 reads as a result you reached
 * rather than a number that failed to arrive.
 */
function OutstandingTotal({ children }) {
  const theme = useTheme();
  return (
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
      {children}
    </Typography>
  );
}

/**
 * The colour key, beside the title, so the bar itself needs no labels.
 * A circle, not a rounded square — the same shape InvoiceRow uses for its
 * status dot, so the same red and amber read as one vocabulary wherever
 * they show up on this panel rather than two slightly different shapes.
 */
function BarLegend({ items }) {
  const theme = useTheme();
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      {items.map((item) => (
        <Stack key={item.key} direction="row" alignItems="center" spacing={0.75}>
          <Box sx={{ width: 9, height: 9, borderRadius: '50%', flexShrink: 0, backgroundColor: item.fill }} />
          <Typography sx={{ fontSize: 12, lineHeight: '18px', color: theme.palette.textSecondary3 }}>
            {item.label}
          </Typography>
        </Stack>
      ))}
    </Stack>
  );
}


/**
 * Nothing owed reads as good news, not a blank panel — the gust clip and the
 * line beneath it carry that, and the link stays because the panel is still
 * the place to check in on payments even when none are due right now.
 */
function formatPropertyScope(site) {
  if (!site || (Array.isArray(site) && site.length === 0)) return null;
  if (Array.isArray(site)) {
    if (site.length === 1) return site[0];
    return `${site.length} selected properties`;
  }
  return site;
}

function EmptyOutstanding({ site, lastPayment, onGoToPayments }) {
  const theme = useTheme();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const paidWhen = lastPayment ? formatPaidWhen(lastPayment.paidAt) : null;
  const propertyScope = formatPropertyScope(site);

  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 320,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      {/* Plays once and rests rather than looping when the viewer has asked for
          reduced motion — a perpetual animation on a panel that says "nothing to
          do here" is the last thing that should keep moving. Every other video
          in the app already honours the query. */}
      <Box
        component="video"
        src="/gusty.mp4"
        autoPlay
        muted
        loop={!reducedMotion}
        playsInline
        aria-hidden="true"
        sx={{ width: 220, height: 220, objectFit: 'contain' }}
      />
      <Typography sx={{ mt: 1, fontSize: 15, fontWeight: 600, color: theme.palette.textPrimary }}>
        You're all caught up
      </Typography>
      {/* Names the scope when one is set. "No invoices are awaiting payment"
          under a "KFC Fremont" filter reads as "you owe nothing anywhere",
          which for an owner of several sites is a different and wrong claim. */}
      <Typography sx={{ mt: 0.5, fontSize: 13, color: theme.palette.textSecondary2 }}>
        {propertyScope
          ? `Nothing is awaiting payment for ${propertyScope}.`
          : 'No invoices are awaiting payment.'}
      </Typography>

      {/* Gives the state a memory. Arriving here by settling $29,345 looked
          identical to arriving here never having owed anything — the toast
          carried the whole difference and then dismissed itself. A discrete
          fact, so it takes a capsule rather than a third line of prose. */}
      {lastPayment ? (
        <Stack
          direction="row"
          alignItems="baseline"
          spacing={0.75}
          sx={{
            mt: 1.75,
            px: 1.5,
            py: 0.75,
            borderRadius: '999px',
            backgroundColor: theme.palette.surfaceSuccessSubtle,
          }}
        >
          <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }}>Last payment</Typography>
          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              color: theme.palette.textBrandOnSubtle,
            }}
          >
            {formatInvoiceTotal(lastPayment.amount)}
          </Typography>
          {paidWhen ? (
            <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }}>· {paidWhen}</Typography>
          ) : null}
        </Stack>
      ) : null}

      {/* Names what it opens. "Go to Payments" named a menu item; after settling
          everything, the thing you want is to see what you just settled. */}
      <Button
        variant="onlyText"
        onClick={onGoToPayments}
        endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
        sx={{ mt: 2, color: theme.palette.textBrandOnSubtle }}
      >
        View paid invoices
      </Button>
    </Box>
  );
}

export function OutstandingPanel({
  totals,
  invoices,
  site,
  lastPayment,
  onPay,
  onPayAll,
  onGoToPayments,
  onViewAll,
  emptyVariant = 'original',
  paidInvoices,
  paymentMethod,
  onManageAutopay,
  onSelectSite,
  onDownloadReceipt,
  onOpenInvoice,
  flex = 1,
  last = false,
}) {
  const theme = useTheme();
  const hasOutstanding = totals.outstanding > 0;

  const legendItems = [
    { key: 'overdue', label: 'Overdue', value: totals.overdue, fill: theme.palette.surfaceAlertStrong },
    { key: 'pending', label: 'Pending', value: totals.pending, fill: theme.palette.surfaceWarningStrong },
  ].filter((item) => item.value > 0);

  return (
    <GridCell flex={flex} last={last} sx={{ display: 'flex', flexDirection: 'column' }}>
      <CardHeading
        title="Outstanding"
        action={
          <Stack direction="row" alignItems="center" spacing={1.5}>
          {hasOutstanding || (onViewAll && emptyVariant !== 'original') ? (
            /* The panel lists what is owed but is not the whole ledger — there
               was no way out of it to the full invoice list except the nav.
               "View all" mirrors the Reports panel's own escape hatch, and sits
               quietly beside the primary action rather than competing with it. */
            <Stack direction="row" alignItems="center" spacing={1}>
              {onViewAll ? (
                <Button
                  variant="tertiaryGrey"
                  size="small"
                  onClick={onViewAll}
                  sx={{ color: theme.palette.textBrandOnSubtle }}
                >
                  View all
                </Button>
              ) : null}
              {hasOutstanding && onPayAll ? (
                <Button variant="primary" onClick={onPayAll}>
                  Pay all
                </Button>
              ) : null}
            </Stack>
          ) : null}
          </Stack>
        }
      />

      {!hasOutstanding ? (
        <>
          {/* No bar beneath it: the track means "of everything billed, this much
              is still owed", and an empty grey track reads as a skeleton that
              never loaded rather than as a line with nothing left on it. */}
          {emptyVariant === 'original' ? <OutstandingTotal>{formatInvoiceTotal(0)}</OutstandingTotal> : null}
          {emptyVariant === 'upNext' ? (
            <PaidUpOutstanding
              site={site}
              lastPayment={lastPayment}
              paidInvoices={paidInvoices}
              method={paymentMethod}
              onManageAutopay={onManageAutopay}
              onDownloadReceipt={onDownloadReceipt}
              onViewAll={onViewAll}
              onOpenInvoice={onOpenInvoice}
            />
          ) : emptyVariant === 'original' ? (
            <EmptyOutstanding site={site} lastPayment={lastPayment} onGoToPayments={onGoToPayments} />
          ) : (
            <PaidUpVariant
              variant={emptyVariant}
              site={site}
              lastPayment={lastPayment}
              paidInvoices={paidInvoices}
              method={paymentMethod}
              onGoToPayments={onGoToPayments}
              onManageAutopay={onManageAutopay}
              onSelectSite={onSelectSite}
              onDownloadReceipt={onDownloadReceipt}
            />
          )}
        </>
      ) : (
        <>
          {/* The legend sits on the baseline directly above the bar it explains,
              which leaves the top-right corner to the one action on the card. */}
          <Stack direction="row" alignItems="flex-end" justifyContent="space-between" spacing={2}>
            <OutstandingTotal>{formatInvoiceTotal(totals.outstanding)}</OutstandingTotal>
            <Box sx={{ flexShrink: 0, pb: '6px' }}>
              <BarLegend items={legendItems} />
            </Box>
          </Stack>

          {/* The track is the full billed amount; the fill is only what's still
              owed. Paid doesn't get a segment of its own — it's just the empty
              rest of the line, the same way a loading bar reads "done" as gap. */}
          <Box
            sx={{
              position: 'relative',
              height: 10,
              mt: 1.5,
              borderRadius: '999px',
              backgroundColor: theme.palette.borderSubtle1,
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                gap: SEGMENT_GAP,
                height: '100%',
                width: totals.totalBilled > 0 ? `${(totals.outstanding / totals.totalBilled) * 100}%` : '0%',
              }}
            >
              {/* Each segment rounds only the corners facing outward — the far
                  left of whichever segment leads, the far right of whichever
                  trails. Matching radii on both sides of the gap would draw
                  two capsules meeting nose-to-nose instead of one shape with
                  a clean break in it. */}
              {totals.overdue > 0 ? (
                <Box
                  title={`Overdue: ${formatInvoiceTotal(totals.overdue)}`}
                  sx={{
                    flexGrow: totals.overdue,
                    flexBasis: 0,
                    borderTopLeftRadius: '999px',
                    borderBottomLeftRadius: '999px',
                    borderTopRightRadius: totals.pending > 0 ? 0 : '999px',
                    borderBottomRightRadius: totals.pending > 0 ? 0 : '999px',
                    backgroundColor: theme.palette.surfaceAlertStrong,
                  }}
                />
              ) : null}
              {totals.pending > 0 ? (
                <Box
                  title={`Pending: ${formatInvoiceTotal(totals.pending)}`}
                  sx={{
                    flexGrow: totals.pending,
                    flexBasis: 0,
                    borderTopLeftRadius: totals.overdue > 0 ? 0 : '999px',
                    borderBottomLeftRadius: totals.overdue > 0 ? 0 : '999px',
                    borderTopRightRadius: '999px',
                    borderBottomRightRadius: '999px',
                    backgroundColor: theme.palette.surfaceWarningStrong,
                  }}
                />
              ) : null}
            </Box>
          </Box>

          <Stack sx={{ mt: 2.25 }}>
            {invoices.map((invoice, index) => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                onPay={onPay}
                isLast={index === invoices.length - 1}
              />
            ))}
          </Stack>
        </>
      )}
    </GridCell>
  );
}
