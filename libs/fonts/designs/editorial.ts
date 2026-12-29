import localFont from 'next/font/local';
import { fontVars } from './vars';

const editorialDisplay = localFont({
	src: './noto-serif-display-condensed-latin.woff2',
	weight: '100 900',
	declarations: [{ prop: 'font-stretch', value: '62.5% 100%' }],
	display: 'swap',
	adjustFontFallback: 'Times New Roman',
});

// only fetched when a page shows Russian letters
const editorialDisplayCyrillic = localFont({
	src: './noto-serif-display-condensed-cyrillic.woff2',
	weight: '100 900',
	declarations: [{ prop: 'font-stretch', value: '62.5% 100%' }],
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

const editorialItalic = localFont({
	src: './noto-serif-display-italic-latin.woff2',
	weight: '300 900',
	style: 'italic',
	display: 'swap',
	preload: false,
	adjustFontFallback: 'Times New Roman',
});

// only fetched when a page shows Russian letters
const editorialItalicCyrillic = localFont({
	src: './noto-serif-display-italic-cyrillic.woff2',
	weight: '300 900',
	style: 'italic',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

const editorialText = localFont({
	src: './literata-latin.woff2',
	weight: '200 900',
	display: 'swap',
	adjustFontFallback: 'Times New Roman',
});

// only fetched when a page shows Russian letters
const editorialTextCyrillic = localFont({
	src: './literata-cyrillic.woff2',
	weight: '200 900',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

export const editorialFonts = fontVars(
	{
		'--display': [editorialDisplay, editorialDisplayCyrillic],
		'--italic': [editorialItalic, editorialItalicCyrillic],
		'--text': [editorialText, editorialTextCyrillic],
	},
	'serif',
);
