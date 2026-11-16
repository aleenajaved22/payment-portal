import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { CheckoutSavedMethods, NEW_METHOD_PAY_SCOPE_OPTIONS, NEW_METHOD_VALUE, PayScopeRadios } from './CheckoutSavedMethods';
import { PaymentMethodFormFields } from './PaymentMethodFormFields';
import { PaymentMethodTypePicker } from './PaymentMethodTypePicker';

/**
 * The checkout form: saved methods first, the new-method form underneath.
 *
 * With something saved, the type tiles and fields only appear once the customer
 * has asked for a different method — showing both at once would present two
 * competing answers to "how am I paying", and the account's own card should not
 * have to compete with a blank form for that.
 */
export function PayInvoicesFormPanel({
  methods,
  selectedId,
  onSelect,
  formValues,
  formErrors,
  onFieldChange,
  savedMethods = [],
  savedSelection,
  onSavedSelectionChange,
  defaultMethodId,
  formFooter,
}) {
  const theme = useTheme();
  const hasSaved = savedMethods.length > 0;
  const showNewMethodForm = !hasSaved || savedSelection === NEW_METHOD_VALUE;

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          // Same 32px row as the receipt header, so "Pay invoices" shares its
          // line. The right inset matches the scroller so the action lines up
          // with the method cards instead of hanging past them.
          minHeight: 32,
          mb: 2,
          pr: { md: 0.5 },
        }}
      >
        {/* A real heading, and the dialog's accessible name. 700 to match the
            house CardHeading rather than inventing a 600 step for this one panel. */}
        <Typography
          component="h2"
          id="checkout-title"
          sx={{ fontSize: 16, fontWeight: 700, lineHeight: '24px', color: theme.palette.textPrimary, minWidth: 0 }}
        >
          Pay invoices
        </Typography>
        {hasSaved && !showNewMethodForm ? (
          <Box
            component="button"
            type="button"
            onClick={() => onSavedSelectionChange(NEW_METHOD_VALUE)}
            sx={{
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              m: 0,
              p: 0,
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              fontFamily: 'inherit',
              '&:focus-visible': {
                outline: `2px solid ${theme.palette.textBrandOnSubtle}`,
                outlineOffset: 2,
              },
            }}
          >
            <Box
              sx={{
                flexShrink: 0,
                width: 28,
                height: 28,
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: theme.palette.textBrand,
                backgroundColor: theme.palette.surfaceBrandSubtle,
              }}
            >
              <AddOutlinedIcon sx={{ fontSize: 17 }} />
            </Box>
            <Typography component="span" sx={{ fontSize: 14, fontWeight: 500, color: theme.palette.textBrand, whiteSpace: 'nowrap' }}>
              Add new payment method
            </Typography>
          </Box>
        ) : null}
      </Box>

      {/* From md this column scrolls on its own beside the receipt. On a phone
          the whole dialog is the scroller, so this must not trap a second one
          inside it — nested scrollers on a touch screen are a coin toss. */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          minHeight: 0,
          overflowY: { xs: 'visible', md: 'auto' },
          overflowX: 'hidden',
          // Keeps the scrollbar off the right-hand field's border.
          pr: { md: 0.5 },
        }}
      >
        {hasSaved && !showNewMethodForm ? (
          <CheckoutSavedMethods
            methods={savedMethods}
            selectedId={savedSelection}
            onSelect={onSavedSelectionChange}
            defaultMethodId={defaultMethodId}
          />
        ) : null}

        {showNewMethodForm ? (
          <>
            {hasSaved ? (
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Box
                  component="button"
                  type="button"
                  onClick={() => onSavedSelectionChange(defaultMethodId || savedMethods[0]?.id)}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.25,
                    m: 0,
                    p: 0,
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    color: theme.palette.textPrimary,
                    '&:focus-visible': {
                      outline: `2px solid ${theme.palette.textBrandOnSubtle}`,
                      outlineOffset: 2,
                    },
                  }}
                >
                  <ChevronLeftIcon sx={{ fontSize: 18 }} />
                  <Typography component="span" sx={{ fontSize: 14, fontWeight: 500, lineHeight: '20px', color: 'inherit' }}>
                    Back
                  </Typography>
                </Box>
              </Box>
            ) : null}
            <PaymentMethodTypePicker methods={methods} selectedId={selectedId} onSelect={onSelect} />

            <Divider sx={{ mb: 2.5, borderColor: theme.palette.borderSubtle1 }} />

            <PaymentMethodFormFields
              methodId={selectedId}
              values={formValues}
              errors={formErrors}
              onChange={onFieldChange}
            />
            <PayScopeRadios options={NEW_METHOD_PAY_SCOPE_OPTIONS} name="checkout-new-method-pay-scope" showText saveForLater />
          </>
        ) : null}
      </Box>

      {/* Sticky on a phone: the form can be taller than the screen, and the one
          control that commits the charge should never be something you have to
          go looking for. */}
      <Box
        sx={{
          mt: 3,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          flexShrink: 0,
          position: { xs: 'sticky', md: 'static' },
          bottom: 0,
          zIndex: 2,
          backgroundColor: theme.palette.surfaceWhite,
          pt: { xs: 1.5, md: 0 },
          pb: { xs: 0.5, md: 0 },
        }}
      >
        {formFooter}
        {/* Was "Your payment is safe and secure" at 10px in the lowest-contrast
            grey in the flow — an unsupported claim nobody could read. Now it
            says the specific thing that is true, at a size that can be read. */}
        <Typography
          sx={{
            fontSize: 12,
            lineHeight: '16px',
            color: theme.palette.textSecondary2,
            textAlign: 'center',
          }}
        >
          Your details are encrypted in transit and never stored on our servers
        </Typography>
      </Box>
    </>
  );
}
