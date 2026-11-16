import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useState } from 'react';
import { Button, Dialog, TextField } from '../design-system';
import { SettingsLabeledField } from './SettingsLabeledField';
import { settingsPasswordFieldInputSx } from './settingsFieldStyles';

function PasswordFieldWithToggle({ label, value, onChange, placeholder, autoComplete, passwordFieldSx }) {
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <SettingsLabeledField label={label}>
      <TextField
        fullWidth
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        sx={passwordFieldSx}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
                sx={{
                  width: 32,
                  height: 32,
                  p: 0.75,
                  color: theme.palette.textSecondary2,
                  '&:hover': { color: theme.palette.textPrimary, backgroundColor: 'transparent' },
                }}
              >
                {showPassword ? (
                  <VisibilityOffOutlinedIcon sx={{ fontSize: 20 }} />
                ) : (
                  <VisibilityOutlinedIcon sx={{ fontSize: 20 }} />
                )}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </SettingsLabeledField>
  );
}

function PasswordFields({
  passwordFieldSx,
  currentPassword,
  newPassword,
  confirmPassword,
  onCurrentChange,
  onNewChange,
  onConfirmChange,
}) {
  return (
    <Stack spacing={2.5}>
      <PasswordFieldWithToggle
        label="Current password"
        value={currentPassword}
        onChange={onCurrentChange}
        placeholder="Enter current password"
        autoComplete="current-password"
        passwordFieldSx={passwordFieldSx}
      />
      <PasswordFieldWithToggle
        label="New password"
        value={newPassword}
        onChange={onNewChange}
        placeholder="Enter new password"
        autoComplete="new-password"
        passwordFieldSx={passwordFieldSx}
      />
      <PasswordFieldWithToggle
        label="Confirm password"
        value={confirmPassword}
        onChange={onConfirmChange}
        placeholder="Confirm new password"
        autoComplete="new-password"
        passwordFieldSx={passwordFieldSx}
      />
    </Stack>
  );
}

export function SettingsPasswordCard({ onUpdatePassword }) {
  const theme = useTheme();
  const passwordFieldSx = settingsPasswordFieldInputSx(theme);
  const [open, setOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formGeneration, setFormGeneration] = useState(0);

  const resetFields = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setFormGeneration((n) => n + 1);
  };

  const handleClose = () => {
    setOpen(false);
    resetFields();
  };

  const handleSubmit = () => {
    onUpdatePassword?.({ currentPassword, newPassword, confirmPassword });
    handleClose();
  };

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', sm: 'center' }}
        justifyContent="space-between"
      >
        <Box>
          <Typography sx={{ fontSize: 16, fontWeight: 700, lineHeight: '24px', color: theme.palette.textPrimary }}>
            Change password
          </Typography>
          <Typography sx={{ fontSize: 14, lineHeight: '20px', color: theme.palette.textSecondary3, mt: 0.5 }}>
            Set a new password for your account.
          </Typography>
        </Box>
        <Button
          variant="onlyText"
          onClick={() => setOpen(true)}
          sx={{
            alignSelf: { xs: 'flex-start', sm: 'center' },
            minHeight: 36,
            px: 0,
            flexShrink: 0,
            fontSize: 14,
            fontWeight: 500,
            color: theme.palette.textBrand,
          }}
        >
          Change Password
        </Button>
      </Stack>

      <Dialog
        open={open}
        onClose={handleClose}
        aria-labelledby="change-password-dialog-title"
        PaperProps={{
          sx: {
            borderRadius: '16px',
            m: 2,
            width: '100%',
            maxWidth: 640,
            boxSizing: 'border-box',
            px: 4,
            py: 3,
          },
        }}
      >
        <Box sx={{ mb: 2.5, width: '100%' }}>
          <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
            <Typography
              id="change-password-dialog-title"
              sx={{ fontSize: 16, fontWeight: 700, lineHeight: '24px', color: theme.palette.textPrimary, flex: 1, minWidth: 0 }}
            >
              Change password
            </Typography>
            <IconButton
              onClick={handleClose}
              aria-label="Close"
              size="small"
              sx={{ color: theme.palette.textSecondary2, mt: -0.5, flexShrink: 0 }}
            >
              <CloseIcon sx={{ fontSize: 22 }} />
            </IconButton>
          </Stack>
          <Typography sx={{ mt: 0.5, fontSize: 14, lineHeight: '20px', color: theme.palette.textSecondary3, width: '100%' }}>
            Set a new password for your account.
          </Typography>
        </Box>

        <PasswordFields
          key={formGeneration}
          passwordFieldSx={passwordFieldSx}
          currentPassword={currentPassword}
          newPassword={newPassword}
          confirmPassword={confirmPassword}
          onCurrentChange={setCurrentPassword}
          onNewChange={setNewPassword}
          onConfirmChange={setConfirmPassword}
        />

        <Stack direction="row" spacing={1.25} justifyContent="flex-end" sx={{ mt: 3, width: '100%' }}>
          <Button variant="secondaryGrey" onClick={handleClose} sx={{ height: 36, px: 2 }}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} sx={{ height: 36, px: 2 }}>
            Update password
          </Button>
        </Stack>
      </Dialog>
    </>
  );
}
