/** Demo content for the Confirmation tab of /receipt, from the Figma design. */
export const receiptMock = {
  customerName: 'Aleena',
  site: 'Fremont Opera House',
  nextBillingDate: 'June 2026',
  paymentMethod: { brand: 'Mastercard', last4: '3586' },
};

/** Content for the Invoice tab. Date, sender and charges follow the real $450.00 invoice
    PDF; the billing address is still the one from the Figma design. */
export const receiptInvoiceMock = {
  dateLabel: '12/23/2026',
  senderLines: ['Filtergo, LLC', '3880 S 149th St, Ste 106', 'Omaha, NE 68144-5568'],
  billingAddressLines: ['Fremont Opera House', '5800 S 118th St, Suite 205', 'Omaha, NE 68144'],
  charges: [
    { label: 'Subtotal', amount: '$450.00', highlighted: true },
    { label: 'Discount', amount: '-$0.00' },
    { label: 'Tax', amount: '$0.00' },
  ],
  totalLabel: '$450.00',
  paidInFull: true,
};

export const FILTERGO_CONTACT = {
  phone: '(402) 671-5734',
  phoneHref: 'tel:+14026715734',
  email: 'hello@filter-go.com',
  emailHref: 'mailto:hello@filter-go.com',
  addressLines: ['Filtergo HQ', '3880 S 149th Street, Suite 106', 'Omaha, NE 68144'],
};
