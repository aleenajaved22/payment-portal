/** Demo content for the Confirmation tab of /receipt, from the Figma design. */
export const receiptMock = {
  customerName: 'Aleena',
  site: 'Fremont Opera House',
  nextBillingDate: 'June 2026',
  paymentMethod: { brand: 'Mastercard', last4: '3586' },
};

/** Demo content for the Invoice tab, from the second Figma design. */
export const receiptInvoiceMock = {
  dateLabel: 'June 18, 2026',
  billingAddressLines: ['Fremont Opera House', '5800 S 118th St, Suite 205', 'Omaha, NE 68144'],
  charges: [
    { label: 'Service Visit Fee', amount: '$0.00 (Included)', included: true },
    { label: 'Additional Services', amount: '$0.00' },
    { label: 'Discount (Fresh Air Pro)', amount: '-$0.00' },
    { label: 'Tax (NE 7%)', amount: '$0.00' },
  ],
  totalLabel: '$0.00',
  paidInFull: true,
  note: 'All charges included in your Fresh Air Pro subscription.',
};

export const FILTERGO_CONTACT = {
  phone: '(402) 671-5734',
  phoneHref: 'tel:+14026715734',
  email: 'hello@filter-go.com',
  emailHref: 'mailto:hello@filter-go.com',
  addressLines: ['Filtergo HQ', '3880 S 149th Street, Suite 106', 'Omaha, NE 68144'],
};
