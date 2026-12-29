import localFont from 'next/font/local';
import { fontVars } from './vars';

const minimalDisplay = localFont({
	src: './wix-madefor-display-latin.woff2',
	weight: '400 800',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const minimalDisplayCyrillic = localFont({
	src: './wix-madefor-display-cyrillic.woff2',
	weight: '400 800',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

export const minimalFonts = fontVars({
	'--display': [minimalDisplay, minimalDisplayCyrillic],
});
