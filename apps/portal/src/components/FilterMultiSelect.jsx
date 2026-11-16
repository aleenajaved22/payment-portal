import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useMemo, useRef, useState } from 'react';
import { Checkbox } from './design-system';
import { filterDisplayTextSx } from './FilterSelect';
import { dropdownMenuPaperShadow } from './selectChevronProps';

const ICON_SIZE = 18;
const TEXT_ICON_GAP = 6;
const HORIZONTAL_PADDING = 12;
/** Popover inner gutter — search field and list rows share the same left/right inset. */
const MENU_GUTTER_PX = 16;

function formatSelectionLabel(label, selected) {
  if (!selected.length) return label;
  if (selected.length === 1) return selected[0];
  return `${selected[0]} +${selected.length - 1}`;
}

/**
 * Toolbar multi-select — checkboxes after each option; first option is "select all" / clear.
 */
export function FilterMultiSelect({
  label,
  value,
  onChange,
  options,
  searchable = false,
  searchPlaceholder = 'Search',
}) {
  const theme = useTheme();
  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const selectPaddingRight = HORIZONTAL_PADDING + ICON_SIZE + TEXT_ICON_GAP;

  const allOptionLabel = options[0];
  const choiceOptions = options.slice(1);

  const visibleOptions = useMemo(() => {
    const rows = [allOptionLabel, ...choiceOptions];
    if (!searchable) return rows;
    const query = menuSearch.trim().toLowerCase();
    if (!query) return rows;
    return rows.filter((option) => option.toLowerCase().includes(query));
  }, [allOptionLabel, choiceOptions, menuSearch, searchable]);

  const allChecked = value.length === 0;

  const close = () => {
    setOpen(false);
    setMenuSearch('');
  };

  const toggleAll = () => {
    onChange([]);
  };

  const toggleOption = (option) => {
    if (value.includes(option)) {
      onChange(value.filter((entry) => entry !== option));
      return;
    }
    onChange([...value, option]);
  };

  return (
    <FormControl variant="standard" sx={{ minWidth: 'auto' }}>
      <Box
        ref={anchorRef}
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setOpen(true);
          }
        }}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          cursor: 'pointer',
          py: 0.5,
          pl: `${HORIZONTAL_PADDING}px`,
          pr: `${selectPaddingRight}px`,
          position: 'relative',
          color: theme.palette.textPrimary,
          transition: 'color 0.15s ease',
          '&:hover': { color: theme.palette.primary.main },
          '&:hover .filter-multi-chevron': { color: theme.palette.primary.main },
        }}
      >
        <Box component="span" sx={filterDisplayTextSx}>
          {formatSelectionLabel(label, value)}
        </Box>
        <KeyboardArrowDownIcon
          className="filter-multi-chevron"
          sx={{
            position: 'absolute',
            right: HORIZONTAL_PADDING,
            fontSize: ICON_SIZE,
            width: ICON_SIZE,
            height: ICON_SIZE,
            color: theme.palette.textSecondary2,
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'color 0.15s ease, transform 0.2s ease',
          }}
        />
      </Box>

      <Popover
        open={open}
        anchorEl={anchorRef.current}
        onClose={close}
        disableAutoFocus
        disableRestoreFocus
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: Math.max(anchorRef.current?.clientWidth ?? 0, 220),
              maxHeight: 360,
              borderRadius: '8px',
              border: `1px solid ${theme.palette.borderSubtle1}`,
              boxShadow: dropdownMenuPaperShadow,
            },
          },
        }}
      >
        {searchable ? (
          <Box sx={{ px: `${MENU_GUTTER_PX}px`, pt: 1.5, pb: 1 }}>
            <TextField
              size="small"
              fullWidth
              placeholder={searchPlaceholder}
              value={menuSearch}
              onChange={(event) => setMenuSearch(event.target.value)}
              onKeyDown={(event) => event.stopPropagation()}
              autoComplete="off"
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ fontSize: 18, color: theme.palette.textSecondary2 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: 36,
                  borderRadius: '8px',
                  pl: 0.5,
                  pr: 0.5,
                  boxSizing: 'border-box',
                },
                '& .MuiOutlinedInput-input': {
                  fontSize: '14px !important',
                  lineHeight: '20px',
                  py: '8px !important',
                },
              }}
            />
          </Box>
        ) : null}
        <List
          dense
          disablePadding
          sx={{
            maxHeight: searchable ? 272 : 320,
            overflowY: 'auto',
            py: 0.5,
            px: `${MENU_GUTTER_PX}px`,
            boxSizing: 'border-box',
          }}
        >
          {visibleOptions.length === 0 ? (
            <Typography sx={{ py: 1.5, fontSize: 14, color: theme.palette.textSecondary3 }}>No matches</Typography>
          ) : (
            visibleOptions.map((option) => {
              const isAll = option === allOptionLabel;
              const checked = isAll ? allChecked : value.includes(option);
              return (
                <ListItemButton
                  key={option}
                  disableGutters
                  onClick={() => (isAll ? toggleAll() : toggleOption(option))}
                  onMouseDown={(event) => event.preventDefault()}
                  sx={{
                    width: '100%',
                    py: 0.75,
                    px: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    boxSizing: 'border-box',
                  }}
                >
                  <ListItemText
                    primary={option}
                    primaryTypographyProps={{
                      fontSize: 14,
                      fontWeight: checked ? 500 : 400,
                      color: theme.palette.textPrimary,
                    }}
                    sx={{ m: 0, flex: 1, minWidth: 0 }}
                  />
                  <Checkbox
                    checked={checked}
                    tabIndex={-1}
                    disableRipple
                    sx={{
                      p: 0,
                      mr: 0,
                      flexShrink: 0,
                      color: theme.palette.borderSubtle2,
                      '&.Mui-checked': { color: theme.palette.primary.main },
                    }}
                  />
                </ListItemButton>
              );
            })
          )}
        </List>
      </Popover>
    </FormControl>
  );
}
