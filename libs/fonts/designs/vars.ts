import type { CSSProperties } from 'react';
import type { NextFont } from 'next/dist/compiled/@next/font';

const system = {
	sans: `system-ui, -apple-system, 'Segoe UI', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif`,
	serif: `'Iowan Old Style', 'AppleMyungjo', 'Batang', 'Noto Serif KR', Georgia, serif`,
};

/** turns [latin, cyrillic] pairs into CSS variables for one design. Korean falls back to the system font **/
export const fontVars = (fonts: { [name: string]: [NextFont, NextFont] }, kind: keyof typeof system = 'sans') =>
	Object.fromEntries(
		Object.entries(fonts).map(([name, [latin, cyrillic]]) => {
			const [first, ...fallback] = latin.style.fontFamily.split(',');
			return [name, [first, cyrillic.style.fontFamily.split(',')[0], ...fallback, system[kind]].join(', ')];
		}),
	) as CSSProperties;
