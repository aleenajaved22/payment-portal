import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import { Dialog } from './design-system';
import { EmbeddedPdfPreview } from './EmbeddedPdfPreview';

const CONTRACT_PDF_URL = '/contracts/Kimpton_Hotel.pdf';

export function ContractPreviewModal({ open, contractLabel, onClose }) {
  const theme = useTheme();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby="contract-preview-title"
      maxWidth={false}
      PaperProps={{
        sx: {
          width: 'min(880px, calc(100vw - 48px))',
          maxHeight: 'calc(100vh - 64px)',
          m: 2,
          borderRadius: '16px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
        sx={{ px: 3, py: 2, borderBottom: `1px solid ${theme.palette.borderSubtle1}`, flexShrink: 0 }}
      >
        <Typography
          id="contract-preview-title"
          sx={{ fontSize: 16, fontWeight: 700, lineHeight: '24px', color: theme.palette.textPrimary }}
        >
          {contractLabel}
        </Typography>
        <IconButton onClick={onClose} aria-label="Close contract" size="small" sx={{ color: theme.palette.textSecondary2 }}>
          <CloseIcon sx={{ fontSize: 22 }} />
        </IconButton>
      </Stack>
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'auto', backgroundColor: theme.palette.surfaceWhite }}>
        {open ? (
          <EmbeddedPdfPreview
            pdfUrl={CONTRACT_PDF_URL}
            title={contractLabel || 'Contract'}
            loadingLabel="Loading contract…"
            height="min(720px, calc(100vh - 160px))"
          />
        ) : null}
      </Box>
    </Dialog>
  );
}
