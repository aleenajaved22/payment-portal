import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import AutorenewRoundedIcon from '@mui/icons-material/AutorenewRounded';
import EngineeringOutlinedIcon from '@mui/icons-material/EngineeringOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { Button } from '../design-system';
import { CardHeading, GridCell } from '../dashboard/DashboardGrid';
import { methodName } from '../dashboard/paidUpShared';
import { formatInvoiceTotal, formatMMDDYY } from '../../data/mockInvoices';
import { daysUntil, getSiteBilling } from '../../data/paidUpMock';

/**
 * Layout B · right column. The big card artwork and the filter-size chart are
 * gone: the payment method shrinks to the one line a payer needs, and the
 * space goes to what happens next.
 */

function plural(n, word) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function cardStopsWorking(method) {
  const month = Number(method?.details?.expiryMonth);
  let year = Number(method?.details?.expiryYear);
  if (!month || !year) return null;
  if (year < 100) year += 2000;
  return new Date(year, month, 1);
}

function expiryLabel(method) {
  const { expiryMonth, expiryYear } = method?.details ?? {};
  if (!expiryMonth || !expiryYear) return null;
  return `${String(expiryMonth).padStart(2, '0')}/${String(expiryYear).slice(-2)}`;
}

/** One line for the method, one for Auto Pay coverage. */
export function PayingWithPanel({ method, site, onManage, sx }) {
  const theme = useTheme();
  const sites = getSiteBilling(Array.isArray(site) ? site : site ? [site] : []);
  const auto = sites.filter((entry) => entry.autopay);
  const manual = sites.filter((entry) => !entry.autopay);
  const stops = cardStopsWorking(method);
  const atRisk = stops ? auto.some((entry) => entry.nextBill.date >= stops) : false;
  const expiry = expiryLabel(method);
  const brand = method?.details?.brand;

  return (
    <GridCell last sx={sx}>
      <CardHeading
        title="Paying with"
        action={
          onManage ? (
            <Button variant="tertiaryGrey" size="small" onClick={onManage} sx={{ color: theme.palette.textBrandOnSubtle }}>
              Change
            </Button>
          ) : null
        }
      />
      <Stack direction="row" alignItems="center" spacing={1.5}>
        <Box
          aria-hidden="true"
          sx={{
            width: 44,
            height: 30,
            borderRadius: '6px',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #8fd3b0 0%, #d7f0e2 100%)',
            fontSize: 9,
            fontWeight: 800,
            letterSpacing: '0.04em',
            color: theme.palette.textPrimary,
          }}
        >
          {brand ? brand.toUpperCase() : 'BANK'}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: theme.palette.textPrimary }} noWrap>
            {methodName(method)}
          </Typography>
          {expiry ? (
            <Typography
              sx={{
                fontSize: 12,
                color: atRisk ? theme.palette.textAlert : theme.palette.textSecondary2,
                fontWeight: atRisk ? 600 : 400,
              }}
            >
              Expires {expiry}
              {atRisk ? ' · before your next Auto Pay charge' : ''}
            </Typography>
          ) : null}
        </Box>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{ mt: 2, pt: 1.75, borderTop: `1px solid ${theme.palette.borderSubtle1}` }}
      >
        <AutorenewRoundedIcon sx={{ fontSize: 18, color: theme.palette.textBrand, flexShrink: 0 }} />
        <Typography sx={{ flex: 1, minWidth: 0, fontSize: 13, color: theme.palette.textPrimary }}>
          {sites.length === 1
            ? auto.length
              ? 'Auto Pay is on'
              : 'Auto Pay is off'
            : `Auto Pay on ${auto.length} of ${sites.length} properties`}
        </Typography>
        {manual.length && onManage ? (
          <Button
            variant="onlyText"
            size="small"
            onClick={onManage}
            sx={{ p: 0, minWidth: 0, fontSize: 13, color: theme.palette.textBrand, flexShrink: 0 }}
          >
            {manual.length === 1 ? `Set up for ${manual[0].site}` : 'Set up'}
          </Button>
        ) : null}
      </Stack>
    </GridCell>
  );
}

/** Service visits and charges ahead, soonest first. */
export function ComingUpPanel({ site, limit = 5, sx }) {
  const theme = useTheme();
  const sites = getSiteBilling(Array.isArray(site) ? site : site ? [site] : []);
  const events = sites
    .flatMap((entry) => [
      {
        key: `${entry.site}-visit`,
        date: entry.nextVisit,
        kind: 'visit',
        title: `Service visit · ${entry.site}`,
        sub: 'Filter replacement',
      },
      {
        key: `${entry.site}-bill`,
        date: entry.nextBill.date,
        kind: 'bill',
        title: entry.autopay ? `Auto Pay charge · ${entry.site}` : `Bill due · ${entry.site}`,
        sub: `${entry.nextBill.estimate ? '~' : ''}${formatInvoiceTotal(entry.nextBill.amount)} · ${entry.planLabel}${
          entry.nextBill.estimate ? ' · estimate' : ''
        }`,
      },
    ])
    .sort((a, b) => a.date - b.date)
    .slice(0, limit);

  return (
    <GridCell last sx={sx}>
      <CardHeading title="Coming up" sub="Next visits and charges" />
      <Stack>
        {events.map((event, index) => {
          const days = daysUntil(event.date);
          const Icon = event.kind === 'visit' ? EngineeringOutlinedIcon : ReceiptLongOutlinedIcon;
          return (
            <Stack
              key={event.key}
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{
                py: 1.25,
                borderBottom: index === events.length - 1 ? 'none' : `1px solid ${theme.palette.borderSubtle1}`,
              }}
            >
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: event.kind === 'visit' ? theme.palette.surfaceBrandSubtle : theme.palette.surfaceGreySubtle,
                  color: event.kind === 'visit' ? theme.palette.textBrandOnSubtle : theme.palette.textSecondary2,
                }}
              >
                <Icon sx={{ fontSize: 18 }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: theme.palette.textPrimary }} noWrap>
                  {event.title}
                </Typography>
                <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }} noWrap>
                  {event.sub}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: theme.palette.textPrimary, fontVariantNumeric: 'tabular-nums' }}>
                  {formatMMDDYY(event.date)}
                </Typography>
                <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }}>
                  {days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `in ${days} days`}
                </Typography>
              </Box>
            </Stack>
          );
        })}
      </Stack>
    </GridCell>
  );
}
