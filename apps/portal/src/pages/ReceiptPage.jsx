import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { useSearchParams } from 'react-router-dom';
import { Tab, Tabs } from '../components/design-system';
import { ReceiptConfirmation } from '../components/receipt/ReceiptConfirmation';
import { ReceiptInvoice } from '../components/receipt/ReceiptInvoice';
import { MINT_BACKDROP } from '../components/receipt/receiptBrand';
import { receiptInvoiceMock, receiptMock } from '../data/receiptMock';

const VIEWS = [
  { id: 'confirmation', label: 'Confirmation' },
  { id: 'invoice', label: 'Invoice' },
];

export function ReceiptPage({ receipt = receiptMock, invoice = receiptInvoiceMock }) {
  const theme = useTheme();
  /* The tab lives in the URL so each view can be linked to and survives a refresh. */
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get('view') === 'invoice' ? 'invoice' : 'confirmation';

  return (
    <Box
      component="main"
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        color: theme.palette.textPrimary,
        backgroundColor: MINT_BACKDROP,
      }}
    >
      <Tabs
        value={view}
        onChange={(_, next) => setSearchParams(next === 'invoice' ? { view: next } : {}, { replace: true })}
        aria-label="Receipt view"
        sx={{
          alignSelf: 'center',
          my: '24px',
          p: '4px',
          minHeight: 0,
          borderRadius: '12px',
          border: `1px solid ${theme.palette.borderSubtle1}`,
          backgroundColor: theme.palette.surfaceWhite,
          '& .MuiTabs-flexContainer': { gap: '4px' },
          '& .MuiTabs-indicator': { display: 'none' },
          '& .MuiTab-root': {
            minHeight: 36,
            minWidth: 'auto',
            px: 2,
            py: 0.5,
            textTransform: 'none',
            fontSize: 14,
            fontWeight: 500,
            color: theme.palette.textSecondary2,
            borderRadius: '8px',
          },
          '& .MuiTab-root.Mui-selected': {
            color: theme.palette.textBrandOnSubtle,
            backgroundColor: theme.palette.surfaceBrandSubtle,
          },
          '& .MuiTab-root.Mui-focusVisible': {
            outline: `2px solid ${theme.palette.textBrandOnSubtle}`,
            outlineOffset: -2,
          },
        }}
      >
        {VIEWS.map(({ id, label }) => (
          <Tab
            key={id}
            value={id}
            label={label}
            id={`receipt-tab-${id}`}
            aria-controls={id === view ? `receipt-panel-${id}` : undefined}
            disableRipple
          />
        ))}
      </Tabs>

      <Box
        role="tabpanel"
        id={`receipt-panel-${view}`}
        aria-labelledby={`receipt-tab-${view}`}
        sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        {view === 'invoice' ? <ReceiptInvoice invoice={invoice} /> : <ReceiptConfirmation receipt={receipt} />}
      </Box>
    </Box>
  );
}
