import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Checkbox, Radio } from '@signal/ui';
import { getPaymentMethodRowDisplay, getPaymentMethodType } from '../data/paymentMethodCategories';
import { PAYMENT_METHOD_TYPES, PaymentMethodLogoIcon } from './payment-method-logos';

/**
 * The saved methods, offered before the form.
 *
 * Checkout used to open on a blank card form even for an account with a card on
 * file, which asked the customer to re-key a number the portal was already
 * showing them on the dashboard two inches away. The saved methods now lead, the
 * default is preselected, and the form is what you reach for only if you want to
 * pay with something else.
 *
 * Rows behave as one radio group rather than as buttons: arrow keys move between
 * them, only the active row is in the tab order, and the whole row is the target.
 */

const NEW_METHOD_VALUE = 'new';
const PAY_SCOPE_AUTOMATIC = 'automatic';
const PAY_SCOPE_ONCE = 'once';

const PAY_SCOPE_OPTIONS = [
  {
    value: PAY_SCOPE_AUTOMATIC,
    label: 'Pay now and use this method for automatic payments',
    text: 'Authorize Filtergo to charge this payment method automatically for future invoices.',
  },
  {
    value: PAY_SCOPE_ONCE,
    label: 'Pay this time only',
    text: 'Use this payment method for this time only. Your existing automatic payment method(s) will remain unchanged and may fail again.',
  },
];

export const NEW_METHOD_PAY_SCOPE_OPTIONS = [
  {
    value: PAY_SCOPE_AUTOMATIC,
    label: 'Pay now and save this method for automatic payments',
    text: 'Save this payment method and authorize Filtergo to charge it automatically for future invoices.',
  },
  {
    value: PAY_SCOPE_ONCE,
    label: 'Pay this time only',
    text: 'Use this payment method for this time only. Your existing automatic payment method(s) will remain unchanged and may fail again.',
  },
];

export { NEW_METHOD_VALUE };

/** The 18px ring used on a saved-method row. The pay-scope options share it. */
function CheckoutRadioMark({ selected = false }) {
  const theme = useTheme();

  return (
    <Box
      component="span"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 18,
        height: 18,
        borderRadius: '50%',
        boxSizing: 'border-box',
        border: `1.5px solid ${selected ? theme.palette.primary.main : theme.palette.borderSubtle2}`,
      }}
    >
      {selected ? (
        <Box component="span" sx={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: theme.palette.primary.main }} />
      ) : null}
    </Box>
  );
}

export function PayScopeRadios({ options, name = 'checkout-pay-scope', showText = false, saveForLater = false }) {
  const theme = useTheme();
  const [payScope, setPayScope] = useState(options[0]?.value ?? PAY_SCOPE_AUTOMATIC);
  const [saveMethod, setSaveMethod] = useState(false);

  return (
    <>
    <RadioGroup
      name={name}
      value={payScope}
      onChange={(event) => setPayScope(event.target.value)}
      sx={{ mt: 2, gap: 1.5 }}
    >
      {options.map((option) => (
        <FormControlLabel
          key={option.value}
          value={option.value}
          labelPlacement="start"
          control={
            <Radio
              disableRipple
              icon={<CheckoutRadioMark />}
              checkedIcon={<CheckoutRadioMark selected />}
              sx={{
                p: 0,
                mr: 0,
                '&:hover': { backgroundColor: 'transparent' },
              }}
            />
          }
          sx={{
            m: 0,
            width: '100%',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
          label={
            showText ? (
              <Box component="span" sx={{ display: 'block' }}>
                <Typography component="span" sx={{ display: 'block', fontSize: 14, fontWeight: 500, lineHeight: '20px', color: theme.palette.textPrimary }}>
                  {option.label}
                </Typography>
                <Typography component="span" sx={{ display: 'block', mt: 0.25, fontSize: 12, lineHeight: '16px', color: theme.palette.textSecondary2 }}>
                  {option.text}
                </Typography>
              </Box>
            ) : (
              <Stack direction="row" alignItems="center" spacing={0.5} component="span">
                <Typography component="span" sx={{ fontSize: 14, fontWeight: 400, lineHeight: '20px', color: theme.palette.textPrimary }}>
                  {option.label}
                </Typography>
                <Tooltip
                  title={option.text}
                  placement="top"
                  describeChild
                  slotProps={{
                    tooltip: {
                      sx: { maxWidth: 320, whiteSpace: 'normal', lineHeight: 1.4 },
                    },
                  }}
                >
                  <IconButton
                    size="small"
                    aria-label={option.text}
                    onClick={(event) => event.stopPropagation()}
                    onMouseDown={(event) => event.stopPropagation()}
                    sx={{
                      width: 20,
                      height: 20,
                      p: 0,
                      flexShrink: 0,
                      color: theme.palette.textSecondary2,
                      '& .MuiSvgIcon-root': { fontSize: 16 },
                    }}
                  >
                    <InfoOutlinedIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
            )
          }
        />
      ))}
    </RadioGroup>
    {saveForLater && payScope === PAY_SCOPE_ONCE ? (
      <FormControlLabel
        control={
          <Checkbox
            size="small"
            checked={saveMethod}
            onChange={(event) => setSaveMethod(event.target.checked)}
            inputProps={{ 'aria-describedby': `${name}-save-helper` }}
            sx={{ p: 0.5 }}
          />
        }
        sx={{
          m: 0,
          mt: 1.5,
          alignItems: 'center',
          gap: 1,
          '& .MuiFormControlLabel-label': { ml: 0 },
        }}
        label={
          <Box component="span" sx={{ display: 'block' }}>
            <Typography component="span" sx={{ display: 'block', fontSize: 14, fontWeight: 500, lineHeight: '20px', color: theme.palette.textPrimary }}>
              Save this payment method for future payments
            </Typography>
            <Typography id={`${name}-save-helper`} component="span" sx={{ display: 'block', mt: 0.25, fontSize: 12, lineHeight: '16px', color: theme.palette.textSecondary2 }}>
              You can select it the next time you pay. It won&apos;t be charged automatically
            </Typography>
          </Box>
        }
      />
    ) : null}
    </>
  );
}

function ChoiceRow({ selected, onSelect, tabIndex, children }) {
  const theme = useTheme();

  return (
    <Box
      role="radio"
      aria-checked={selected}
      tabIndex={tabIndex}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          onSelect();
        }
      }}
      sx={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 1.75,
        py: 1.25,
        border: `1px solid ${selected ? theme.palette.primary.main : theme.palette.borderSubtle1}`,
        borderRadius: '10px',
        backgroundColor: selected ? theme.palette.surfaceBrandSubtle : theme.palette.surfaceWhite,
        cursor: 'pointer',
        transition: 'border-color 0.15s ease, background-color 0.15s ease',
        '&:hover': { borderColor: selected ? theme.palette.primary.main : theme.palette.borderSubtle2 },
        /* The ring has to clear 3:1 against whatever it sits on. primary.main
           is only 2.93:1 on the selected row's brand tint, so the darker
           on-subtle token carries it on both selected and unselected rows. */
        '&:focus-visible': {
          outline: `2px solid ${theme.palette.textBrandOnSubtle}`,
          outlineOffset: 2,
        },
      }}
    >
      {children}
      <Box aria-hidden sx={{ flexShrink: 0, display: 'flex' }}>
        <CheckoutRadioMark selected={selected} />
      </Box>
    </Box>
  );
}

export function CheckoutSavedMethods({ methods, selectedId, onSelect, defaultMethodId }) {
  const theme = useTheme();
  if (methods.length === 0) return null;

  const values = methods.map((method) => method.id);
  const selectedInGroup = values.includes(selectedId);

  /* Roving focus: the group is one tab stop, arrows move within it. */
  const handleKeyDown = (event) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const current = values.indexOf(selectedId);
    const nextIndex = (current + step + values.length) % values.length;
    onSelect(values[nextIndex]);
    // Focus by position, not by `[tabindex="0"]`: React has not re-rendered yet,
    // so that attribute is still on the row we are leaving.
    event.currentTarget.querySelectorAll('[role="radio"]')[nextIndex]?.focus();
  };

  return (
    <Box
      role="radiogroup"
      aria-label="Pay with"
      onKeyDown={handleKeyDown}
      sx={{ mb: 2.5 }}
    >
      <Stack spacing={1}>
        {methods.map((method) => {
          const Logo = getPaymentMethodType(method.typeId, PAYMENT_METHOD_TYPES)?.Logo;
          const display = getPaymentMethodRowDisplay(method);
          const selected = method.id === selectedId;
          const detail = [display.reference, ...display.fields.map((field) => field.value)]
            .filter((part) => part && part !== '—')
            .join(' · ');

          return (
            <ChoiceRow
              key={method.id}
              selected={selected}
              tabIndex={selected || (!selectedInGroup && method.id === methods[0].id) ? 0 : -1}
              onSelect={() => onSelect(method.id)}
            >
              {Logo ? (
                <Box sx={{ flexShrink: 0, color: theme.palette.textSecondary2 }}>
                  <PaymentMethodLogoIcon Logo={Logo} size={28} />
                </Box>
              ) : null}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" alignItems="center" spacing={0.75}>
                  <Typography sx={{ fontSize: 14, fontWeight: 600, color: theme.palette.textPrimary }} noWrap>
                    {display.primary}
                  </Typography>
                  {method.id === defaultMethodId ? (
                    <Typography
                      sx={{
                        flexShrink: 0,
                        px: 0.75,
                        py: '1px',
                        borderRadius: '999px',
                        fontSize: 10,
                        fontWeight: 600,
                        letterSpacing: '0.02em',
                        textTransform: 'uppercase',
                        color: theme.palette.textBrandOnSubtle,
                        backgroundColor: theme.palette.surfaceBrandSubtle,
                      }}
                    >
                      Default
                    </Typography>
                  ) : null}
                </Stack>
                {detail ? (
                  <Typography sx={{ fontSize: 12, color: theme.palette.textSecondary2 }} noWrap>
                    {detail}
                  </Typography>
                ) : null}
              </Box>
            </ChoiceRow>
          );
        })}
      </Stack>

      <PayScopeRadios options={PAY_SCOPE_OPTIONS} showText />
    </Box>
  );
}
