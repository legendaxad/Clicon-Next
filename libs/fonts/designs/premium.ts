import localFont from 'next/font/local';
import { fontVars } from './vars';

const premiumDisplay = localFont({
	src: './tenor-sans-latin.woff2',
	weight: '400',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const premiumDisplayCyrillic = localFont({
	src: './tenor-sans-cyrillic.woff2',
	weight: '400',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

const premiumText = localFont({
	src: [
		{ path: './alegreya-sans-400-latin.woff2', weight: '400' },
		{ path: './alegreya-sans-500-latin.woff2', weight: '500' },
		{ path: './alegreya-sans-700-latin.woff2', weight: '700' },
	],
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const premiumTextCyrillic = localFont({
	src: [
		{ path: './alegreya-sans-400-cyrillic.woff2', weight: '400' },
		{ path: './alegreya-sans-500-cyrillic.woff2', weight: '500' },
		{ path: './alegreya-sans-700-cyrillic.woff2', weight: '700' },
	],
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

export const premiumFonts = fontVars({
	'--display': [premiumDisplay, premiumDisplayCyrillic],
	'--text': [premiumText, premiumTextCyrillic],
});
