import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useMemo, useState } from 'react';
import { useInvoices } from '../context/InvoicesContext';
import { getUnpaidInvoicesSorted } from '../data/dashboardMetrics';
import { formatInvoiceTotal, sumInvoiceAmounts } from '../data/mockInvoices';
import { Button, Checkbox, Search } from './design-system';
import { dropdownMenuPaperShadow } from './selectChevronProps';
import { toolbarSearchFieldSx, toolbarSearchIconSx } from './toolbarSearchFieldSx';

/** The receipt column (360) less its padding. */
const PICKER_WIDTH = 312;
const SEARCH_PLACEHOLDER = 'Search invoice or property';

const countLabel = (count) => `${count} ${count === 1 ? 'invoice' : 'invoices'}`;

/** Names what the button is about to do, so nothing changes by surprise. */
function confirmLabel(addedCount, removedCount) {
  if (addedCount && removedCount) return 'Update receipt';
  if (removedCount) return `Remove ${countLabel(removedCount)}`;
  return addedCount ? `Add ${countLabel(addedCount)}` : 'Add invoices';
}

function PickerRow({ invoice, checked, onToggle }) {
  const theme = useTheme();

  return (
    <ListItemButton
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      sx={{
        px: 2,
        py: 1,
        gap: 1.25,
        alignItems: 'center',
        '&:hover': { backgroundColor: theme.palette.surfaceGreySubtle },
        '&.Mui-focusVisible': {
          backgroundColor: 'transparent',
          outline: `2px solid ${theme.palette.textBrandOnSubtle}`,
          outlineOffset: -2,
        },
      }}
    >
      <Checkbox
        checked={checked}
        tabIndex={-1}
        disableRipple
        inputProps={{ 'aria-hidden': true }}
        sx={{
          p: 0,
          flexShrink: 0,
          pointerEvents: 'none',
          color: theme.palette.borderSubtle2,
          '&.Mui-checked': { color: theme.palette.primary.main },
        }}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: '20px', color: theme.palette.textPrimary }}>
          {invoice.invoiceNumber}
        </Typography>
        <Typography noWrap sx={{ fontSize: 12, lineHeight: '18px', color: theme.palette.textSecondary2 }}>
          {invoice.site}
        </Typography>
      </Box>
      <Box sx={{ flexShrink: 0, alignSelf: 'flex-start', textAlign: 'right' }}>
        <Typography
          sx={{
            fontSize: 14,
            fontWeight: 500,
            lineHeight: '20px',
            fontVariantNumeric: 'tabular-nums',
            color: theme.palette.textPrimary,
          }}
        >
          {invoice.amount}
        </Typography>
        {invoice.status === 'Payment Failed' ? (
          <Typography sx={{ fontSize: 12, lineHeight: '18px', color: theme.palette.textAlert }}>
            Payment failed
          </Typography>
        ) : null}
      </Box>
    </ListItemButton>
  );
}

/**
 * Changes what a payment covers without leaving checkout.
 *
 * Ticking a row only marks it. The receipt and the amount on the Pay button move
 * when the customer confirms, and closing any other way leaves them as they were.
 *
 * Invoices that can be added come first; the ones already on the receipt follow,
 * ticked, so one added by mistake can be taken off again.
 */
export function AddInvoicesPicker({ invoices, onChange }) {
  const theme = useTheme();
  const { invoices: allInvoices } = useInvoices();
  const [anchorEl, setAnchorEl] = useState(null);
  /** Ids ticked in the open picker; not on the receipt until confirmed. */
  const [draftIds, setDraftIds] = useState(() => new Set());
  /** The receipt as it was when the picker opened. Reading it live would
      reshuffle the rows while the picker is still fading out. */
  const [startingInvoices, setStartingInvoices] = useState([]);
  /** Narrows the rows on show. Ticks on hidden rows still count. */
  const [query, setQuery] = useState('');
  const open = Boolean(anchorEl);

  const unpaid = useMemo(() => getUnpaidInvoicesSorted(allInvoices), [allInvoices]);
  const receiptIds = new Set(invoices.map((invoice) => invoice.id));
  const hasMore = unpaid.some((invoice) => !receiptIds.has(invoice.id));

  // The only unpaid invoice is already on the receipt: nothing to add or swap.
  if (unpaid.length <= 1 && !hasMore) return null;

  const startingIds = new Set(startingInvoices.map((invoice) => invoice.id));
  const available = unpaid.filter((invoice) => !startingIds.has(invoice.id));
  const onReceipt = unpaid.filter((invoice) => startingIds.has(invoice.id));
  const added = available.filter((invoice) => draftIds.has(invoice.id));
  const kept = startingInvoices.filter((invoice) => draftIds.has(invoice.id));
  const removedCount = startingInvoices.length - kept.length;
  const nextInvoices = [...kept, ...added];
  const hasChanges = added.length > 0 || removedCount > 0;

  const openPicker = (event) => {
    setStartingInvoices(invoices);
    setDraftIds(receiptIds);
    setQuery('');
    setAnchorEl(event.currentTarget);
  };

  const close = () => setAnchorEl(null);

  const confirm = () => {
    onChange(nextInvoices);
    close();
  };

  const toggle = (id) => {
    setDraftIds((previous) => {
      const next = new Set(previous);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };

  const searchText = query.trim().toLowerCase();
  const matchesSearch = (invoice) =>
    [invoice.invoiceNumber, invoice.site].some((value) => value?.toLowerCase().includes(searchText));

  const groups = [
    { id: 'available', label: 'Add more invoices', rows: available.filter(matchesSearch) },
    { id: 'on-receipt', label: 'Already on receipt', showLabel: true, rows: onReceipt.filter(matchesSearch) },
  ].filter((group) => group.rows.length > 0);

  return (
    <>
      <Button
        variant="onlyText"
        onClick={openPicker}
        aria-haspopup="dialog"
        aria-expanded={open ? 'true' : undefined}
        startIcon={<AddIcon sx={{ fontSize: 18 }} />}
        sx={{
          alignSelf: 'flex-start',
          flexShrink: 0,
          minWidth: 0,
          height: 32,
          mt: 1.5,
          px: 0,
          fontSize: 13,
          fontWeight: 600,
          '& .MuiButton-startIcon': { ml: 0, mr: 0.5 },
          '&:hover': { backgroundColor: 'transparent', textDecoration: 'underline' },
        }}
      >
        {hasMore ? 'Add more invoices' : 'Edit invoices'}
      </Button>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Choose invoices to pay',
            sx: {
              mt: 0.5,
              width: PICKER_WIDTH,
              maxWidth: 'calc(100vw - 32px)',
              maxHeight: 420,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRadius: '8px',
              border: `1px solid ${theme.palette.borderSubtle1}`,
              boxShadow: dropdownMenuPaperShadow,
            },
          },
        }}
      >
        <Box sx={{ flexShrink: 0, px: 2, pt: 1.5, pb: 1 }}>
          <Search
            placeholder={SEARCH_PLACEHOLDER}
            variant="outlined"
            size="small"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            inputProps={{ 'aria-label': SEARCH_PLACEHOLDER }}
            sx={{ ...toolbarSearchFieldSx(theme, { placeholder: SEARCH_PLACEHOLDER }), width: '100%' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon sx={toolbarSearchIconSx(theme)} />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', pb: 0.5 }}>
          {groups.length === 0 ? (
            <Typography role="status" sx={{ px: 2, py: 1.5, fontSize: 14, color: theme.palette.textSecondary2 }}>
              No matches
            </Typography>
          ) : null}
          {groups.map((group) => (
            <Box key={group.id}>
              {group.showLabel ? (
                <Typography
                  aria-hidden
                  sx={{ px: 2, pt: 1.5, pb: 0.5, fontSize: 12, fontWeight: 600, color: theme.palette.textSecondary2 }}
                >
                  {group.label}
                </Typography>
              ) : null}
              <List dense disablePadding role="group" aria-label={group.label}>
                {group.rows.map((invoice) => (
                  <PickerRow
                    key={invoice.id}
                    invoice={invoice}
                    checked={draftIds.has(invoice.id)}
                    onToggle={() => toggle(invoice.id)}
                  />
                ))}
              </List>
            </Box>
          ))}
        </Box>

        <Box sx={{ flexShrink: 0, px: 2, py: 1.5, borderTop: `1px solid ${theme.palette.borderSubtle1}` }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" aria-live="polite">
            <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }}>
              {hasChanges ? 'New subtotal' : 'Subtotal'} · {countLabel(nextInvoices.length)}
            </Typography>
            <Typography
              sx={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: theme.palette.textPrimary }}
            >
              {formatInvoiceTotal(sumInvoiceAmounts(nextInvoices))}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
            <Button variant="secondaryGrey" onClick={close} sx={{ flexShrink: 0 }}>
              Cancel
            </Button>
            <Button variant="primary" onClick={confirm} disabled={!hasChanges} sx={{ flex: 1, whiteSpace: 'nowrap' }}>
              {confirmLabel(added.length, removedCount)}
            </Button>
          </Stack>
        </Box>
      </Popover>
    </>
  );
}
