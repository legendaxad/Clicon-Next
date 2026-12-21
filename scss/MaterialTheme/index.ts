import { common } from '@mui/material/colors';
import shadow from './shadow';
import typography from './typography';

/**
 * CLICON COLORS (Figma variables)
 * Primary/500 #FA8232, Secondary/700 #1B6392, Secondary/500 #2DA5F3, Warning/500 #EBC80C
 * Gray/900 #191C1F, Gray/700 #475156, Gray/600 #5F6C72, Gray/500 #77878F, Gray/100 #E4E7E9, Gray/50 #F2F4F5
 */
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
				borderRadius: '2px',
				boxShadow: 'none',
				textTransform: 'uppercase' as const,
				'&:hover': { boxShadow: 'none' },
			},
		},
	},
	MuiOutlinedInput: {
		styleOverrides: {
			root: {
				borderRadius: '2px',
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
			main: '#FA8232',
		},
		secondary: {
			main: '#1B6392',
			light: '#2DA5F3',
		},
		warning: {
			main: '#EBC80C',
		},
		text: {
			primary: '#191C1F',
			secondary: '#5F6C72',
		},
		divider: '#E4E7E9',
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
			default: '#111418',
			paper: '#191C1F',
		},
		primary: {
			contrastText: '#ffffff',
			main: '#FA8232',
		},
		secondary: {
			main: '#2DA5F3',
		},
		warning: {
			main: '#EBC80C',
		},
		text: {
			primary: '#F2F4F5',
			secondary: '#ADB7BC',
		},
		divider: '#303639',
	},
	components,
	shadow,
	typography,
};
