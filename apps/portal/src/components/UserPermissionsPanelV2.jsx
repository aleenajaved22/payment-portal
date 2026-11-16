import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { Checkbox, InvoiceIcon } from './design-system';
import {
  isV2FullAccessChecked,
  isV2PayAndPaymentMethodsChecked,
  isV2ViewInvoicesChecked,
  isV2ViewReportsChecked,
  setV2FullAccess,
  setV2PayAndPaymentMethods,
  setV2ViewInvoices,
  setV2ViewReports,
} from '../data/userPermissionCatalog';

const ROW_ICON_SIZE = 20;
const LIST_ROW_PX = 2;
const LIST_ROW_SPACING = 1.5;

function PermissionRowIcon({ icon: Icon, iconSize = ROW_ICON_SIZE }) {
  const theme = useTheme();
  const iconSx = {
    fontSize: iconSize,
    width: iconSize,
    height: iconSize,
  };

  return (
    <Box
      aria-hidden
      sx={{
        width: ROW_ICON_SIZE,
        height: ROW_ICON_SIZE,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: theme.palette.textSecondary3,
      }}
    >
      {Icon === InvoiceIcon ? (
        <InvoiceIcon
          size={ROW_ICON_SIZE - 4}
          sx={{
            fontSize: ROW_ICON_SIZE - 4,
            width: ROW_ICON_SIZE - 4,
            height: ROW_ICON_SIZE - 4,
            '& path': {
              stroke: 'currentColor',
              strokeWidth: 0.2,
              paintOrder: 'stroke fill',
            },
          }}
        />
      ) : (
        <Icon sx={iconSx} />
      )}
    </Box>
  );
}

function PermissionListRow({
  id,
  icon: Icon,
  iconSize,
  label,
  description,
  checked,
  disabled,
  onChange,
  ariaLabel,
}) {
  const theme = useTheme();

  return (
    <Stack
      direction="row"
      alignItems="center"
      spacing={LIST_ROW_SPACING}
      sx={{
        px: LIST_ROW_PX,
        py: 1.5,
        borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
        backgroundColor: theme.palette.surfaceWhite,
        '&:last-child': { borderBottom: 0 },
      }}
    >
      <PermissionRowIcon icon={Icon} iconSize={iconSize} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: '20px', color: theme.palette.textPrimary }}>
          {label}
        </Typography>
        {description ? (
          <Typography sx={{ mt: 0.25, fontSize: 12, lineHeight: '16px', color: theme.palette.textSecondary2 }}>
            {description}
          </Typography>
        ) : null}
      </Box>
      <Checkbox
        id={id}
        size="small"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        inputProps={{ 'aria-label': ariaLabel }}
        sx={{ p: 0.5, flexShrink: 0 }}
      />
    </Stack>
  );
}

export function UserPermissionsPanelV2({
  value,
  onChange,
  idPrefix = 'user-permissions-v2',
  readOnly = false,
}) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        border: `1px solid ${theme.palette.borderSubtle1}`,
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: theme.palette.surfaceWhite,
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: 2,
          py: 1,
          borderBottom: `1px solid ${theme.palette.borderSubtle1}`,
          backgroundColor: theme.palette.surfaceBrandSubtle,
        }}
      >
        <Typography sx={{ fontSize: 13, fontWeight: 600, lineHeight: '20px', color: theme.palette.textPrimary }}>
          Modules
        </Typography>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 600,
            lineHeight: '20px',
            color: theme.palette.textPrimary,
            pr: 0.25,
          }}
        >
          Access
        </Typography>
      </Stack>
      <PermissionListRow
        id={`${idPrefix}-full`}
        icon={WorkspacePremiumOutlinedIcon}
        iconSize={ROW_ICON_SIZE - 2}
        label="Has full access to all modules"
        checked={isV2FullAccessChecked(value)}
        disabled={readOnly}
        onChange={(checked) => !readOnly && onChange?.(setV2FullAccess(checked, value))}
        ariaLabel="Has full access to all modules"
      />
      <PermissionListRow
        id={`${idPrefix}-dashboard`}
        icon={DashboardOutlinedIcon}
        label="Dashboard"
        checked
        disabled
        onChange={() => {}}
        ariaLabel="Dashboard — always on"
      />
      <PermissionListRow
        id={`${idPrefix}-reports`}
        icon={DescriptionOutlinedIcon}
        label="View Reports"
        description="See and download reports"
        checked={isV2ViewReportsChecked(value)}
        disabled={readOnly}
        onChange={(checked) => !readOnly && onChange?.(setV2ViewReports(checked, value))}
        ariaLabel="View Reports"
      />
      <PermissionListRow
        id={`${idPrefix}-invoices`}
        icon={InvoiceIcon}
        label="View Invoices and Payment Methods"
        description="See invoices and payment methods"
        checked={isV2ViewInvoicesChecked(value)}
        disabled={readOnly}
        onChange={(checked) => !readOnly && onChange?.(setV2ViewInvoices(checked, value))}
        ariaLabel="View Invoices and Payment Methods"
      />
      <PermissionListRow
        id={`${idPrefix}-pay`}
        icon={CreditCardOutlinedIcon}
        label="Pay Invoices and Manage Payment Methods"
        description="Selecting this also selects View Invoices and Payment Methods"
        checked={isV2PayAndPaymentMethodsChecked(value)}
        disabled={readOnly}
        onChange={(checked) => !readOnly && onChange?.(setV2PayAndPaymentMethods(checked, value))}
        ariaLabel="Pay Invoices and Manage Payment Methods"
      />
    </Box>
  );
}
