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
import { FilterMixPanel } from '../components/dashboard/FilterMixPanel';
import { PaymentMethodPanel } from '../components/dashboard/PaymentMethodPanel';
import { OutstandingPanel } from '../components/dashboard/OutstandingPanel';
import { ReportsPanel } from '../components/dashboard/ReportsPanel';
import { PAID_UP_VARIANTS } from '../components/dashboard/PaidUpVariants';
import { LayoutTabs } from '../components/dashboard/OutstandingPanel';
import { LayoutSwitch } from '../components/dashboard/LayoutSwitch';
import Stack from '@mui/material/Stack';
import { useAuth } from '../auth/AuthContext';
import { usePortalView } from '../context/PortalViewContext';
import { useInvoices } from '../context/InvoicesContext';
import { usePaymentMethods } from '../context/PaymentMethodsContext';
import { useReports } from '../context/ReportsContext';
import { downloadReport } from '../data/reportFilters';
import { formatInvoiceTotal, invoiceSiteFilterOptions, sumInvoiceAmounts } from '../data/mockInvoices';
import { getLastPayment, getMoneyTotals, getUnpaidInvoicesSorted } from '../data/dashboardMetrics';
import { getFilterMix } from '../data/filterUsage';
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

export function DashboardPage() {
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
  const [emptyVariant, setEmptyVariant] = useState('upNext');
  /* Demo only: pretend the saved card runs out before the next Auto Pay run. */
  const [demoCardExpiring, setDemoCardExpiring] = useState(false);
  const [previewInvoice, setPreviewInvoice] = useState(null);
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
      amount: totals.outstanding,
    };
  }, [realLastSettlement, demoShowEmptyOutstanding, unpaidInvoices, totals.outstanding]);
  const filterMix = useMemo(() => getFilterMix(site), [site]);
  const recentReports = useMemo(() => getRecentReports(scopedReports, 1), [scopedReports]);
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
  const payAllOutstanding = () => beginPayment(outstandingInvoices);

  return (
    <PortalShell
      activeNav="dashboard"
      mainSx={{ px: 0, pt: 0, pb: 0 }}
      /* Review aids: A/B flips the whole dashboard; 1–5 flips Outstanding
         between the paid-up layouts (clicking the active number again returns
         to the live invoices). */
      headerExtra={
        <Stack direction="row" alignItems="center" spacing={1}>
          <LayoutSwitch value="A" />
          <LayoutTabs
            value={demoShowEmptyOutstanding ? emptyVariant : null}
            onChange={(value) => {
              if (value) setEmptyVariant(value);
              setDemoShowEmptyOutstanding(Boolean(value));
            }}
          />
        </Stack>
      }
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

      {/* Two columns, not two bands: the money is one continuous surface, so it
          runs the full height beside a stack of the three supporting panels. */}
      <GridRow last>
        <OutstandingPanel
          flex={1.7}
          totals={outstandingTotals}
          invoices={outstandingInvoices}
          site={site}
          lastPayment={lastSettlement}
          onViewAll={goToPayments}
          onPay={canPay ? (invoice) => beginPayment([invoice]) : undefined}
          onPayAll={canPay ? payAllOutstanding : undefined}
          onGoToPayments={goToPayments}
          emptyVariant={emptyVariant}
          paidInvoices={scopedInvoices.filter((invoice) => invoice.status === 'Paid')}
          paymentMethod={
            demoCardExpiring && defaultMethod
              ? { ...defaultMethod, details: { ...defaultMethod.details, expiryMonth: '12', expiryYear: '2026' } }
              : defaultMethod
          }
          onOpenInvoice={setPreviewInvoice}
          onManageAutopay={canManagePaymentMethods ? () => navigate('/settings/payment-methods') : undefined}
          onSelectSite={(name) => setSite([name])}
        />

        <Box sx={{ flex: { xs: '1 1 auto', md: '1 1 0' }, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {/* GridCell's `flex: 1 1 0` is meant for dividing a row into columns.
              In this column it becomes vertical stretch, so the three panels
              were splitting whatever height the Outstanding list dictated —
              which left a list of bars with 51px of nothing under the last one,
              reading as a row that failed to render. The first two panels hug
              their content; the slack collects once, at the foot of the column,
              inside Reports, where trailing space reads as room for more. */}
          <PaymentMethodPanel
            last
            method={defaultMethod}
            methods={methods}
            onSelectMethod={setDefaultPaymentMethod}
            allowManage={canManagePaymentMethods}
            onManage={canManagePaymentMethods ? () => navigate('/settings/payment-methods') : undefined}
            sx={{ flex: '0 0 auto', borderBottom: `1px solid ${theme.palette.borderSubtle1}` }}
          />
          <FilterMixPanel
            last
            mix={filterMix}
            visits={subscription?.servicesCount ?? null}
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
            id: 'empty-variant',
            type: 'choice',
            label: 'Empty state layout',
            value: emptyVariant,
            options: PAID_UP_VARIANTS,
            onChange: (value) => {
              setEmptyVariant(value);
              setDemoShowEmptyOutstanding(true);
            },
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
