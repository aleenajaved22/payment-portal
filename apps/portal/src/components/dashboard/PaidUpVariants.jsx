import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import { Button } from '../design-system';
import { formatInvoiceTotal, parseInvoiceAmount } from '../../data/mockInvoices';
import { ACCOUNT_STANDING, daysUntil, formatShortDate, getPaymentHistory } from '../../data/paidUpMock';
import { PaidBalance, getPaidUpData } from './PaidUpOutstanding';
import { Collection, Eyebrow, ReceiptButton, SectionTitle, methodName } from './paidUpShared';

export { Eyebrow, methodName };

/**
 * The paid-up Outstanding panel, five ways. Every layout keeps one order —
 *   1. balance  (shared: $0.00, the settled bar, Gusty)
 *   2. what's coming up
 *   3. what was paid
 * — and differs only in the card language used for levels two and three.
 * Tab 2 is the list version and lives in PaidUpOutstanding.
 */
export const PAID_UP_VARIANTS = [
  { id: 'original', label: '1 · Original', hint: 'Mascot + caught-up message' },
  { id: 'receipt', label: 'Tickets', hint: 'Bill tickets, then a receipt' },
  { id: 'upNext', label: '2 · List', hint: 'Same rows as the owed view' },
  { id: 'properties', label: '3 · Property cards', hint: 'A card per location, then payment chips' },
  { id: 'timeline', label: '4 · Timeline', hint: 'Forward from today, then back' },
  { id: 'standing', label: '5 · Bento', hint: 'Summary tiles, then a payment chart' },
];

const money = (bill) => `${bill.estimate ? '~' : ''}${formatInvoiceTotal(bill.amount)}`;
const month = (date) => date.toLocaleDateString('en-US', { month: 'short' });
const capitalise = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : text);

/* ════════════════════════ 1 · Tickets ════════════════════════
   Coming up: one ticket per bill, date on a torn-off stub.
   Past: a printed receipt for the last payment, earlier ones as lines. */

function Ticket({ entry, method, onManageAutopay }) {
  const theme = useTheme();
  const notch = {
    content: '""',
    position: 'absolute',
    left: 64 - 7,
    width: 14,
    height: 14,
    borderRadius: '50%',
    backgroundColor: theme.palette.surfaceWhite,
    border: `1px solid ${theme.palette.borderSubtle2}`,
  };
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'flex',
        minWidth: 0,
        borderRadius: '12px',
        border: `1px solid ${theme.palette.borderSubtle2}`,
        backgroundColor: theme.palette.surfaceWhite,
        overflow: 'hidden',
        '&::before': { ...notch, top: -8 },
        '&::after': { ...notch, bottom: -8 },
      }}
    >
      <Box
        sx={{
          width: 64,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.palette.surfaceGreySubtle,
          borderRight: `1.5px dashed ${theme.palette.borderSubtle2}`,
        }}
      >
        <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: theme.palette.textSecondary2 }}>
          {month(entry.nextBill.date)}
        </Typography>
        <Typography sx={{ fontSize: 24, fontWeight: 700, lineHeight: '28px' }}>{entry.nextBill.date.getDate()}</Typography>
      </Box>
      <Box sx={{ flex: 1, minWidth: 0, px: 1.75, py: 1.5 }}>
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: theme.palette.textPrimary }} noWrap>
          {entry.site}
        </Typography>
        <Typography sx={{ mt: 0.25, fontSize: 18, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
          {money(entry.nextBill)}
        </Typography>
        <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>
          in {daysUntil(entry.nextBill.date)} days
        </Typography>
        <Box sx={{ mt: 1 }}>
          <Collection autopay={entry.autopay} method={method} onManageAutopay={onManageAutopay} compact />
        </Box>
      </Box>
    </Box>
  );
}

function LeaderLine({ label, sub, value, strong }) {
  const theme = useTheme();
  return (
    <Stack direction="row" alignItems="baseline" spacing={1} sx={{ py: 0.75 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: strong ? 14 : 13, fontWeight: strong ? 700 : 500, color: theme.palette.textPrimary }} noWrap>
          {label}
        </Typography>
        {sub ? <Typography sx={{ fontSize: 11, color: theme.palette.textSecondary3 }}>{sub}</Typography> : null}
      </Box>
      <Box sx={{ flex: 1, borderBottom: `1.5px dotted ${theme.palette.borderSubtle2}`, transform: 'translateY(-4px)' }} />
      <Typography sx={{ fontSize: strong ? 15 : 13, fontWeight: strong ? 700 : 600, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </Typography>
    </Stack>
  );
}

function TicketsVariant({ data, lastPayment, method, onManageAutopay, onDownloadReceipt }) {
  const theme = useTheme();
  const { upcoming, autoTotal, earlier, paidWhen } = data;

  const bySite = new Map();
  for (const invoice of lastPayment?.invoices ?? []) {
    const entry = bySite.get(invoice.site) ?? { site: invoice.site, count: 0, amount: 0 };
    entry.count += 1;
    entry.amount += parseInvoiceAmount(invoice.amount);
    bySite.set(invoice.site, entry);
  }
  const confirmation = lastPayment
    ? `FG-${String(Math.abs(Date.parse(lastPayment.paidAt)) % 1e7).padStart(7, '0')}`
    : null;

  return (
    <>
      <SectionTitle aside={autoTotal > 0 ? `${formatInvoiceTotal(autoTotal)} charges automatically` : null}>
        Coming up
      </SectionTitle>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fill, minmax(210px, 1fr))' } }}>
        {upcoming.map((entry) => (
          <Ticket key={entry.site} entry={entry} method={method} onManageAutopay={onManageAutopay} />
        ))}
      </Box>

      <SectionTitle>Recent payments</SectionTitle>
      {lastPayment ? (
        <Box
          sx={{
            px: 2.5,
            pt: 2,
            pb: 1.5,
            borderRadius: '12px',
            border: `1px solid ${theme.palette.borderSubtle1}`,
            backgroundColor: theme.palette.surfaceGreySubtle,
            /* zig-zag tear along the bottom edge */
            WebkitMaskImage:
              'linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 12px 6px repeat-x',
            maskImage:
              'linear-gradient(#000 0 0) top / 100% calc(100% - 6px) no-repeat, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / 12px 6px repeat-x',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" alignItems="center" spacing={1}>
              <ReceiptLongOutlinedIcon sx={{ fontSize: 18, color: theme.palette.textSecondary2 }} />
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>Receipt</Typography>
            </Stack>
            <Typography sx={{ fontSize: 11, color: theme.palette.textSecondary3, fontVariantNumeric: 'tabular-nums' }}>
              {confirmation} · {capitalise(paidWhen)}
            </Typography>
          </Stack>
          <Box sx={{ my: 1.25, borderTop: `1.5px dashed ${theme.palette.borderSubtle2}` }} />
          {[...bySite.values()].map((entry) => (
            <LeaderLine
              key={entry.site}
              label={entry.site}
              sub={`${entry.count} ${entry.count === 1 ? 'invoice' : 'invoices'}`}
              value={formatInvoiceTotal(entry.amount)}
            />
          ))}
          <Box sx={{ my: 1, borderTop: `1.5px dashed ${theme.palette.borderSubtle2}` }} />
          <LeaderLine label="Total paid" value={formatInvoiceTotal(lastPayment.amount)} strong />
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1, pb: 1 }}>
            <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }}>Paid with {methodName(method)}</Typography>
            <ReceiptButton onClick={onDownloadReceipt} label="Download" />
          </Stack>
        </Box>
      ) : null}
      {earlier.length ? (
        <Stack sx={{ mt: 1.5 }} spacing={0.25}>
          {earlier.map(({ invoice, date }) => (
            <Stack key={invoice.id} direction="row" alignItems="center" spacing={1.5} sx={{ px: 0.5, py: 0.5 }}>
              <Typography sx={{ width: 48, fontSize: 12, color: theme.palette.textSecondary3 }}>
                {date ? formatShortDate(date) : ''}
              </Typography>
              <Typography sx={{ flex: 1, fontSize: 13, color: theme.palette.textSecondary2 }} noWrap>
                {invoice.site} · {invoice.invoiceNumber}
              </Typography>
              <Typography sx={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{invoice.amount}</Typography>
              <ReceiptButton onClick={onDownloadReceipt} iconOnly />
            </Stack>
          ))}
        </Stack>
      ) : null}
    </>
  );
}

/* ════════════════════════ 3 · Property cards ════════════════════════
   Coming up: one card per location, its next bill as the headline.
   Past: a row of payment chips, newest first. */

function PropertyCard({ entry, method, onSelectSite, onManageAutopay }) {
  const theme = useTheme();
  const clickable = Boolean(onSelectSite);
  return (
    <Box
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? () => onSelectSite(entry.site) : undefined}
      onKeyDown={clickable ? (e) => (e.key === 'Enter' ? onSelectSite(entry.site) : null) : undefined}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '14px',
        border: `1px solid ${theme.palette.borderSubtle1}`,
        boxShadow: '0 1px 2px rgba(16,24,40,.04)',
        cursor: clickable ? 'pointer' : 'default',
        transition: 'border-color .15s ease, box-shadow .15s ease, transform .15s ease',
        '&:hover': clickable
          ? { borderColor: theme.palette.borderSubtle2, boxShadow: '0 8px 20px -10px rgba(16,24,40,.25)', transform: 'translateY(-1px)' }
          : undefined,
      }}
    >
      <Box sx={{ p: 2, flex: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 700,
              color: theme.palette.textBrandOnSubtle,
              backgroundColor: theme.palette.surfaceBrandSubtle,
            }}
          >
            {entry.site.replace(/^KFC\s+/, '').charAt(0)}
          </Box>
          <Typography sx={{ fontSize: 14, fontWeight: 600 }} noWrap>
            {entry.site}
          </Typography>
        </Stack>
        <Typography sx={{ mt: 2, fontSize: 12, color: theme.palette.textSecondary3 }}>Next bill</Typography>
        <Typography sx={{ fontSize: 22, fontWeight: 700, lineHeight: '28px', fontVariantNumeric: 'tabular-nums' }}>
          {money(entry.nextBill)}
        </Typography>
        <Typography sx={{ mt: 0.25, fontSize: 12, color: theme.palette.textSecondary2 }}>
          {formatShortDate(entry.nextBill.date)} · {entry.planLabel}
        </Typography>
      </Box>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.25, borderTop: `1px solid ${theme.palette.borderSubtle1}` }}
      >
        <Collection autopay={entry.autopay} method={method} onManageAutopay={onManageAutopay} compact />
        <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>
          Visit {formatShortDate(entry.nextVisit)}
        </Typography>
      </Stack>
    </Box>
  );
}

function PaymentChip({ amount, title, sub, onReceipt }) {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={1.25}
      sx={{
        flex: '0 0 auto',
        minWidth: 220,
        pl: 1.25,
        pr: 0.75,
        py: 1,
        borderRadius: '999px',
        border: `1px solid ${theme.palette.borderSubtle1}`,
        scrollSnapAlign: 'start',
      }}
    >
      <Box
        sx={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.palette.surfaceSuccessSubtle,
          color: theme.palette.textBrand,
        }}
      >
        <CheckRoundedIcon sx={{ fontSize: 17 }} />
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{amount}</Typography>
        <Typography sx={{ fontSize: 11, color: theme.palette.textSecondary3 }} noWrap>
          {title} · {sub}
        </Typography>
      </Box>
      <ReceiptButton onClick={onReceipt} iconOnly />
    </Stack>
  );
}

function PropertiesVariant({ data, lastPayment, method, onSelectSite, onManageAutopay, onDownloadReceipt }) {
  const { upcoming, autoSites, earlier, paidWhen } = data;
  return (
    <>
      <SectionTitle aside={`${autoSites.length} of ${upcoming.length} on Auto Pay`}>Coming up by location</SectionTitle>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(auto-fill, minmax(200px, 1fr))' } }}>
        {upcoming.map((entry) => (
          <PropertyCard
            key={entry.site}
            entry={entry}
            method={method}
            onSelectSite={onSelectSite}
            onManageAutopay={onManageAutopay}
          />
        ))}
      </Box>

      <SectionTitle>Recent payments</SectionTitle>
      <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 0.5, scrollSnapType: 'x mandatory' }}>
        {lastPayment ? (
          <PaymentChip
            amount={formatInvoiceTotal(lastPayment.amount)}
            title={capitalise(paidWhen)}
            sub={`${lastPayment.count} invoices`}
            onReceipt={onDownloadReceipt}
          />
        ) : null}
        {earlier.map(({ invoice, date }) => (
          <PaymentChip
            key={invoice.id}
            amount={invoice.amount}
            title={date ? formatShortDate(date) : 'Paid'}
            sub={invoice.site.replace(/^KFC\s+/, '')}
            onReceipt={onDownloadReceipt}
          />
        ))}
      </Stack>
    </>
  );
}

/* ════════════════════════ 4 · Timeline ════════════════════════
   One vertical line through time: the coming events, a "Today" marker,
   then what was paid. Dates sit in a left rail so the eye can scan them. */

function TimelineNode({ date, rightLabel, icon, tone, title, detail, amount, action, isLast, muted }) {
  const theme = useTheme();
  const tones = {
    upcoming: { bg: theme.palette.surfaceWhite, fg: theme.palette.textSecondary2, ring: theme.palette.borderSubtle2 },
    warn: { bg: theme.palette.surfaceWarningSubtle, fg: theme.palette.textSecondary1, ring: theme.palette.surfaceWarningStrong },
    done: { bg: theme.palette.surfaceSuccessSubtle, fg: theme.palette.textBrand, ring: theme.palette.surfaceSuccessSubtle },
  };
  const t = tones[tone];
  return (
    <Stack direction="row" spacing={1.75} sx={{ opacity: muted ? 0.85 : 1 }}>
      <Box sx={{ width: 52, flexShrink: 0, pt: '5px', textAlign: 'right' }}>
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: theme.palette.textPrimary, fontVariantNumeric: 'tabular-nums' }}>
          {formatShortDate(date)}
        </Typography>
        {rightLabel ? <Typography sx={{ fontSize: 11, color: theme.palette.textSecondary3 }}>{rightLabel}</Typography> : null}
      </Box>
      <Box sx={{ position: 'relative', width: 28, flexShrink: 0, display: 'flex', justifyContent: 'center' }}>
        {!isLast ? (
          <Box sx={{ position: 'absolute', top: 28, bottom: -2, width: '2px', backgroundColor: theme.palette.borderSubtle1 }} />
        ) : null}
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: t.bg,
            color: t.fg,
            boxShadow: `inset 0 0 0 1.5px ${t.ring}`,
          }}
        >
          {icon}
        </Box>
      </Box>
      <Stack direction="row" spacing={2} sx={{ flex: 1, minWidth: 0, pb: isLast ? 0 : 2.5 }}>
        <Box sx={{ flex: 1, minWidth: 0, pt: '4px' }}>
          <Typography sx={{ fontSize: 14, fontWeight: 500, color: theme.palette.textPrimary }}>{title}</Typography>
          <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>{detail}</Typography>
          {action ? <Box sx={{ mt: 0.5 }}>{action}</Box> : null}
        </Box>
        {amount ? (
          <Typography sx={{ pt: '4px', fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
            {amount}
          </Typography>
        ) : null}
      </Stack>
    </Stack>
  );
}

function TimelineVariant({ data, lastPayment, method, onManageAutopay, onDownloadReceipt }) {
  const theme = useTheme();
  const now = new Date();
  const { upcoming, earlier, paidWhen, batchSites } = data;

  const future = [];
  for (const entry of upcoming) {
    future.push({
      key: `visit-${entry.site}`,
      date: entry.nextVisit,
      icon: <BuildOutlinedIcon sx={{ fontSize: 15 }} />,
      tone: 'upcoming',
      title: `Filter service · ${entry.site}`,
      detail: entry.nextBill.estimate ? 'Invoice follows about 3 days after' : 'Included in your plan',
    });
    future.push({
      key: `bill-${entry.site}`,
      date: entry.nextBill.date,
      icon: entry.autopay ? <AutorenewRoundedIcon sx={{ fontSize: 15 }} /> : <ReceiptLongOutlinedIcon sx={{ fontSize: 15 }} />,
      tone: entry.autopay ? 'upcoming' : 'warn',
      title: `Bill · ${entry.site}`,
      detail: entry.autopay ? `Charges ${methodName(method)} automatically` : 'You pay this one by hand',
      amount: money(entry.nextBill),
      action: entry.autopay ? null : (
        <Collection autopay={false} method={method} onManageAutopay={onManageAutopay} />
      ),
    });
  }
  const expiry = method?.details?.expiryYear
    ? new Date(Number(method.details.expiryYear), Number(method.details.expiryMonth) - 1, 1)
    : null;
  if (expiry && daysUntil(expiry, now) < 365) {
    future.push({
      key: 'expiry',
      date: expiry,
      icon: <CreditCardOutlinedIcon sx={{ fontSize: 15 }} />,
      tone: 'warn',
      title: `${methodName(method)} expires`,
      detail: 'Auto Pay uses this card. Update it before then.',
    });
  }
  future.sort((a, b) => a.date - b.date);

  const past = [];
  if (lastPayment) {
    past.push({
      key: 'paid',
      date: new Date(lastPayment.paidAt),
      title: `Paid ${lastPayment.count} invoices`,
      detail: `${methodName(method)} · ${batchSites.length} locations`,
      amount: formatInvoiceTotal(lastPayment.amount),
      rightLabel: capitalise(paidWhen),
    });
  }
  for (const { invoice, date } of earlier) {
    if (!date) continue;
    past.push({
      key: invoice.id,
      date,
      title: `Paid · ${invoice.site}`,
      detail: `${invoice.invoiceNumber} · ${invoice.payMode === 'Auto Pay' ? 'Auto Pay' : 'paid by you'}`,
      amount: invoice.amount,
    });
  }

  return (
    <>
      <SectionTitle aside="Soonest first">Coming up</SectionTitle>
      {future.map(({ key, ...event }) => (
        <TimelineNode
          key={key}
          {...event}
          rightLabel={`in ${daysUntil(event.date, now)}d`}
        />
      ))}

      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ my: 1.5 }}>
        <Box sx={{ width: 52, textAlign: 'right' }}>
          <Eyebrow sx={{ color: theme.palette.textBrandOnSubtle }}>Today</Eyebrow>
        </Box>
        <Box sx={{ width: 28, display: 'flex', justifyContent: 'center' }}>
          <Box sx={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: theme.palette.surfaceBrand, boxShadow: `0 0 0 4px ${theme.palette.surfaceBrandSubtle}` }} />
        </Box>
        <Box sx={{ flex: 1, height: '2px', backgroundColor: theme.palette.surfaceBrandSubtle }} />
      </Stack>

      <SectionTitle>Recent payments</SectionTitle>
      {past.map(({ key, ...event }, index) => (
        <TimelineNode
          key={key}
          {...event}
          tone="done"
          muted={index > 0}
          icon={<CheckRoundedIcon sx={{ fontSize: 15 }} />}
          isLast={index === past.length - 1}
          action={
            <Button
              variant="onlyText"
              size="small"
              onClick={onDownloadReceipt}
              startIcon={<FileDownloadOutlinedIcon sx={{ fontSize: 14 }} />}
              sx={{ p: 0, minWidth: 0, fontSize: 12, color: theme.palette.textSecondary2 }}
            >
              Receipt
            </Button>
          }
        />
      ))}
    </>
  );
}

/* ════════════════════════ 5 · Bento ════════════════════════
   Coming up: a hero tile for the next bill beside two smaller tiles.
   Past: a single tile with the year's payments as a chart. */

function Tile({ children, sx }) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: '14px',
        backgroundColor: theme.palette.surfaceGreySubtle,
        minWidth: 0,
        ...sx,
      }}
    >
      {children}
    </Box>
  );
}

function BentoVariant({ data, lastPayment, method, onManageAutopay, onDownloadReceipt, onGoToPayments }) {
  const theme = useTheme();
  const { upcoming, autoSites, manualSites, autoTotal } = data;
  const next = upcoming[0];
  const history = getPaymentHistory(lastPayment?.amount ?? 0);
  const yearTotal = history.reduce((sum, m) => sum + m.amount, 0);
  const max = Math.max(...history.map((m) => m.amount));
  const coverage = upcoming.length ? autoSites.length / upcoming.length : 0;

  return (
    <>
      <SectionTitle>Coming up</SectionTitle>
      <Box
        sx={{
          display: 'grid',
          gap: 1.25,
          gridTemplateColumns: { xs: '1fr', sm: '1.3fr 1fr' },
          gridTemplateRows: { sm: 'auto auto' },
        }}
      >
        {next ? (
          <Tile
            sx={{
              gridRow: { sm: '1 / span 2' },
              p: 2.5,
              backgroundColor: theme.palette.surfaceWhite,
              border: `1px solid ${theme.palette.borderSubtle2}`,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Eyebrow>Next bill</Eyebrow>
            <Typography sx={{ mt: 1.5, fontSize: 32, fontWeight: 700, lineHeight: '38px', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
              {money(next.nextBill)}
            </Typography>
            <Typography sx={{ mt: 0.5, fontSize: 14, fontWeight: 500 }}>{next.site}</Typography>
            <Typography sx={{ fontSize: 13, color: theme.palette.textSecondary2 }}>
              {formatShortDate(next.nextBill.date)} · in {daysUntil(next.nextBill.date)} days
            </Typography>
            <Box sx={{ flex: 1, minHeight: 16 }} />
            <Box sx={{ pt: 1.5, borderTop: `1px solid ${theme.palette.borderSubtle1}` }}>
              <Collection autopay={next.autopay} method={method} onManageAutopay={onManageAutopay} />
            </Box>
          </Tile>
        ) : null}

        <Tile>
          <Stack direction="row" justifyContent="space-between" alignItems="baseline">
            <Eyebrow>Auto Pay covers</Eyebrow>
            <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>
              {autoSites.length} of {upcoming.length}
            </Typography>
          </Stack>
          <Typography sx={{ mt: 1, fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {formatInvoiceTotal(autoTotal)}
          </Typography>
          <Box sx={{ mt: 1.25, height: 6, borderRadius: '999px', backgroundColor: theme.palette.borderSubtle1, overflow: 'hidden' }}>
            <Box sx={{ width: `${coverage * 100}%`, height: '100%', borderRadius: '999px', backgroundColor: theme.palette.surfaceBrand }} />
          </Box>
        </Tile>

        <Tile sx={manualSites.length ? { backgroundColor: theme.palette.surfaceWarningSubtle } : undefined}>
          <Eyebrow>Needs you</Eyebrow>
          {manualSites.length ? (
            <>
              <Typography sx={{ mt: 1, fontSize: 14, fontWeight: 600 }}>
                {manualSites.map((s) => s.site).join(', ')}
              </Typography>
              <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }}>
                {manualSites.length === 1 ? 'Pays' : 'Pay'} by hand
              </Typography>
              {onManageAutopay ? (
                <Button variant="secondaryGrey" size="small" onClick={onManageAutopay} sx={{ mt: 1.25 }}>
                  Set up Auto Pay
                </Button>
              ) : null}
            </>
          ) : (
            <Typography sx={{ mt: 1, fontSize: 14, fontWeight: 600 }}>Nothing. It's all automatic.</Typography>
          )}
        </Tile>
      </Box>

      <SectionTitle>Recent payments</SectionTitle>
      <Tile sx={{ p: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={2}>
          <Box>
            <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>Paid in the last 12 months</Typography>
            <Typography sx={{ fontSize: 22, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
              {formatInvoiceTotal(yearTotal)}
            </Typography>
          </Box>
          <Stack direction="row" spacing={3}>
            <Box sx={{ textAlign: 'right' }}>
              <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>On time</Typography>
              <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{Math.round(ACCOUNT_STANDING.onTimeRate * 100)}%</Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary3 }}>Avg. to pay</Typography>
              <Typography sx={{ fontSize: 16, fontWeight: 700 }}>{ACCOUNT_STANDING.avgDaysToPay} days</Typography>
            </Box>
          </Stack>
        </Stack>
        <Stack direction="row" alignItems="flex-end" spacing={0.75} sx={{ mt: 2, height: 96 }}>
          {history.map((m, index) => {
            const current = index === history.length - 1;
            return (
              <Stack key={m.key} alignItems="center" justifyContent="flex-end" sx={{ flex: 1, height: '100%' }}>
                <Box
                  title={`${m.fullLabel}: ${formatInvoiceTotal(m.amount)}`}
                  sx={{
                    width: '100%',
                    maxWidth: 24,
                    /* square-root scale keeps a big catch-up month from flattening the rest */
                    height: `${Math.max(6, Math.sqrt(m.amount / max) * 100)}%`,
                    borderRadius: '5px 5px 2px 2px',
                    backgroundColor: current ? theme.palette.surfaceBrand : theme.palette.borderSubtle2,
                  }}
                />
                <Typography sx={{ mt: 0.5, fontSize: 10, color: current ? theme.palette.textPrimary : theme.palette.textSecondary3, fontWeight: current ? 700 : 400 }}>
                  {m.label}
                </Typography>
              </Stack>
            );
          })}
        </Stack>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 1.5 }}>
          <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }}>
            {lastPayment ? `This month includes today's ${formatInvoiceTotal(lastPayment.amount)}` : ' '}
          </Typography>
          <Stack direction="row" spacing={0.5}>
            <ReceiptButton onClick={onDownloadReceipt} label="Receipt" />
            {onGoToPayments ? (
              <Button variant="tertiaryGrey" size="small" onClick={onGoToPayments} sx={{ color: theme.palette.textBrandOnSubtle }}>
                History
              </Button>
            ) : null}
          </Stack>
        </Stack>
      </Tile>
    </>
  );
}

/* ═══════════════════════════ entry ═══════════════════════════ */

export function PaidUpVariant({ variant, site, lastPayment, paidInvoices, ...props }) {
  const data = getPaidUpData({ site, lastPayment, paidInvoices });
  const shared = { data, lastPayment, ...props };
  let body = null;
  if (variant === 'receipt') body = <TicketsVariant {...shared} />;
  else if (variant === 'properties') body = <PropertiesVariant {...shared} />;
  else if (variant === 'timeline') body = <TimelineVariant {...shared} />;
  else if (variant === 'standing') body = <BentoVariant {...shared} />;
  if (!body) return null;
  return (
    <>
      <PaidBalance lastPayment={lastPayment} />
      {body}
    </>
  );
}
