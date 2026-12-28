import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PortalShell } from '../components/PortalShell';
import { FilterMultiSelect } from '../components/FilterMultiSelect';
import { DemoControls } from '../components/DemoControls';
import { PaymentConfirmationToast } from '../components/PaymentConfirmationToast';
import { InvoicePreviewDrawer } from '../components/InvoicePreviewDrawer';
import { PaymentMethodModal } from '../components/PaymentMethodModal';
import { GridRow, PAGE_GUTTER } from '../components/dashboard/DashboardGrid';
import { PlanCard } from '../components/dashboard/PlanCard';
import { OutstandingPanelB } from '../components/dashboardB/OutstandingPanelB';
import { ComingUpPanel, PayingWithPanel } from '../components/dashboardB/RightColumnB';
import { ReportsPanel } from '../components/dashboard/ReportsPanel';
import { LayoutSwitch } from '../components/dashboard/LayoutSwitch';
import { useAuth } from '../auth/AuthContext';
import { usePortalView } from '../context/PortalViewContext';
import { useInvoices } from '../context/InvoicesContext';
import { usePaymentMethods } from '../context/PaymentMethodsContext';
import { useReports } from '../context/ReportsContext';
import { downloadReport } from '../data/reportFilters';
import { formatInvoiceTotal, invoiceSiteFilterOptions, sumInvoiceAmounts } from '../data/mockInvoices';
import { getLastPayment, getMoneyTotals, getUnpaidInvoicesSorted } from '../data/dashboardMetrics';
import { getContractSummary, getSubscription } from '../data/subscriptionMock';

/**
 * Newest first, full stop. The panel is about recency, so "new" is a badge on a
 * report rather than a reason to lift it above a more recent one; source order
 * only breaks ties between unparseable dates.
 */
function getRecentReports(reports, limit = 4) {
  return reports
    .map((report, index) => ({ report, index, time: Date.parse(report.date) }))
    .sort((a, b) => {
      if (Number.isNaN(a.time) || Number.isNaN(b.time)) return a.index - b.index;
      return b.time - a.time;
    })
    .slice(0, limit)
    .map((entry) => entry.report);
}

/**
 * Layout B: the dashboard redesign. Started as an exact copy of Layout A
 * (DashboardPage) minus the 1–5 paid-up layout tabs, so the two can diverge.
 */
export function DashboardPageB() {
  const theme = useTheme();
  const navigate = useNavigate();
  const { session } = useAuth();
  const { isAdmin } = usePortalView();
  const canPay = !isAdmin;
  const canManagePaymentMethods = !isAdmin;
  const { defaultMethod, defaultMethodId, methods, setDefaultPaymentMethod, payAtCheckout, syncFromStorage } =
    usePaymentMethods();
  const { invoices: allInvoices, beginInvoiceSettlement } = useInvoices();
  const { reports: allReports, newCount: unreadReports } = useReports();
  const [site, setSite] = useState([]);
  /* Demo-only: lets whoever is presenting flip the Outstanding panel to its
     empty state on demand, without needing to clear real invoice data. The
     control for it lives in [DemoControls], out of the product's own chrome. */
  const [demoShowEmptyOutstanding, setDemoShowEmptyOutstanding] = useState(false);
  /* Demo-only: which of the paid-up layouts the empty Outstanding panel uses. */
  /* Layout B keeps one paid-up design (the list) instead of five to pick from. */
  const emptyVariant = 'upNext';
  /* Demo only: pretend the saved card runs out before the next Auto Pay run. */
  const [demoCardExpiring, setDemoCardExpiring] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const effectiveMethod =
    demoCardExpiring && defaultMethod
      ? { ...defaultMethod, details: { ...defaultMethod.details, expiryMonth: '12', expiryYear: '2026' } }
      : defaultMethod;
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [invoicesForPayment, setInvoicesForPayment] = useState([]);
  /** Survives the dialog closing, which is the point of it. */
  const [lastPayment, setLastPayment] = useState(null);

  const scopedSite = site.length === 1 ? site[0] : null;

  const subscription = useMemo(() => (scopedSite ? getSubscription(scopedSite) : null), [scopedSite]);
  const contractSummary = useMemo(
    () => (scopedSite && subscription ? getContractSummary(scopedSite, subscription) : null),
    [scopedSite, subscription],
  );

  const scopedInvoices = useMemo(
    () => (site.length > 0 ? allInvoices.filter((invoice) => site.includes(invoice.site)) : allInvoices),
    [allInvoices, site],
  );
  const scopedReports = useMemo(
    () => (site.length > 0 ? allReports.filter((report) => site.includes(report.site)) : allReports),
    [allReports, site],
  );

  const totals = useMemo(() => getMoneyTotals(scopedInvoices), [scopedInvoices]);
  const unpaidInvoices = useMemo(() => getUnpaidInvoicesSorted(scopedInvoices), [scopedInvoices]);
  const outstandingTotals = demoShowEmptyOutstanding ? { outstanding: 0, overdue: 0, pending: 0 } : totals;
  const outstandingInvoices = demoShowEmptyOutstanding ? [] : unpaidInvoices;
  /* Named for what it is, to keep it clear of `lastPayment` above — that one is
     the toast's transient copy, this one is derived from the invoices and is
     what the empty state reports. */
  const realLastSettlement = useMemo(() => getLastPayment(scopedInvoices), [scopedInvoices]);
  /* The demo toggle empties the panel without a payment having happened, so
     stand in a "just paid everything" batch for the layouts that report it. */
  const lastSettlement = useMemo(() => {
    if (realLastSettlement || !demoShowEmptyOutstanding || unpaidInvoices.length === 0) return realLastSettlement;
    return {
      paidAt: new Date().toISOString(),
      count: unpaidInvoices.length,
      invoices: unpaidInvoices,
      /* Sum the batch itself: totals.outstanding leaves out failed payments. */
      amount: sumInvoiceAmounts(unpaidInvoices),
    };
  }, [realLastSettlement, demoShowEmptyOutstanding, unpaidInvoices]);
  const recentReports = useMemo(() => getRecentReports(scopedReports, 3), [scopedReports]);
  /* Scoped like everything else on this dashboard: with a site selected the
     count must describe that site, not the estate. */
  const newReports =
    site.length > 0 ? scopedReports.filter((report) => report.isNew).length : unreadReports;

  const firstName = (session?.name ?? 'there').split(' ')[0];
  const goToPayments = () => navigate('/invoice-payment');
  const goToReports = () => navigate('/reports');
  /* Hands the specific report over to the Reports page, which owns the drawer
     and the read state — the dashboard tile shouldn't grow a second copy of
     either just to open one report. */
  const openReport = (report) => navigate(`/reports?report=${encodeURIComponent(report.id)}`);

  /** "Pay all" and each row's "Pay" go straight to checkout, not the invoice
   *  list — the dashboard already told them what's owed, so tapping Pay
   *  shouldn't be a detour back through the table to find it again. */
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

  return (
    <PortalShell
      activeNav="dashboard"
      mainSx={{ px: 0, pt: 0, pb: 0 }}
      /* Review aid: A/B flips between the current dashboard and this one. */
      headerExtra={<LayoutSwitch value="B" />}
    >
      {/* Greeting band — full-bleed, padding lives inside. */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          px: PAGE_GUTTER,
          py: '24px',
          borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{ fontSize: 22, fontWeight: 700, lineHeight: '30px', color: theme.palette.textPrimary }}
          >
            Hi {firstName}, Welcome Back 👋
          </Typography>
          <Typography sx={{ mt: 0.25, fontSize: 14, color: theme.palette.textSecondary2 }}>
            Here's what needs your attention today.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              border: `1px solid ${theme.palette.borderSubtle1}`,
              borderRadius: '8px',
              backgroundColor: theme.palette.surfaceWhite,
            }}
          >
            <FilterMultiSelect
              label="Properties"
              value={site}
              onChange={setSite}
              options={invoiceSiteFilterOptions}
              searchable
              searchPlaceholder="Search properties"
            />
          </Box>
        </Box>
      </Box>

      {scopedSite && subscription ? (
        <PlanCard
          subscription={subscription}
          contractSummary={contractSummary}
          paymentMethod={defaultMethod?.subtitle}
          onManage={canManagePaymentMethods ? () => navigate('/settings/payment-methods') : undefined}
        />
      ) : null}

      {/* Layout B: Outstanding grouped by urgency on the left; on the right,
          the one line about how bills get paid, what happens next, and the
          visit reports that prove the work. */}
      <GridRow last>
        <OutstandingPanelB
          invoices={outstandingInvoices}
          totalBilled={totals.totalBilled}
          site={site}
          lastPayment={lastSettlement}
          paidInvoices={scopedInvoices.filter((invoice) => invoice.status === 'Paid')}
          paymentMethod={effectiveMethod}
          onPay={canPay ? beginPayment : undefined}
          onPayAll={canPay ? beginPayment : undefined}
          onViewAll={goToPayments}
          onOpenInvoice={setPreviewInvoice}
          onManageAutopay={canManagePaymentMethods ? () => navigate('/settings/payment-methods') : undefined}
        />

        <Box sx={{ flex: { xs: '1 1 auto', md: '1 1 0' }, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <PayingWithPanel
            method={effectiveMethod}
            site={site}
            onManage={canManagePaymentMethods ? () => navigate('/settings/payment-methods') : undefined}
            sx={{ flex: '0 0 auto', borderBottom: `1px solid ${theme.palette.borderSubtle1}` }}
          />
          <ComingUpPanel
            site={site}
            sx={{ flex: '0 0 auto', borderBottom: `1px solid ${theme.palette.borderSubtle1}` }}
          />
          <ReportsPanel
            last
            compact
            reports={recentReports}
            newCount={newReports}
            onViewAll={goToReports}
            onOpen={openReport}
            onDownload={downloadReport}
          />
        </Box>
      </GridRow>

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
        }}
      />

      <DemoControls
        items={[
          {
            id: 'empty-outstanding',
            label: 'Empty state',
            hint: 'Show Outstanding with nothing due',
            checked: demoShowEmptyOutstanding,
            onChange: setDemoShowEmptyOutstanding,
          },
          {
            id: 'card-expiring',
            label: 'Card expiring',
            hint: 'Saved card expires before the next Auto Pay charge',
            checked: demoCardExpiring,
            onChange: setDemoCardExpiring,
          },
        ]}
      />

      <InvoicePreviewDrawer
        open={Boolean(previewInvoice)}
        invoice={previewInvoice}
        onClose={() => setPreviewInvoice(null)}
        onPayNow={
          canPay
            ? (invoice) => {
                setPreviewInvoice(null);
                beginPayment([invoice]);
              }
            : undefined
        }
      />

      <PaymentConfirmationToast
        open={Boolean(lastPayment) && !payModalOpen}
        amountLabel={lastPayment?.amountLabel}
        invoiceCount={lastPayment?.invoiceCount ?? 0}
        onClose={() => setLastPayment(null)}
        onViewInvoices={goToPayments}
      />
    </PortalShell>
  );
}
