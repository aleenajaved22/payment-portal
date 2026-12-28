import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useEffect, useMemo, useState } from 'react';
import { PortalShell } from '../components/PortalShell';
import { PaymentMethodModal } from '../components/PaymentMethodModal';
import { InvoicePreviewDrawer } from '../components/InvoicePreviewDrawer';
import { InvoiceStatsRow, InvoiceStatsSegmentRow } from '../components/InvoiceStatsRow';
import { InvoiceBoardList } from '../components/InvoiceBoardList';
import { InvoicesToolbar } from '../components/InvoicesToolbar';
import { EmptyState, InvoicesTable } from '../components/design-system';
import { useInvoices } from '../context/InvoicesContext';
import { usePortalView } from '../context/PortalViewContext';
import { usePaymentMethods } from '../context/PaymentMethodsContext';
import { PaymentConfirmationToast } from '../components/PaymentConfirmationToast';
import {
  ALL_STATUS_FILTER,
  formatInvoiceTotal,
  getInvoiceDashboardCards,
  getInvoiceStatusSegmentStats,
  getPendingInvoices,
  isAllStatusesFilter,
  isInvoicePaidOrSettling,
  parseInvoiceAmount,
  parseInvoiceDate,
  sumInvoiceAmounts,
} from '../data/mockInvoices';
import {
  formatDateRange,
  getInvoicesSpan,
  getReportDateRange,
  isInvoiceDueInRange,
} from '../data/reportFilters';

const ROWS_PER_PAGE = 8;
const STATS_LAYOUT_STORAGE_KEY = 'filtergo_portal_invoice_stats_layout';

export function InvoicePaymentPage() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [site, setSite] = useState([]);
  const [status, setStatus] = useState(ALL_STATUS_FILTER);
  const [week, setWeek] = useState('This Week');
  const [page, setPage] = useState(0);
  const [sortField, setSortField] = useState('dueDate');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [invoicesForPayment, setInvoicesForPayment] = useState([]);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [previewDrawerOpen, setPreviewDrawerOpen] = useState(false);
  const [statsLayout, setStatsLayout] = useState(() => {
    try {
      const stored = localStorage.getItem(STATS_LAYOUT_STORAGE_KEY);
      if (stored === 'board' || stored === 'segment') return 'board';
      return 'grid';
    } catch {
      return 'grid';
    }
  });

  const { defaultMethod, defaultMethodId, methods, payAtCheckout, syncFromStorage } = usePaymentMethods();
  const { invoices: allInvoices, beginInvoiceSettlement } = useInvoices();
  const { isAdmin } = usePortalView();
  const [lastPayment, setLastPayment] = useState(null);

  const openInvoicePreview = (invoice) => {
    setPreviewInvoice(invoice);
    setPreviewDrawerOpen(true);
  };

  const closeInvoicePreview = () => {
    setPreviewDrawerOpen(false);
    setPreviewInvoice(null);
  };

  const beginPayment = (invoices) => {
    if (isAdmin || !invoices.length) return;
    syncFromStorage();
    /* Clear the last confirmation as the next payment starts. It was only ever
       cleared on dismissal, so opening checkout again and cancelling brought
       back a toast describing a payment from several minutes earlier. */
    setLastPayment(null);
    setInvoicesForPayment(invoices);
    setPayModalOpen(true);
  };

  const openPaymentModalFromToolbar = () => {
    beginPayment(
      allInvoices.filter(
        (invoice) => selectedIds.includes(invoice.id) && !isInvoicePaidOrSettling(invoice.status),
      ),
    );
  };

  const dashboardCards = useMemo(() => getInvoiceDashboardCards(allInvoices), [allInvoices]);
  const statusSegmentStats = useMemo(() => getInvoiceStatusSegmentStats(allInvoices), [allInvoices]);
  const isBoardLayout = statsLayout === 'board';
  const pendingInvoices = useMemo(() => getPendingInvoices(allInvoices), [allInvoices]);
  const openPaymentModalForInvoice = (invoice) => {
    if (isInvoicePaidOrSettling(invoice.status)) return;
    beginPayment([invoice]);
  };

  const dateRange = useMemo(() => getReportDateRange(week), [week]);

  useEffect(() => {
    setPage(0);
  }, [query, site, status, week]);

  const filteredInvoices = useMemo(() => {
    let rows = [...allInvoices];

    if (query.trim()) {
      const normalized = query.trim().toLowerCase();
      rows = rows.filter(
        (invoice) =>
          invoice.invoiceNumber.toLowerCase().includes(normalized) ||
          invoice.site.toLowerCase().includes(normalized) ||
          (invoice.company ?? '').toLowerCase().includes(normalized) ||
          invoice.amount.toLowerCase().includes(normalized) ||
          invoice.status.toLowerCase().includes(normalized) ||
          invoice.contract.toLowerCase().includes(normalized) ||
          invoice.dueDate.toLowerCase().includes(normalized) ||
          (invoice.billingFrequency ?? '').toLowerCase().includes(normalized) ||
          (invoice.payMode ?? '').toLowerCase().includes(normalized) ||
          (invoice.paymentFailureReason ?? '').toLowerCase().includes(normalized),
      );
    }

    if (site.length > 0) {
      rows = rows.filter((invoice) => site.includes(invoice.site));
    }

    if (!isAllStatusesFilter(status)) {
      rows = rows.filter((invoice) => invoice.status === status);
    }

    if (dateRange) {
      rows = rows.filter((invoice) => isInvoiceDueInRange(invoice, dateRange));
    }

    rows.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (sortField === 'dueDate') {
        aVal = parseInvoiceDate(aVal)?.getTime() ?? 0;
        bVal = parseInvoiceDate(bVal)?.getTime() ?? 0;
      }

      /* Amounts are strings like "$4,250.00", so comparing them directly sorts
         them as text — "$980.00" lands above "$4,250.00" because "9" beats "4". */
      if (sortField === 'amount') {
        aVal = parseInvoiceAmount(aVal);
        bVal = parseInvoiceAmount(bVal);
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return rows;
  }, [allInvoices, query, site, status, dateRange, sortField, sortDirection]);

  const dateRangeLabel = formatDateRange(dateRange ?? getInvoicesSpan(allInvoices));

  const pagedInvoices = filteredInvoices.slice(page * ROWS_PER_PAGE, page * ROWS_PER_PAGE + ROWS_PER_PAGE);
  const total = filteredInvoices.length;
  const from = total === 0 ? 0 : page * ROWS_PER_PAGE + 1;
  const to = Math.min((page + 1) * ROWS_PER_PAGE, total);
  const canPrev = page > 0;
  const canNext = (page + 1) * ROWS_PER_PAGE < total;

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleToggleRow = (invoiceId) => {
    setSelectedIds((prev) =>
      prev.includes(invoiceId) ? prev.filter((id) => id !== invoiceId) : [...prev, invoiceId],
    );
  };

  const handleToggleAll = (checked) => {
    const pageIds = pagedInvoices
      .filter((invoice) => !isInvoicePaidOrSettling(invoice.status))
      .map((invoice) => invoice.id);
    setSelectedIds((prev) => {
      if (checked) {
        return [...new Set([...prev, ...pageIds])];
      }
      return prev.filter((id) => !pageIds.includes(id));
    });
  };

  return (
    <PortalShell activeNav="invoice-payment" mainSx={{ px: 0, pt: 0 }}>
      <Stack spacing={2.5} sx={{ width: '100%' }}>
        <Box sx={{ width: '100%' }}>
          {isBoardLayout ? (
            <InvoiceStatsRow cards={dashboardCards} stackedLayout />
          ) : (
            <InvoiceStatsSegmentRow
              segments={statusSegmentStats.segments}
              activeStatus={isAllStatusesFilter(status) ? '' : status}
              onSelectStatus={(label) => setStatus(label || ALL_STATUS_FILTER)}
            />
          )}
        </Box>

        <Box sx={{ px: '32px', width: '100%', boxSizing: 'border-box' }}>
          <InvoicesToolbar
            query={query}
            onQueryChange={setQuery}
            site={site}
            onSiteChange={setSite}
            status={status}
            onStatusChange={setStatus}
            week={week}
            onWeekChange={setWeek}
            dateRangeLabel={dateRangeLabel}
            dateRange={dateRange ?? getInvoicesSpan(allInvoices)}
            showPayNow={!isAdmin && selectedIds.length > 0}
            allowPayNow={!isAdmin}
            onPayNow={openPaymentModalFromToolbar}
          />
        </Box>

        <Box
          sx={{
            width: '100%',
            px: '32px',
            pt: 0.5,
            maxHeight: isBoardLayout ? 'none' : 'calc(100vh - 280px)',
            overflowY: isBoardLayout ? 'visible' : 'auto',
            overflowX: 'hidden',
            boxSizing: 'border-box',
          }}
        >
              {filteredInvoices.length === 0 ? (
                <EmptyState
                  title="No invoices found"
                  description="Try adjusting your search or filters."
                />
              ) : isBoardLayout ? (
                <InvoiceBoardList
                  invoices={filteredInvoices}
                  selectedIds={selectedIds}
                  onToggleRow={handleToggleRow}
                  onViewInvoice={openInvoicePreview}
                />
              ) : (
                <>
                  <InvoicesTable
                    invoices={pagedInvoices}
                    sortField={sortField}
                    sortDirection={sortDirection}
                    onSort={handleSort}
                    selectedIds={selectedIds}
                    onToggleRow={handleToggleRow}
                    onToggleAll={handleToggleAll}
                    onViewInvoice={openInvoicePreview}
                    onPayInvoice={isAdmin ? undefined : openPaymentModalForInvoice}
                    showRowSelection={!isAdmin}
                  />

                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="flex-end"
                    spacing={1.25}
                    sx={{ pt: 2, boxSizing: 'border-box' }}
                  >
                    <Typography variant="body2" sx={{ color: theme.palette.textSecondary2, fontSize: 14 }}>
                      {from}-{to} of {total}
                    </Typography>
                    <IconButton
                      size="small"
                      disabled={!canPrev}
                      onClick={() => setPage((p) => p - 1)}
                      sx={{
                        border: `1px solid ${theme.palette.borderSubtle2}`,
                        borderRadius: '50%',
                        width: 32,
                        height: 32,
                        color: theme.palette.textSecondary2,
                        '&.Mui-disabled': { opacity: 0.4 },
                      }}
                    >
                      <ChevronLeftIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                    <IconButton
                      size="small"
                      disabled={!canNext}
                      onClick={() => setPage((p) => p + 1)}
                      sx={{
                        border: `1px solid ${theme.palette.borderSubtle2}`,
                        borderRadius: '50%',
                        width: 32,
                        height: 32,
                        color: theme.palette.textSecondary2,
                        '&.Mui-disabled': { opacity: 0.4 },
                      }}
                    >
                      <ChevronRightIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Stack>
                </>
              )}
        </Box>
      </Stack>

      <PaymentMethodModal
        open={payModalOpen}
        onClose={() => setPayModalOpen(false)}
        invoices={invoicesForPayment}
        onInvoicesChange={setInvoicesForPayment}
        defaultTypeId={defaultMethod?.typeId}
        savedMethods={methods}
        defaultMethodId={defaultMethodId}
        onPayNow={(payload) => {
          payAtCheckout(payload);
        }}
        onPaymentComplete={({ invoiceIds } = {}) => {
          const ids = invoiceIds?.length
            ? invoiceIds
            : invoicesForPayment.map((invoice) => invoice.id);
          const settling = beginInvoiceSettlement(ids);
          if (settling.length) {
            setLastPayment({
              amountLabel: formatInvoiceTotal(sumInvoiceAmounts(settling)),
              invoiceCount: settling.length,
            });
          }
          setPayModalOpen(false);
          setSelectedIds([]);
        }}
      />
      <InvoicePreviewDrawer
        open={previewDrawerOpen}
        invoice={previewInvoice}
        onClose={closeInvoicePreview}
        onPayNow={
          isAdmin
            ? undefined
            : (invoice) => {
                closeInvoicePreview();
                openPaymentModalForInvoice(invoice);
              }
        }
      />

      <PaymentConfirmationToast
        open={Boolean(lastPayment) && !payModalOpen}
        amountLabel={lastPayment?.amountLabel}
        invoiceCount={lastPayment?.invoiceCount ?? 0}
        onClose={() => setLastPayment(null)}
      />
    </PortalShell>
  );
}
