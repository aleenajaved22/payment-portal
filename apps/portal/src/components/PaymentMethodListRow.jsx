import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { primitive } from '@signal/design-tokens/colors';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { Button } from './design-system';
import { DefaultMethodBadge } from './DefaultMethodBadge';
import { getPaymentMethodRowDisplay, getPaymentMethodType } from '../data/paymentMethodCategories';
import { PAYMENT_METHOD_LOGO_SIZE, PAYMENT_METHOD_TYPES, PaymentMethodLogoIcon } from './payment-method-logos';
import { PaymentBrandMark, getPaymentBrandMark } from './payment-brand-marks';

const METHOD_MARK_TILE = 40;
/** Fits "Make default" plus the delete icon; fixed so columns line up across rows. */
const ROW_ACTIONS_WIDTH = 128;

/** Brand mark when we have an official one, otherwise the generic type glyph — same tile either way. */
export function MethodMarkSlot({ method, Logo, listLogoSize, sx }) {
  const theme = useTheme();
  const brandId = method.typeId === 'credit-card' ? method.details?.brand : method.typeId;
  const hasBrandMark = Boolean(getPaymentBrandMark(brandId));

  return (
    <Box
      sx={{
        width: METHOD_MARK_TILE,
        height: METHOD_MARK_TILE,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '6px',
        backgroundColor: primitive.grey[50],
        lineHeight: 0,
        ...sx,
      }}
    >
      {hasBrandMark ? (
        <PaymentBrandMark brandId={brandId} fit="tile" />
      ) : Logo ? (
        <Box sx={{ color: theme.palette.textSecondary2, display: 'flex' }}>
          <PaymentMethodLogoIcon Logo={Logo} size={listLogoSize ?? PAYMENT_METHOD_LOGO_SIZE} />
        </Box>
      ) : null}
    </Box>
  );
}

/** Row actions stay hidden until the row is hovered or the action has keyboard focus.
    Touch screens have no hover, so there they always show. */
const revealOnRowHoverSx = {
  opacity: 0,
  transition: 'opacity 0.15s ease, color 0.15s ease',
  '&:focus-visible': { opacity: 1 },
  '.payment-method-row:hover &': { opacity: 1 },
  '@media (hover: none)': { opacity: 1 },
};

/** Icon-only row action. */
function RowAction({ label, icon, onClick }) {
  const theme = useTheme();

  return (
    <IconButton
      size="small"
      aria-label={label}
      onClick={onClick}
      sx={{
        width: 30,
        height: 30,
        border: 'none',
        backgroundColor: 'transparent',
        color: theme.palette.textSecondary3,
        ...revealOnRowHoverSx,
        '&:hover': { backgroundColor: 'transparent', color: theme.palette.textPrimary },
      }}
    >
      {icon}
    </IconButton>
  );
}

function FieldColumn({ field, sx }) {
  const theme = useTheme();
  const shellSx = {
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
    boxSizing: 'border-box',
  };

  if (!field) {
    return <Box sx={{ ...shellSx, ...sx }} aria-hidden />;
  }

  const isEmailField = /email/i.test(field.label ?? '');

  return (
    <Box sx={{ ...shellSx, ...sx }}>
      <Typography
        sx={{
          fontSize: 12,
          lineHeight: '16px',
          color: theme.palette.textSecondary3,
          whiteSpace: 'normal',
          wordBreak: 'break-word',
        }}
      >
        {field.label}
      </Typography>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 500,
          color: theme.palette.textPrimary,
          lineHeight: '20px',
          mt: 0.25,
          ...(isEmailField
            ? { whiteSpace: 'normal', wordBreak: 'break-word' }
            : {
                fontVariantNumeric: 'tabular-nums',
                whiteSpace: 'nowrap',
              }),
        }}
      >
        {field.value}
      </Typography>
    </Box>
  );
}

export function PaymentMethodListRow({
  method,
  isDefault = false,
  onMakeDefault,
  onRemove,
  showActions = true,
  isFirst = false,
}) {
  const theme = useTheme();
  const type = getPaymentMethodType(method.typeId, PAYMENT_METHOD_TYPES);
  const display = getPaymentMethodRowDisplay(method);
  const [fieldOne, fieldTwo] = display.fields;

  return (
    <Box
      className="payment-method-row"
      sx={{
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        display: 'grid',
        alignItems: 'center',
        columnGap: 2,
        rowGap: 0,
        py: 1.25,
        minHeight: 58,
        boxSizing: 'border-box',
        overflow: 'hidden',
        gridTemplateColumns: {
          xs: `${METHOD_MARK_TILE}px minmax(0, 1fr) auto`,
          md: `${METHOD_MARK_TILE}px minmax(0, 1.05fr) minmax(0, 1fr) minmax(0, 1fr) ${ROW_ACTIONS_WIDTH}px`,
        },
        borderTop: isFirst ? 'none' : `1px solid ${theme.palette.borderSubtle1}`,
      }}
    >
      <MethodMarkSlot method={method} Logo={type?.Logo} listLogoSize={type?.listLogoSize} />

      <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', columnGap: 0.75, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 15,
              fontWeight: 600,
              lineHeight: '20px',
              color: theme.palette.textPrimary,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {display.primary}
          </Typography>
          {isDefault ? <DefaultMethodBadge sx={{ lineHeight: '16px' }} /> : null}
        </Box>
        <Typography sx={{ fontSize: 12, lineHeight: '18px', color: theme.palette.textSecondary3 }}>
          {display.reference}
        </Typography>
      </Box>

      {/* With a single field (the wallet emails) it takes both columns, so it stays on one line. */}
      <FieldColumn
        field={fieldOne}
        sx={{ display: { xs: 'none', md: 'block' }, gridColumn: { md: fieldTwo ? 'auto' : 'span 2' } }}
      />
      {fieldTwo ? <FieldColumn field={fieldTwo} sx={{ display: { xs: 'none', md: 'block' } }} /> : null}

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 0.5,
          width: { md: ROW_ACTIONS_WIDTH },
          flexShrink: 0,
          justifySelf: 'end',
        }}
      >
        {showActions && !isDefault && onMakeDefault ? (
          <Button
            variant="onlyText"
            onClick={() => onMakeDefault(method.id)}
            aria-label={`Make ${display.primary}, ${display.reference} the default payment method`}
            sx={{
              ...revealOnRowHoverSx,
              minWidth: 0,
              height: 30,
              px: 0.5,
              fontSize: 13,
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Make default
          </Button>
        ) : null}
        {showActions ? (
          <RowAction
            label={`Remove ${display.primary}`}
            icon={<DeleteOutlineIcon sx={{ fontSize: 18 }} />}
            onClick={() => onRemove?.(method.id)}
          />
        ) : null}
      </Box>
    </Box>
  );
}
