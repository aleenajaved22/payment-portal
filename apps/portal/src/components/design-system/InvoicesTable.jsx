import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ReplayIcon from '@mui/icons-material/Replay';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Typography from '@mui/material/Typography';
import { useRef, useState } from 'react';
import { alpha, lighten, useTheme } from '@mui/material/styles';
import { Button } from '@signal/ui';
import { Checkbox } from './Checkbox';
import { ContractChip } from './ContractChip';
import { InvoiceStatusChip } from './InvoiceStatusChip';
import { ContractPreviewModal } from '../ContractPreviewModal';
import {
  INVOICE_OVERDUE_ORANGE,
  INVOICE_PAID_DOT,
  INVOICE_PAID_HALO,
  INVOICE_PAYMENT_FAILED_RED,
} from '../../data/invoiceStatusColors';
import { formatInvoiceDueDate } from '../../data/mockInvoices';

/** "Recurring • Quarterly" — the frequency after the dot sits back in a lighter grey. */
function BillingFrequencyText({ value }) {
  const theme = useTheme();
  if (!value) return '—';
  const [trigger, cadence] = value.split(' • ');
  return (
    <>
      {trigger}
      {cadence ? (
        <Box component="span" sx={{ color: theme.palette.textSecondary3 }}>
          {` • ${cadence}`}
        </Box>
      ) : null}
    </>
  );
}

export function InvoicesTable({
  invoices,
  sortField,
  sortDirection,
  onSort,
  selectedIds = [],
  onToggleRow,
  onToggleAll,
  onViewInvoice,
  onPayInvoice,
  showRowSelection = true,
}) {
  const theme = useTheme();
  const [contractPreview, setContractPreview] = useState(null);
  const rowHoverBackground = alpha(theme.palette.textPrimary, 0.02);
  /** Sticky cells must stay opaque on hover so scrolled columns don’t show through. */
  const stickyRowHoverBackground = lighten(theme.palette.surfaceGreySubtle, 0.25);
  const cellPaddingX = '24px';
  const bodyCellPy = 2;
  const checkboxColumnWidth = 64;
  const stickyInvoiceLeft = showRowSelection ? checkboxColumnWidth : 0;
  const invoiceColumnWidth = 154;
  const siteColumnMinWidth = 182;
  const scrollColumnMinWidth = 154;
  const contractColumnMinWidth = 200;
  const statusColumnMinWidth = 220;
  const paymentTypeColumnWidth = 168;
  const billingFrequencyColumnWidth = 212;
  const tableMinWidth =
    (showRowSelection ? checkboxColumnWidth : 0) +
    invoiceColumnWidth +
    siteColumnMinWidth +
    scrollColumnMinWidth +
    contractColumnMinWidth +
    scrollColumnMinWidth * 2 +
    statusColumnMinWidth +
    paymentTypeColumnWidth +
    billingFrequencyColumnWidth;

  const invoiceColumnSx = {
    width: invoiceColumnWidth,
    minWidth: invoiceColumnWidth,
    maxWidth: invoiceColumnWidth,
    boxSizing: 'border-box',
  };

  const siteColumnSx = {
    width: siteColumnMinWidth,
    minWidth: siteColumnMinWidth,
    maxWidth: siteColumnMinWidth,
    boxSizing: 'border-box',
    overflow: 'hidden',
  };

  const scrollColumnSx = {
    width: scrollColumnMinWidth,
    minWidth: scrollColumnMinWidth,
    maxWidth: scrollColumnMinWidth,
    boxSizing: 'border-box',
  };

  const amountCellSx = {
    ...scrollColumnSx,
    whiteSpace: 'nowrap',
  };

  const paymentTypeCellSx = {
    width: paymentTypeColumnWidth,
    minWidth: paymentTypeColumnWidth,
    maxWidth: paymentTypeColumnWidth,
    boxSizing: 'border-box',
    whiteSpace: 'nowrap',
  };

  const statusCellSx = {
    width: statusColumnMinWidth,
    minWidth: statusColumnMinWidth,
    maxWidth: statusColumnMinWidth,
    boxSizing: 'border-box',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
  };

  const billingFrequencyCellSx = {
    width: billingFrequencyColumnWidth,
    minWidth: billingFrequencyColumnWidth,
    maxWidth: billingFrequencyColumnWidth,
    boxSizing: 'border-box',
    whiteSpace: 'nowrap',
  };

  const contractColumnSx = {
    width: contractColumnMinWidth,
    minWidth: contractColumnMinWidth,
    maxWidth: contractColumnMinWidth,
    boxSizing: 'border-box',
    overflow: 'hidden',
  };

  const clipBodyCellSx = {
    overflow: 'hidden',
    maxWidth: '100%',
  };

  /** Keeps scrollable middle columns inside col widths (incl. row hover). */
  const centralScrollCellClipSx = {
    overflow: 'hidden',
    maxWidth: 0,
    position: 'relative',
    zIndex: 0,
  };

  const chipClipBoxSx = {
    minWidth: 0,
    maxWidth: '100%',
    overflow: 'hidden',
    '& .MuiChip-root': {
      maxWidth: '100%',
    },
    '& .MuiChip-label': {
      display: 'block',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    },
  };

  const isInvoiceSelectable = (invoice) =>
    invoice.status !== 'Paid' && invoice.status !== 'Payment in progress';
  const selectableInvoices = invoices.filter(isInvoiceSelectable);
  const allSelected =
    selectableInvoices.length > 0 &&
    selectableInvoices.every((invoice) => selectedIds.includes(invoice.id));
  const someSelected =
    selectableInvoices.some((invoice) => selectedIds.includes(invoice.id)) && !allSelected;

  const headerCellSx = {
    fontWeight: 500,
    fontSize: 13,
    color: theme.palette.textSecondary3,
    borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
    py: 1.25,
    px: cellPaddingX,
    backgroundColor: theme.palette.surfaceWhite,
  };

  const sortLabelSx = {
    color: `${theme.palette.textSecondary3} !important`,
    maxWidth: '100%',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    '& .MuiTableSortLabel-icon': {
      color: `${theme.palette.textSecondary3} !important`,
      opacity: 1,
      fontSize: 16,
    },
  };

  const checkboxHeaderCellSx = {
    ...headerCellSx,
    pl: cellPaddingX,
    pr: cellPaddingX,
    width: checkboxColumnWidth,
    minWidth: checkboxColumnWidth,
    maxWidth: checkboxColumnWidth,
    boxSizing: 'border-box',
  };

  const checkboxBodyCellSx = {
    pl: cellPaddingX,
    pr: cellPaddingX,
    py: bodyCellPy,
    width: checkboxColumnWidth,
    minWidth: checkboxColumnWidth,
    maxWidth: checkboxColumnWidth,
    boxSizing: 'border-box',
    borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
  };

  const checkboxSx = {
    p: 0,
    width: 18,
    height: 18,
    color: theme.palette.textDisabled,
    '& .MuiSvgIcon-root': {
      fontSize: 18,
    },
    '&.Mui-checked': {
      color: theme.palette.primary.main,
    },
    '&.Mui-disabled': {
      color: theme.palette.action.disabled,
    },
  };

  const primaryCellTextSx = {
    color: theme.palette.textPrimary,
    fontWeight: 500,
    fontSize: 14,
    lineHeight: 1.43,
    m: 0,
  };

  const secondaryCellTextSx = {
    color: theme.palette.textSecondary2,
    fontWeight: 400,
    fontSize: 14,
    lineHeight: 1.43,
    m: 0,
  };

  const stickyInvoiceDividerSx = {
    boxShadow: '4px 0 10px -2px rgba(16, 24, 40, 0.1)',
    /* Border on a pseudo-element stays visible when middle columns scroll underneath. */
    '&::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      width: '1px',
      backgroundColor: theme.palette.borderSubtle1,
      pointerEvents: 'none',
      zIndex: 2,
    },
  };

  const stickyCheckboxHeaderSx = {
    ...checkboxHeaderCellSx,
    position: 'sticky',
    left: 0,
    zIndex: 5,
    backgroundColor: theme.palette.surfaceWhite,
  };

  const stickyCheckboxBodySx = {
    ...checkboxBodyCellSx,
    position: 'sticky',
    left: 0,
    zIndex: 8,
    overflow: 'hidden',
    backgroundColor: theme.palette.surfaceWhite,
    'tbody tr:hover &': {
      backgroundColor: stickyRowHoverBackground,
    },
  };

  const stickyInvoiceHeaderSx = {
    ...headerCellSx,
    ...invoiceColumnSx,
    position: 'sticky',
    left: stickyInvoiceLeft,
    zIndex: 10,
    ...stickyInvoiceDividerSx,
  };

  const stickyInvoiceBodySx = {
    ...invoiceColumnSx,
    position: 'sticky',
    left: stickyInvoiceLeft,
    zIndex: 9,
    overflow: 'hidden',
    px: cellPaddingX,
    py: bodyCellPy,
    borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
    backgroundColor: theme.palette.surfaceWhite,
    ...stickyInvoiceDividerSx,
    'tbody tr:hover &': {
      backgroundColor: stickyRowHoverBackground,
    },
  };

  const isPayableInvoice = (invoice) =>
    invoice.status === 'Pending' || invoice.status === 'Overdue' || invoice.status === 'Payment Failed';

  const hostRef = useRef(null);
  const payAnchorRef = useRef(null);
  const hoverRowRef = useRef(null);
  const [hoverPay, setHoverPay] = useState(null);
  const payNowSlotWidth = 76;
  const retryPaymentSlotWidth = 72;

  const actionReserve = (invoice) =>
    (invoice.status === 'Payment Failed' ? retryPaymentSlotWidth : payNowSlotWidth) + 28;

  const clearPayFit = (rowEl) => {
    rowEl?.querySelectorAll('.invoice-pay-fit').forEach((el) => {
      el.style.removeProperty('max-width');
    });
  };

  const fitPayText = (rowEl, hostRect, reserve) => {
    const plateLeft = hostRect.right - reserve;
    rowEl.querySelectorAll('.invoice-pay-fit').forEach((el) => {
      const cell = el.closest('td');
      if (!cell) return;
      const cellRect = cell.getBoundingClientRect();
      if (cellRect.right <= plateLeft) {
        el.style.removeProperty('max-width');
        return;
      }
      const padLeft = Number.parseFloat(getComputedStyle(cell).paddingLeft) || 0;
      const available = Math.floor(plateLeft - (cellRect.left + padLeft) - 8);
      el.style.maxWidth = `${Math.max(available, 0)}px`;
    });
  };

  const syncRowPay = (rowEl, invoice) => {
    clearPayFit(hoverRowRef.current);
    if (!onPayInvoice || !isPayableInvoice(invoice) || !hostRef.current) {
      hoverRowRef.current = null;
      setHoverPay(null);
      return;
    }
    const hostRect = hostRef.current.getBoundingClientRect();
    const rowRect = rowEl.getBoundingClientRect();
    const reserve = actionReserve(invoice);
    hoverRowRef.current = rowEl;
    fitPayText(rowEl, hostRect, reserve);
    setHoverPay({
      invoice,
      top: rowRect.top - hostRect.top,
      height: rowRect.height,
      reserve,
    });
  };

  const hideRowPay = (event) => {
    const next = event?.relatedTarget;
    if (next instanceof Node && (payAnchorRef.current?.contains(next) || hoverRowRef.current?.contains(next))) {
      return;
    }
    clearPayFit(hoverRowRef.current);
    hoverRowRef.current = null;
    setHoverPay(null);
  };

  return (
    <>
    <Box ref={hostRef} sx={{ position: 'relative' }} onMouseLeave={hideRowPay}>
    <TableContainer
      sx={{
        overflowX: 'auto',
        overflowY: 'visible',
        width: '100%',
        maxWidth: '100%',
        backgroundColor: theme.palette.surfaceWhite,
        WebkitOverflowScrolling: 'touch',
        isolation: 'isolate',
      }}
      onScroll={() => {
        if (hoverRowRef.current) hideRowPay();
      }}
    >
      <Table sx={{ tableLayout: 'fixed', width: '100%', minWidth: tableMinWidth }}>
        <colgroup>
          {showRowSelection ? <col style={{ width: checkboxColumnWidth }} /> : null}
          <col style={{ width: invoiceColumnWidth }} />
          <col style={{ width: siteColumnMinWidth }} />
          <col style={{ width: scrollColumnMinWidth }} />
          <col style={{ width: scrollColumnMinWidth }} />
          <col style={{ width: scrollColumnMinWidth }} />
          <col style={{ width: paymentTypeColumnWidth }} />
          <col style={{ width: statusColumnMinWidth }} />
          <col style={{ width: contractColumnMinWidth }} />
          <col style={{ width: billingFrequencyColumnWidth }} />
        </colgroup>
        <TableHead>
          <TableRow>
            {showRowSelection ? (
              <TableCell sx={stickyCheckboxHeaderSx}>
                <Checkbox
                  size="small"
                  disableRipple
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={selectableInvoices.length === 0}
                  onChange={(event) => onToggleAll?.(event.target.checked)}
                  inputProps={{ 'aria-label': 'Select all invoices' }}
                  sx={checkboxSx}
                />
              </TableCell>
            ) : null}
            <TableCell sx={stickyInvoiceHeaderSx} sortDirection={sortField === 'invoiceNumber' ? sortDirection : false}>
              <TableSortLabel
                active={sortField === 'invoiceNumber'}
                direction={sortField === 'invoiceNumber' ? sortDirection : 'desc'}
                onClick={() => onSort('invoiceNumber')}
                sx={sortLabelSx}
              >
                Invoice Number
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ ...headerCellSx, ...siteColumnSx }} sortDirection={sortField === 'site' ? sortDirection : false}>
              <TableSortLabel
                active={sortField === 'site'}
                direction={sortField === 'site' ? sortDirection : 'desc'}
                onClick={() => onSort('site')}
                sx={sortLabelSx}
              >
                Property Name
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ ...headerCellSx, ...scrollColumnSx }} sortDirection={sortField === 'company' ? sortDirection : false}>
              <TableSortLabel
                active={sortField === 'company'}
                direction={sortField === 'company' ? sortDirection : 'desc'}
                onClick={() => onSort('company')}
                sx={sortLabelSx}
              >
                Company
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ ...headerCellSx, ...amountCellSx }} sortDirection={sortField === 'amount' ? sortDirection : false}>
              <TableSortLabel
                active={sortField === 'amount'}
                direction={sortField === 'amount' ? sortDirection : 'desc'}
                onClick={() => onSort('amount')}
                sx={sortLabelSx}
              >
                Amount
              </TableSortLabel>
            </TableCell>
            <TableCell
              sx={{ ...headerCellSx, ...scrollColumnSx, whiteSpace: 'nowrap' }}
              sortDirection={sortField === 'dueDate' ? sortDirection : false}
            >
              <TableSortLabel
                active={sortField === 'dueDate'}
                direction={sortField === 'dueDate' ? sortDirection : 'desc'}
                onClick={() => onSort('dueDate')}
                sx={sortLabelSx}
              >
                Due Date
              </TableSortLabel>
            </TableCell>
            <TableCell
              sx={{ ...headerCellSx, ...paymentTypeCellSx }}
              sortDirection={sortField === 'payMode' ? sortDirection : false}
            >
              <TableSortLabel
                active={sortField === 'payMode'}
                direction={sortField === 'payMode' ? sortDirection : 'desc'}
                onClick={() => onSort('payMode')}
                sx={sortLabelSx}
              >
                Payment Type
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ ...headerCellSx, ...statusCellSx }} sortDirection={sortField === 'status' ? sortDirection : false}>
              <TableSortLabel
                active={sortField === 'status'}
                direction={sortField === 'status' ? sortDirection : 'desc'}
                onClick={() => onSort('status')}
                sx={sortLabelSx}
              >
                Status
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ ...headerCellSx, ...contractColumnSx }} sortDirection={sortField === 'contract' ? sortDirection : false}>
              <TableSortLabel
                active={sortField === 'contract'}
                direction={sortField === 'contract' ? sortDirection : 'desc'}
                onClick={() => onSort('contract')}
                sx={sortLabelSx}
              >
                Contract
              </TableSortLabel>
            </TableCell>
            <TableCell
              sx={{ ...headerCellSx, ...billingFrequencyCellSx }}
              sortDirection={sortField === 'billingFrequency' ? sortDirection : false}
            >
              <TableSortLabel
                active={sortField === 'billingFrequency'}
                direction={sortField === 'billingFrequency' ? sortDirection : 'desc'}
                onClick={() => onSort('billingFrequency')}
                sx={sortLabelSx}
              >
                Billing Frequency
              </TableSortLabel>
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow
              key={invoice.id}
              onMouseEnter={(event) => syncRowPay(event.currentTarget, invoice)}
              onClick={() => {
                if (isPayableInvoice(invoice)) {
                  onViewInvoice?.(invoice);
                }
              }}
              sx={{
                transition: 'background-color 0.15s ease',
                cursor: isPayableInvoice(invoice) ? 'pointer' : 'default',
                '&:hover .invoice-contract-chip': {
                  backgroundColor: `${INVOICE_PAID_HALO} !important`,
                  color: `${INVOICE_PAID_DOT} !important`,
                },
                '&:hover .invoice-contract-chip .MuiChip-label': {
                  color: `${INVOICE_PAID_DOT} !important`,
                },
                '&:hover .invoice-contract-open-icon': {
                  width: 14,
                  ml: '4px',
                  opacity: 1,
                },
                '&:hover': {
                  backgroundColor: rowHoverBackground,
                },
                '&:hover td': {
                  backgroundColor: rowHoverBackground,
                },
                '&:hover td:first-of-type, &:hover td:nth-of-type(2)': {
                  backgroundColor: stickyRowHoverBackground,
                },
                '& td': {
                  borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
                  py: bodyCellPy,
                  overflow: 'hidden',
                },
                '& td:nth-of-type(n+3)': {
                  ...centralScrollCellClipSx,
                },
                '&:hover td:nth-of-type(n+3)': {
                  overflow: 'hidden',
                },
                '& td:not(:first-of-type):not(:nth-of-type(2))': {
                  px: cellPaddingX,
                },
                '&:last-child td': { borderBottom: 0 },
              }}
            >
              {showRowSelection ? (
                <TableCell sx={stickyCheckboxBodySx} onClick={(event) => event.stopPropagation()}>
                  <Checkbox
                    size="small"
                    disableRipple
                    checked={selectedIds.includes(invoice.id)}
                    disabled={!isInvoiceSelectable(invoice)}
                    onChange={() => onToggleRow?.(invoice.id)}
                    inputProps={{
                      'aria-label': `Select invoice ${invoice.invoiceNumber}`,
                    }}
                    sx={checkboxSx}
                  />
                </TableCell>
              ) : null}
              <TableCell sx={stickyInvoiceBodySx}>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ ...primaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {invoice.invoiceNumber}
                </Typography>
              </TableCell>
              <TableCell sx={{ verticalAlign: 'middle', ...siteColumnSx, ...clipBodyCellSx, px: cellPaddingX, py: bodyCellPy }}>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ ...secondaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {invoice.site}
                </Typography>
              </TableCell>
              <TableCell sx={{ ...scrollColumnSx, ...clipBodyCellSx }}>
                <Typography
                  variant="body2"
                  sx={{ ...secondaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {invoice.company ?? '—'}
                </Typography>
              </TableCell>
              <TableCell sx={{ ...amountCellSx, ...clipBodyCellSx }}>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ ...secondaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {invoice.amount}
                </Typography>
              </TableCell>
              <TableCell sx={{ ...scrollColumnSx, ...clipBodyCellSx, whiteSpace: 'nowrap' }}>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{
                    ...secondaryCellTextSx,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    ...(invoice.status === 'Overdue'
                      ? { color: INVOICE_OVERDUE_ORANGE, fontWeight: 500 }
                      : {}),
                  }}
                >
                  {formatInvoiceDueDate(invoice.dueDate)}
                </Typography>
              </TableCell>
              <TableCell sx={{ ...paymentTypeCellSx, ...clipBodyCellSx }}>
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ ...secondaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  {invoice.payMode ?? '—'}
                </Typography>
              </TableCell>
              <TableCell sx={{ verticalAlign: 'middle', ...statusCellSx, ...clipBodyCellSx }}>
                <InvoiceStatusChip
                  status={invoice.status}
                  failureReason={invoice.paymentFailureReason}
                />
              </TableCell>
              <TableCell className="invoice-contract-cell" sx={{ verticalAlign: 'middle', ...contractColumnSx, ...clipBodyCellSx }} onClick={(event) => event.stopPropagation()}>
                <Box
                  className="invoice-pay-fit"
                  sx={{
                    ...chipClipBoxSx,
                    overflow: 'hidden',
                    '& .MuiChip-root': {
                      maxWidth: '100%',
                    },
                    '& .MuiChip-label': {
                      display: 'inline-flex',
                      alignItems: 'center',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    },
                  }}
                >
                  <ContractChip
                    className="invoice-contract-chip"
                    label={invoice.contract}
                    showOpenIcon
                    onClick={() => setContractPreview(invoice.contract)}
                  />
                </Box>
              </TableCell>
              <TableCell className="invoice-frequency-cell" sx={{ ...billingFrequencyCellSx, ...clipBodyCellSx }}>
                <Typography
                  className="invoice-pay-fit"
                  variant="body2"
                  noWrap
                  sx={{ ...secondaryCellTextSx, overflow: 'hidden', textOverflow: 'ellipsis' }}
                >
                  <BillingFrequencyText value={invoice.billingFrequency} />
                </Typography>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
    {hoverPay ? (
      <Box
        ref={payAnchorRef}
        onMouseLeave={hideRowPay}
        sx={{
          position: 'absolute',
          right: 0,
          top: hoverPay.top,
          height: hoverPay.height,
          width: hoverPay.reserve,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          pr: 2,
          zIndex: 4,
          backgroundColor: theme.palette.surfaceWhite,
          backgroundImage: `linear-gradient(${rowHoverBackground}, ${rowHoverBackground})`,
          boxSizing: 'border-box',
        }}
      >
        <Button
          className={
            hoverPay.invoice.status === 'Payment Failed'
              ? 'invoice-table-retry-payment'
              : 'invoice-table-pay-now'
          }
          variant="onlyText"
          onClick={() => onPayInvoice?.(hoverPay.invoice)}
          aria-label={
            hoverPay.invoice.status === 'Payment Failed'
              ? `Retry payment for ${hoverPay.invoice.invoiceNumber}`
              : `Pay invoice ${hoverPay.invoice.invoiceNumber}`
          }
          endIcon={
            hoverPay.invoice.status === 'Payment Failed' ? (
              <ReplayIcon sx={{ fontSize: 16 }} />
            ) : (
              <ArrowForwardIcon sx={{ fontSize: 16 }} />
            )
          }
          sx={{
            minWidth: 0,
            width: hoverPay.invoice.status === 'Payment Failed' ? retryPaymentSlotWidth : payNowSlotWidth,
            height: 'auto',
            py: 0.5,
            px: 0,
            fontSize: 13,
            fontWeight: 600,
            lineHeight: 1.25,
            whiteSpace: 'nowrap',
            flexShrink: 0,
            border: 'none',
            boxShadow: 'none',
            ...(hoverPay.invoice.status === 'Payment Failed'
              ? {
                  color: INVOICE_PAYMENT_FAILED_RED,
                  '& .MuiButton-endIcon': { ml: 0.375, mr: 0, color: 'inherit' },
                  '&:hover': {
                    backgroundColor: 'transparent',
                    boxShadow: 'none',
                    color: INVOICE_PAYMENT_FAILED_RED,
                  },
                }
              : {
                  '& .MuiButton-endIcon': { ml: 0.25, color: 'inherit' },
                  '&:hover': {
                    backgroundColor: 'transparent',
                    boxShadow: 'none',
                  },
                }),
          }}
        >
          {hoverPay.invoice.status === 'Payment Failed' ? 'Retry' : 'Pay now'}
        </Button>
      </Box>
    ) : null}
    </Box>
    <ContractPreviewModal
      open={Boolean(contractPreview)}
      contractLabel={contractPreview}
      onClose={() => setContractPreview(null)}
    />
    </>
  );
}
