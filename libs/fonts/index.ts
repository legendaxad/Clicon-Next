import localFont from 'next/font/local';

/**
 * CLICON FONTS, served from our own site (licences next to the files)
 * Archivo at 116% width for headlines, Geist for everything else. Korean falls back to the system font.
 */
const display = localFont({
	src: './archivo-expanded-latin.woff2',
	weight: '500 800',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

const text = localFont({
	src: './geist-latin.woff2',
	weight: '100 900',
	display: 'swap',
	adjustFontFallback: 'Arial',
});

// only fetched when a page shows Russian letters
const textCyrillic = localFont({
	src: './geist-cyrillic.woff2',
	weight: '100 900',
	display: 'swap',
	preload: false,
	adjustFontFallback: false,
});

const firstName = (family: string) => family.split(',')[0];
const system = `system-ui, -apple-system, 'Segoe UI', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif`;
const fallback = (family: string) => family.split(',').slice(1).join(',');

export const fontText = [
	firstName(text.style.fontFamily),
	firstName(textCyrillic.style.fontFamily),
	fallback(text.style.fontFamily),
	system,
]
	.filter(Boolean)
	.join(', ');

export const fontDisplay = [
	firstName(display.style.fontFamily),
	firstName(textCyrillic.style.fontFamily),
	fallback(display.style.fontFamily),
	system,
]
	.filter(Boolean)
	.join(', ');
