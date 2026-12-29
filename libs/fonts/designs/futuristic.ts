import localFont from 'next/font/local';
import { fontVars } from './vars';

const futuristicDisplay = localFont({
	src: './unbounded-latin.woff2',
	weight: '200 900',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const futuristicDisplayCyrillic = localFont({
	src: './unbounded-cyrillic.woff2',
	weight: '200 900',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

const futuristicText = localFont({
	src: './onest-latin.woff2',
	weight: '100 900',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const futuristicTextCyrillic = localFont({
	src: './onest-cyrillic.woff2',
	weight: '100 900',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

export const futuristicFonts = fontVars({
	'--display': [futuristicDisplay, futuristicDisplayCyrillic],
	'--text': [futuristicText, futuristicTextCyrillic],
});
