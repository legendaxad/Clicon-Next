import { common } from '@mui/material/colors';
import shadow from './shadow';
import typography from './typography';

/** CLICON COLORS: same values as scss/variables.scss (MUI needs plain hex for its own color math) **/
const components = {
	MuiTypography: {
		styleOverrides: {
			root: {
				letterSpacing: '0',
			},
		},
	},
	MuiLink: {
		styleOverrides: {
			root: {
				textDecoration: 'none',
			},
		},
	},
	MuiContainer: {
		styleOverrides: {
			root: {
				maxWidth: 'inherit',
				padding: '0',
				'@media (min-width: 600px)': {
					paddingLeft: 0,
					paddingRight: 0,
				},
			},
		},
	},
	MuiButton: {
		styleOverrides: {
			root: {
				minWidth: 'auto',
				lineHeight: '1.2',
				borderRadius: '10px',
				boxShadow: 'none',
				textTransform: 'none' as const,
				'&:hover': { boxShadow: 'none' },
			},
		},
	},
	MuiOutlinedInput: {
		styleOverrides: {
			root: {
				borderRadius: '10px',
			},
		},
	},
	MuiFormControl: {
		styleOverrides: {
			root: {
				width: '100%',
			},
		},
	},
	MuiFormControlLabel: {
		styleOverrides: {
			root: {
				marginRight: '0',
			},
		},
	},
	MuiPaper: {
		styleOverrides: {
			rounded: { borderRadius: '14px' },
		},
	},
	MuiDialog: {
		styleOverrides: {
			paper: { borderRadius: '20px' },
		},
	},
	MuiMenuItem: {
		styleOverrides: {
			root: { borderRadius: '8px', fontSize: 14, minHeight: 40 },
		},
	},
	MuiTooltip: {
		styleOverrides: {
			tooltip: { backgroundColor: '#262A31', fontSize: 12, borderRadius: '8px', padding: '6px 10px' },
		},
	},
	MuiChip: {
		styleOverrides: {
			root: {
				fontWeight: 600,
			},
		},
	},
};

/**
 * LIGHT THEME (DEFAULT)
 */
export const light = {
	palette: {
		mode: 'light',
		background: {
			default: '#FFFFFF',
			paper: common.white,
		},
		primary: {
			contrastText: '#ffffff',
			main: '#1F5BFF',
		},
		secondary: {
			main: '#14171C',
			light: '#1F5BFF',
		},
		warning: {
			main: '#F2B01E',
		},
		text: {
			primary: '#0F1216',
			secondary: '#565D69',
		},
		divider: '#E3E6EB',
	},
	components,
	shadow,
	typography,
};

/**
 * DARK THEME (admin and seller panels)
 */
export const dark = {
	palette: {
		mode: 'dark',
		background: {
			default: '#0B0D11',
			paper: '#14171C',
		},
		primary: {
			contrastText: '#ffffff',
			main: '#346AFF',
		},
		secondary: {
			main: '#86A6FF',
		},
		warning: {
			main: '#F2B01E',
		},
		text: {
			primary: '#F2F4F7',
			secondary: '#A8AFBB',
		},
		divider: '#2A2F38',
	},
	components,
	shadow,
	typography,
};
