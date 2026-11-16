const OVERDUE_STATUS_COLORS = { dot: '#B32318', halo: '#FBEEED' };

/** Success / paid green — shared by invoice Paid and user invitation Accepted. */
export const STATUS_PAID_GREEN = '#167631';
export const STATUS_PAID_HALO = '#EFF8EF';

/** Inner dot + outer halo — payments stats row and invoice status chips. */
export const INVOICE_STATUS_COLORS = {
  Paid: { dot: STATUS_PAID_GREEN, halo: STATUS_PAID_HALO },
  Overdue: OVERDUE_STATUS_COLORS,
  'Payment Failed': OVERDUE_STATUS_COLORS,
  Pending: { dot: '#FE7711', halo: '#FFEED4' },
  'Payment in progress': { dot: '#5B5B5F', halo: '#F5F5F6' },
};

export const INVOICE_PAID_DOT = INVOICE_STATUS_COLORS.Paid.dot;
export const INVOICE_PAID_HALO = INVOICE_STATUS_COLORS.Paid.halo;

export const INVOICE_OVERDUE_ORANGE = INVOICE_STATUS_COLORS.Overdue.dot;
export const INVOICE_OVERDUE_HALO = INVOICE_STATUS_COLORS.Overdue.halo;

export const INVOICE_PAYMENT_FAILED_RED = INVOICE_STATUS_COLORS['Payment Failed'].dot;
export const INVOICE_PAYMENT_FAILED_HALO = INVOICE_STATUS_COLORS['Payment Failed'].halo;

export const INVOICE_PENDING_DOT = INVOICE_STATUS_COLORS.Pending.dot;
export const INVOICE_PENDING_HALO = INVOICE_STATUS_COLORS.Pending.halo;
