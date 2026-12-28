import Box from '@mui/material/Box';

export function ReceiptDivider({ color }) {
  return <Box component="hr" sx={{ width: '100%', m: 0, border: 0, borderTop: `1px solid ${color}` }} />;
}
