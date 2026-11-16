import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Checkbox } from './design-system';
import { SelectChevronIcon, dropdownMenuPaperShadow } from './selectChevronProps';
import { primitive } from '@signal/design-tokens/colors';

const SELECT_ALL_LABEL = 'Select all';
const MENU_GUTTER_PX = 16;
const CHIP_ROW_GAP_PX = 6;
const SEARCH_INPUT_MIN_PX = 48;

function sumWidths(widths, gapPx) {
  if (widths.length === 0) return 0;
  return widths.reduce((total, width) => total + width, 0) + (widths.length - 1) * gapPx;
}

function splitChipsToFit(chipWidths, overflowWidthsByCount, budgetPx) {
  const total = chipWidths.length;
  if (total === 0) return { visibleCount: 0 };
  if (sumWidths(chipWidths, CHIP_ROW_GAP_PX) <= budgetPx) {
    return { visibleCount: total };
  }

  for (let visible = total; visible >= 1; visible -= 1) {
    const hidden = total - visible;
    if (hidden === 0) continue;
    const overflowW = overflowWidthsByCount.get(hidden) ?? 72;
    const visibleW = sumWidths(chipWidths.slice(0, visible), CHIP_ROW_GAP_PX);
    const rowW = visibleW + CHIP_ROW_GAP_PX + overflowW;
    if (rowW <= budgetPx) {
      return { visibleCount: visible };
    }
  }

  return { visibleCount: Math.min(1, total) };
}

function SelectionChip({ label, onRemove, constrainWidth = false, muted = false, measure = false }) {
  const theme = useTheme();
  const chipBg = muted ? theme.palette.surfaceWhite : primitive.green[100];
  const chipColor = muted ? theme.palette.textPrimary : primitive.green[700];
  const chipBorder = muted ? `1px solid ${theme.palette.borderSubtle1}` : 'none';

  return (
    <Box
      {...(measure ? { 'data-chip-measure': true } : null)}
      onMouseDown={measure ? undefined : (event) => event.stopPropagation()}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        pl: 1,
        pr: onRemove ? '6px' : 1,
        py: '2px',
        borderRadius: '16px',
        border: chipBorder,
        backgroundColor: chipBg,
        flexShrink: constrainWidth ? 1 : 0,
        minWidth: 0,
        maxWidth: constrainWidth ? 'min(42%, 152px)' : '100%',
      }}
    >
      <Typography noWrap sx={{ fontSize: 12, fontWeight: 500, lineHeight: '18px', color: chipColor }}>
        {label}
      </Typography>
      {onRemove ? (
        <IconButton
          size="small"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          sx={{
            p: 0,
            width: 12,
            height: 12,
            color: chipColor,
            '&:hover': { backgroundColor: 'transparent', opacity: 0.75 },
          }}
        >
          <CloseIcon sx={{ fontSize: 12 }} />
        </IconButton>
      ) : null}
    </Box>
  );
}

function OverflowChip({ labels, muted = false }) {
  const theme = useTheme();
  const count = labels.length;
  if (count === 0) return null;

  const chipBg = muted ? theme.palette.surfaceWhite : primitive.green[100];
  const chipColor = muted ? theme.palette.textPrimary : primitive.green[700];
  const chipBorder = muted ? `1px solid ${theme.palette.borderSubtle1}` : 'none';

  return (
    <Tooltip
      describeChild
      placement="top"
      title={labels.join('\n')}
      arrow
      slotProps={{
        tooltip: {
          sx: {
            maxWidth: 320,
            whiteSpace: 'pre-line',
            lineHeight: 1.4,
            fontSize: 12,
            bgcolor: '#000',
            color: '#fff',
            pointerEvents: 'none',
          },
        },
        arrow: {
          sx: { color: '#000' },
        },
      }}
    >
      <Box
        data-overflow-chip="true"
        onMouseDown={(event) => event.stopPropagation()}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          px: 1,
          py: '2px',
          borderRadius: '16px',
          border: chipBorder,
          backgroundColor: chipBg,
          flexShrink: 0,
          cursor: muted ? 'help' : 'default',
          pointerEvents: 'auto',
        }}
        aria-label={`${count} more selected: ${labels.join(', ')}`}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 500, lineHeight: '18px', color: chipColor }}>
          +{count} more
        </Typography>
      </Box>
    </Tooltip>
  );
}

function OverflowMeasureChips({ maxHidden, muted }) {
  if (maxHidden <= 0) return null;
  const theme = useTheme();
  const chipBg = muted ? theme.palette.surfaceWhite : primitive.green[100];
  const chipColor = muted ? theme.palette.textPrimary : primitive.green[700];
  const chipBorder = muted ? `1px solid ${theme.palette.borderSubtle1}` : 'none';

  return (
  <>
      {Array.from({ length: maxHidden }, (_, index) => {
        const count = index + 1;
        return (
          <Box
            key={count}
            data-overflow-measure={count}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              px: 1,
              py: '2px',
              borderRadius: '16px',
              border: chipBorder,
              backgroundColor: chipBg,
              flexShrink: 0,
            }}
          >
            <Typography sx={{ fontSize: 12, fontWeight: 500, lineHeight: '18px', color: chipColor }}>
              +{count} more
            </Typography>
          </Box>
        );
      })}
    </>
  );
}

/**
 * Searchable multi-select: selections render as chips inside the field; overflow
 * collapses to "+N more" only when the row runs out of space; checkboxes in the panel.
 */
export function MultiSelectWithChips({
  label,
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
  readOnly = false,
  required = false,
  showSelectAll = true,
  id,
}) {
  const theme = useTheme();
  const anchorRef = useRef(null);
  const chipsRowRef = useRef(null);
  const measureRef = useRef(null);
  const searchRef = useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [search, setSearch] = useState('');
  const [chipSplit, setChipSplit] = useState(() => ({ visible: value, hidden: [] }));
  const open = Boolean(anchorEl);
  const panelDisabled = disabled || readOnly || options.length === 0;
  const chipsMuted = disabled || readOnly;

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return options;
    return options.filter((option) => option.toLowerCase().includes(query));
  }, [options, search]);

  const visibleChips = chipSplit.visible;
  const hiddenChips = chipSplit.hidden;
  const showPlaceholder = value.length === 0 && !search;
  const collapseSearchForChips = panelDisabled && value.length > 0 && !search.trim();

  useLayoutEffect(() => {
    const row = chipsRowRef.current;
    const measure = measureRef.current;
    if (!row || !measure) {
      setChipSplit({ visible: value, hidden: [] });
      return undefined;
    }

    const recompute = () => {
      if (value.length === 0) {
        setChipSplit({ visible: [], hidden: [] });
        return;
      }

      const inputReserve = collapseSearchForChips ? 0 : SEARCH_INPUT_MIN_PX;
      const budget = row.clientWidth - inputReserve;
      if (budget <= 0) {
        setChipSplit({ visible: value.slice(0, 1), hidden: value.slice(1) });
        return;
      }

      const chipNodes = measure.querySelectorAll('[data-chip-measure]');
      const chipWidths = [...chipNodes].map((node) => node.getBoundingClientRect().width);
      if (chipWidths.length !== value.length) {
        setChipSplit({ visible: value, hidden: [] });
        return;
      }

      const overflowWidthsByCount = new Map();
      for (let hidden = 1; hidden < value.length; hidden += 1) {
        const node = measure.querySelector(`[data-overflow-measure="${hidden}"]`);
        overflowWidthsByCount.set(hidden, node?.getBoundingClientRect().width ?? 72);
      }

      const { visibleCount } = splitChipsToFit(chipWidths, overflowWidthsByCount, budget);
      setChipSplit({
        visible: value.slice(0, visibleCount),
        hidden: value.slice(visibleCount),
      });
    };

    recompute();

    const observer = new ResizeObserver(() => recompute());
    observer.observe(row);
    if (anchorRef.current) observer.observe(anchorRef.current);

    return () => observer.disconnect();
  }, [value, collapseSearchForChips, chipsMuted, panelDisabled]);

  const openPanel = () => {
    if (panelDisabled) return;
    setAnchorEl(anchorRef.current);
  };

  const closePanel = () => {
    setAnchorEl(null);
    setSearch('');
  };

  const toggleOption = (option) => {
    if (value.includes(option)) {
      onChange(value.filter((entry) => entry !== option));
      return;
    }
    onChange([...value, option]);
  };

  const selectAllChecked = options.length > 0 && options.every((option) => value.includes(option));
  const selectAllIndeterminate = value.length > 0 && !selectAllChecked;

  const toggleSelectAll = () => {
    if (selectAllChecked) {
      onChange([]);
      return;
    }
    onChange([...options]);
  };

  return (
    <Stack spacing={0.75} sx={{ width: '100%' }}>
      {label ? (
        <Typography
          component="label"
          htmlFor={id}
          sx={{
            fontSize: 14,
            fontWeight: 500,
            lineHeight: '20px',
            color: theme.palette.textSecondary3,
          }}
        >
          {label}
          {required ? (
            <Box component="span" sx={{ color: theme.palette.textAlert, ml: 0.25 }} aria-hidden="true">
              *
            </Box>
          ) : null}
        </Typography>
      ) : null}

      <Box
        ref={anchorRef}
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-disabled={panelDisabled}
        onClick={() => {
          if (!panelDisabled) {
            openPanel();
            searchRef.current?.focus();
          }
        }}
        sx={{
          width: '100%',
          height: 44,
          minHeight: 44,
          maxHeight: 44,
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'nowrap',
          gap: 0.75,
          overflow: 'hidden',
          pl: 1.75,
          pr: 0.5,
          borderRadius: '8px',
          border: `1px solid ${open ? theme.palette.primary.main : theme.palette.borderSubtle1}`,
          backgroundColor: panelDisabled ? theme.palette.surfaceGreySubtle : theme.palette.surfaceWhite,
          cursor: panelDisabled ? 'not-allowed' : 'text',
          boxSizing: 'border-box',
          '&:hover': {
            borderColor: panelDisabled ? theme.palette.borderSubtle1 : theme.palette.borderSubtle2,
          },
        }}
      >
        <Box
          ref={chipsRowRef}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            flex: 1,
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          {visibleChips.map((item) => (
            <SelectionChip
              key={item}
              label={item}
              constrainWidth={hiddenChips.length > 0 && visibleChips.length === 1}
              muted={chipsMuted}
              onRemove={
                panelDisabled
                  ? undefined
                  : () => {
                      onChange(value.filter((entry) => entry !== item));
                    }
              }
            />
          ))}
          <OverflowChip labels={hiddenChips} muted={chipsMuted} />
          <Box
            component="input"
            ref={searchRef}
            disabled={panelDisabled}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              openPanel();
            }}
            onFocus={openPanel}
            placeholder={showPlaceholder ? placeholder : undefined}
            autoComplete="off"
            onClick={(event) => event.stopPropagation()}
            sx={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontFamily: 'inherit',
              fontSize: 16,
              lineHeight: '24px',
              flex: collapseSearchForChips ? '0 0 0' : '1 1 48px',
              minWidth: collapseSearchForChips ? 0 : SEARCH_INPUT_MIN_PX,
              width: collapseSearchForChips ? 0 : 0,
              height: 24,
              py: 0,
              px: 0,
              overflow: 'hidden',
              cursor: panelDisabled ? 'not-allowed' : 'text',
              color: theme.palette.textPrimary,
              '&::placeholder': {
                color: theme.palette.textPlaceholderField,
                opacity: 1,
              },
              '&:disabled': {
                cursor: 'not-allowed',
              },
            }}
          />
        </Box>
        <SelectChevronIcon
          sx={{
            fontSize: 20,
            color: theme.palette.textSecondary2,
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s ease',
            flexShrink: 0,
            mr: 0.75,
            pointerEvents: 'none',
          }}
        />
      </Box>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={closePanel}
        disableAutoFocus
        disableRestoreFocus
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              width: anchorEl?.clientWidth ?? 320,
              maxHeight: 360,
              borderRadius: '8px',
              border: `1px solid ${theme.palette.borderSubtle1}`,
              boxShadow: dropdownMenuPaperShadow,
            },
          },
        }}
      >
        <List
          dense
          disablePadding
          sx={{
            maxHeight: 320,
            overflowY: 'auto',
            py: 0.5,
            px: `${MENU_GUTTER_PX}px`,
            boxSizing: 'border-box',
          }}
        >
          {showSelectAll && !search.trim() && options.length > 0 ? (
            <ListItemButton
              disableGutters
              onClick={toggleSelectAll}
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
                primary={SELECT_ALL_LABEL}
                primaryTypographyProps={{
                  fontSize: 14,
                  fontWeight: selectAllChecked ? 500 : 400,
                  color: theme.palette.textPrimary,
                }}
                sx={{ m: 0, flex: 1, minWidth: 0 }}
              />
              <Checkbox
                checked={selectAllChecked}
                indeterminate={selectAllIndeterminate}
                tabIndex={-1}
                disableRipple
                sx={{
                  p: 0,
                  mr: 0,
                  flexShrink: 0,
                  color: theme.palette.borderSubtle2,
                  '&.Mui-checked, &.MuiCheckbox-indeterminate': {
                    color: theme.palette.primary.main,
                  },
                }}
              />
            </ListItemButton>
          ) : null}
          {filteredOptions.length === 0 ? (
            <Typography sx={{ py: 1.5, fontSize: 14, color: theme.palette.textSecondary3 }}>No matches</Typography>
          ) : (
            filteredOptions.map((option) => {
              const checked = value.includes(option);
              return (
                <ListItemButton
                  key={option}
                  disableGutters
                  onClick={() => toggleOption(option)}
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
                      '&.Mui-checked': {
                        color: theme.palette.primary.main,
                      },
                    }}
                  />
                </ListItemButton>
              );
            })
          )}
        </List>
      </Popover>

      <Box
        ref={measureRef}
        aria-hidden
        sx={{
          position: 'fixed',
          left: -10000,
          top: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          pointerEvents: 'none',
          visibility: 'hidden',
        }}
      >
        {value.map((item) => (
          <SelectionChip
            key={`measure-${item}`}
            label={item}
            muted={chipsMuted}
            measure
            onRemove={panelDisabled ? undefined : () => {}}
          />
        ))}
        <OverflowMeasureChips maxHidden={Math.max(0, value.length - 1)} muted={chipsMuted} />
      </Box>
    </Stack>
  );
}
