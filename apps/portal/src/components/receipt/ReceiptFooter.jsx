import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { FILTERGO_CONTACT } from '../../data/receiptMock';
import gustyFlying from '../../assets/receipt/gusty-flying.svg';
import iconMail from '../../assets/receipt/icon-mail.svg';
import iconPhone from '../../assets/receipt/icon-phone.svg';
import tagline from '../../assets/receipt/tagline.svg';
import { ReceiptDivider } from './ReceiptDivider';
import { BRAND_BLACK, BRAND_PINE, BRAND_WHITE, COLUMN_WIDTH } from './receiptBrand';

function FooterContactLink({ href, icon, children }) {
  const theme = useTheme();

  return (
    <Link
      href={href}
      underline="none"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        height: { xs: 44, sm: 34 },
        px: '14px',
        borderRadius: '38px',
        fontSize: 12,
        lineHeight: '20px',
        whiteSpace: 'nowrap',
        color: theme.palette.textOnColor,
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        transition: 'background-color 0.15s ease',
        '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.12)' },
        '&:focus-visible': { outline: `2px solid ${theme.palette.surfaceWhite}`, outlineOffset: 2 },
      }}
    >
      <img src={icon} alt="" />
      {children}
    </Link>
  );
}

/** The black contact footer both receipt designs end on. */
export function ReceiptFooter() {
  const theme = useTheme();

  return (
    <Box component="footer" sx={{ backgroundColor: BRAND_BLACK }}>
      <Stack
        spacing="20px"
        sx={{ maxWidth: COLUMN_WIDTH, mx: 'auto', px: { xs: '24px', sm: '54px' }, py: { xs: '40px', sm: '54px' } }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          sx={{ gap: '20px' }}
        >
          <img src={tagline} alt="Fresh air delivered" />
          <Stack spacing="8px" alignItems={{ xs: 'flex-start', sm: 'flex-end' }}>
            <FooterContactLink href={FILTERGO_CONTACT.phoneHref} icon={iconPhone}>
              {FILTERGO_CONTACT.phone}
            </FooterContactLink>
            <FooterContactLink href={FILTERGO_CONTACT.emailHref} icon={iconMail}>
              {FILTERGO_CONTACT.email}
            </FooterContactLink>
          </Stack>
        </Stack>

        <ReceiptDivider color={BRAND_PINE} />

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          sx={{ gap: '20px' }}
        >
          <Stack spacing="12px">
            <Typography component="address" sx={{ fontSize: 12, fontStyle: 'normal', lineHeight: 1.4, color: BRAND_WHITE }}>
              {FILTERGO_CONTACT.addressLines.map((line) => (
                <Box key={line} component="span" sx={{ display: 'block' }}>
                  {line}
                </Box>
              ))}
            </Typography>
            <Typography sx={{ fontSize: 14, lineHeight: 1.3, color: theme.palette.textSecondary3 }}>
              © 2026 Filtergo. All rights reserved.
            </Typography>
          </Stack>
          {/* The artwork is 1.6px taller than its slot in the design. */}
          <Box component="img" src={gustyFlying} alt="" sx={{ mb: '-1.6px', flexShrink: 0 }} />
        </Stack>
      </Stack>
    </Box>
  );
}
