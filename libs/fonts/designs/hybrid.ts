import localFont from 'next/font/local';
import { fontVars } from './vars';

const hybridDisplay = localFont({
	src: './sofia-sans-extra-condensed-latin.woff2',
	weight: '1 1000',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const hybridDisplayCyrillic = localFont({
	src: './sofia-sans-extra-condensed-cyrillic.woff2',
	weight: '1 1000',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

const hybridText = localFont({
	src: './sofia-sans-latin.woff2',
	weight: '1 1000',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const hybridTextCyrillic = localFont({
	src: './sofia-sans-cyrillic.woff2',
	weight: '1 1000',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

export const hybridFonts = fontVars({
	'--display': [hybridDisplay, hybridDisplayCyrillic],
	'--text': [hybridText, hybridTextCyrillic],
});
