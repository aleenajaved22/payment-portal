import NorthEastIcon from '@mui/icons-material/NorthEast';
import { useTheme } from '@mui/material/styles';
import { Chip } from '@signal/ui';

export function ContractChip({ label, onClick, className, showOpenIcon = false }) {
  const theme = useTheme();

  return (
    <Chip
      label={
        showOpenIcon ? (
          <span style={{ display: 'inline-flex', alignItems: 'center', maxWidth: '100%', minWidth: 0 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</span>
            <NorthEastIcon className="invoice-contract-open-icon" />
          </span>
        ) : (
          label
        )
      }
      size="small"
      className={className}
      component={onClick ? 'button' : 'div'}
      onClick={onClick}
      sx={{
        height: 'auto',
        minHeight: 26,
        width: 'max-content',
        maxWidth: 'none',
        flexShrink: 0,
        pl: '10px !important',
        pr: '10px !important',
        py: '4px !important',
        gap: 0,
        backgroundColor: theme.palette.surfaceGreySubtle,
        color: theme.palette.textSecondary2,
        fontSize: 14,
        fontWeight: 500,
        lineHeight: '18px',
        borderRadius: '100px',
        cursor: onClick ? 'pointer' : 'default',
        border: 0,
        fontFamily: 'inherit',
        '& .MuiChip-label': {
          pl: '0 !important',
          pr: '0 !important',
          py: 0,
          margin: 0,
          fontWeight: 500,
          lineHeight: '18px',
          whiteSpace: 'nowrap',
          overflow: 'visible',
          display: 'inline-flex',
          alignItems: 'center',
        },
        '& .invoice-contract-open-icon': {
          fontSize: 14,
          width: 0,
          height: 14,
          ml: 0,
          opacity: 0,
          overflow: 'hidden',
          flexShrink: 0,
        },
      }}
    />
  );
}
