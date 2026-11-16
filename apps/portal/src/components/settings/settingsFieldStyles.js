/** Field label above inputs on Settings cards. */
export function settingsFieldLabelSx(theme) {
  return {
    fontSize: 14,
    fontWeight: 500,
    lineHeight: '20px',
    color: theme.palette.textSecondary2,
  };
}

/** Outlined fields on Settings — matches Figma 44px input height, 14/10 padding. */
export function settingsFieldInputSx(theme) {
  return {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      minHeight: 44,
      backgroundColor: theme.palette.surfaceWhite,
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.borderSubtle1,
      },
      '& .MuiOutlinedInput-input': {
        fontSize: 16,
        lineHeight: '24px',
        py: '10px',
        px: '14px',
        '&::placeholder': {
          color: theme.palette.textPlaceholderField ?? theme.palette.textDisabled,
          opacity: 1,
        },
      },
    },
  };
}

/** Password fields with a trailing visibility toggle — keeps adornment inside the outline. */
export function settingsPasswordFieldInputSx(theme) {
  const base = settingsFieldInputSx(theme);
  const inputSx = base['& .MuiOutlinedInput-root']['& .MuiOutlinedInput-input'];

  return {
    ...base,
    minWidth: '0 !important',
    '& .MuiOutlinedInput-root': {
      ...base['& .MuiOutlinedInput-root'],
      padding: '0 !important',
      display: 'inline-flex',
      alignItems: 'center',
      boxSizing: 'border-box',
      overflow: 'hidden',
      '&.MuiInputBase-adornedEnd': {
        paddingLeft: '14px !important',
        paddingRight: '12px !important',
      },
    },
    '& .MuiOutlinedInput-input': {
      ...inputSx,
      flex: '1 1 auto',
      minWidth: 0,
      height: 44,
      boxSizing: 'border-box',
      paddingLeft: '0 !important',
      paddingRight: '8px !important',
    },
    '& .MuiInputAdornment-root': {
      marginLeft: 0,
      marginRight: 0,
      height: 'auto',
      maxHeight: 'none',
      flexShrink: 0,
    },
    '& .MuiInputAdornment-positionEnd': {
      marginLeft: '2px',
    },
  };
}

/** Disabled / read-only values on Settings (e.g. email). */
export function settingsDisabledFieldSx(theme) {
  return {
    ...settingsFieldInputSx(theme),
    '& .MuiOutlinedInput-root': {
      ...settingsFieldInputSx(theme)['& .MuiOutlinedInput-root'],
      backgroundColor: theme.palette.surfaceGreySubtle,
      '&.Mui-disabled': {
        backgroundColor: theme.palette.surfaceGreySubtle,
      },
    },
    '& .MuiOutlinedInput-input.Mui-disabled': {
      WebkitTextFillColor: theme.palette.textSecondary2,
      color: theme.palette.textSecondary2,
    },
  };
}
