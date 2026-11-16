import { getUserInvitationStatus, USER_INVITATION_STATUS_COLORS } from '../../data/mockUsers';
import { InvoiceStatusChip } from './InvoiceStatusChip';

const INVITATION_INVOICE_STATUS = {
  accepted: 'Paid',
  pending: 'Pending',
  cancelled: 'Payment in progress',
  expired: 'Overdue',
};

export function UserInvitationStatusChip({ user }) {
  const statusKey = getUserInvitationStatus(user);
  const colors = USER_INVITATION_STATUS_COLORS[statusKey];
  const invoiceStatus = INVITATION_INVOICE_STATUS[statusKey];

  if (!colors || !invoiceStatus) {
    return null;
  }

  return <InvoiceStatusChip status={invoiceStatus} label={colors.label} />;
}
