import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import { useState } from 'react';
import { AddPaymentMethodModal } from '../AddPaymentMethodModal';
import { ConfirmDialog } from '../ConfirmDialog';
import { PaymentMethodListRow } from '../PaymentMethodListRow';
import { PaymentMethodSummaryCard } from '../PaymentMethodSummaryCard';
import { Button, EmptyState } from '../design-system';
import { usePaymentMethods } from '../../context/PaymentMethodsContext';
import {
  PAYMENT_METHOD_CATEGORIES,
  getPaymentMethodShortLabel,
  getPaymentMethodType,
} from '../../data/paymentMethodCategories';
import { PAYMENT_METHOD_TYPES } from '../payment-method-logos';

export function PaymentMethodsPanel() {
  const theme = useTheme();
  const { methods, defaultMethodId, addPaymentMethod, setDefaultPaymentMethod, removePaymentMethod } =
    usePaymentMethods();
  const [addOpen, setAddOpen] = useState(false);
  const [addCategory, setAddCategory] = useState(null);
  const [methodPendingRemoval, setMethodPendingRemoval] = useState(null);
  /** Open state is kept apart from the method so the card stays put while the
      dialog fades out. */
  const [makeDefaultOpen, setMakeDefaultOpen] = useState(false);
  const [methodToMakeDefault, setMethodToMakeDefault] = useState(null);

  const openAddPaymentMethod = () => {
    setAddCategory(null);
    setAddOpen(true);
  };

  const askToMakeDefault = (method) => {
    setMethodToMakeDefault(method);
    setMakeDefaultOpen(true);
  };

  return (
    <>
      <Stack spacing={3} sx={{ width: '100%' }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'flex-start' }}
          justifyContent="space-between"
        >
          <Box>
            <Typography sx={{ fontSize: 16, fontWeight: 700, lineHeight: '24px', color: theme.palette.textPrimary }}>
              Payment methods
            </Typography>
            <Typography sx={{ fontSize: 14, lineHeight: '20px', color: theme.palette.textSecondary3, mt: 0.5 }}>
              Manage cards and accounts used to pay invoices.
            </Typography>
          </Box>
          <Button
            variant="primary"
            onClick={openAddPaymentMethod}
            startIcon={<AddIcon sx={{ fontSize: 18 }} />}
            sx={{ height: 36, px: 2, flexShrink: 0, alignSelf: { xs: 'flex-start', sm: 'flex-start' } }}
          >
            Add
          </Button>
        </Stack>

        <Box>
          {methods.length === 0 ? (
            <EmptyState
              title="No saved payment methods"
              description="Add a card or bank account and checkout will offer it instead of asking for full details every time."
            >
              <Button
                variant="primary"
                onClick={openAddPaymentMethod}
                startIcon={<AddIcon sx={{ fontSize: 18 }} />}
                sx={{ mt: 3 }}
              >
                Add
              </Button>
            </EmptyState>
          ) : null}
          {PAYMENT_METHOD_CATEGORIES.filter((category) =>
            methods.some((method) => method.typeId === category.typeId),
          ).map((category, categoryIndex) => {
            const rows = methods.filter((method) => method.typeId === category.typeId);

            return (
              <Box key={category.typeId}>
                {categoryIndex > 0 ? <Divider sx={{ borderColor: theme.palette.borderSubtle1 }} /> : null}
                <Box sx={{ py: 2 }}>
                  <Typography
                    sx={{
                      fontSize: 12,
                      fontWeight: 600,
                      lineHeight: '18px',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: theme.palette.textSecondary3,
                      mb: 1,
                    }}
                  >
                    {category.title}
                  </Typography>

                  <Stack spacing={0}>
                    {rows.map((method, index) => (
                      <PaymentMethodListRow
                        key={method.id}
                        method={method}
                        isDefault={method.id === defaultMethodId}
                        onMakeDefault={() => askToMakeDefault(method)}
                        onRemove={() => setMethodPendingRemoval(method)}
                        isFirst={index === 0}
                      />
                    ))}
                  </Stack>
                </Box>
              </Box>
            );
          })}
        </Box>
      </Stack>

      <ConfirmDialog
        open={Boolean(methodPendingRemoval)}
        title={
          methodPendingRemoval
            ? `Delete ${getPaymentMethodShortLabel(methodPendingRemoval)}?`
            : 'Delete payment method?'
        }
        description="It will no longer be offered while paying the invoice. Invoices already paid with it are unaffected."
        confirmLabel="Delete"
        onClose={() => setMethodPendingRemoval(null)}
        onConfirm={() => {
          removePaymentMethod(methodPendingRemoval.id);
          setMethodPendingRemoval(null);
        }}
      />

      <ConfirmDialog
        open={makeDefaultOpen}
        tone="brand"
        icon={<CreditCardOutlinedIcon sx={{ fontSize: 20 }} />}
        title="Make this your default?"
        description="It'll be selected first when you pay."
        confirmLabel="Make default"
        onClose={() => setMakeDefaultOpen(false)}
        onConfirm={() => {
          setDefaultPaymentMethod(methodToMakeDefault.id);
          setMakeDefaultOpen(false);
        }}
      >
        <PaymentMethodSummaryCard method={methodToMakeDefault} />
      </ConfirmDialog>

      <AddPaymentMethodModal
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          setAddCategory(null);
        }}
        onSave={(typeId, details) => {
          addPaymentMethod(typeId, details, { makeDefault: methods.length === 0 || !defaultMethodId });
        }}
        entityKey="new"
        title={
          addCategory
            ? `Add ${getPaymentMethodType(addCategory, PAYMENT_METHOD_TYPES)?.label ?? 'payment method'}`
            : 'Add payment method'
        }
        initialTypeId={addCategory ?? undefined}
      />
    </>
  );
}
