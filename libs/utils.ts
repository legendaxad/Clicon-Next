import type { NextRouter } from 'next/router';
import type { TFunction } from 'i18next';
import { REACT_APP_API_URL } from './config';
import { storeThemeVar } from '../apollo/store';

/** image path from clicon-api uploads/ or a fallback image **/
export const getImageUrl = (path?: string, fallback: string = '/img/profile/defaultUser.svg'): string => {
	if (!path) return fallback;
	if (path.startsWith('http') || path.startsWith('/')) return path;
	return `${REACT_APP_API_URL}/${path}`;
};

export const formatPrice = (value: number, currency: string = 'USD'): string => {
	return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(value ?? 0);
};

/** switch the page language like nestar-client: remember it, then reload the same page in that locale **/
export const changeLanguage = async (router: NextRouter, locale: string) => {
	localStorage.setItem('locale', locale);
	await router.push(router.asPath, router.asPath, { locale: locale, scroll: false });
};

/** store light/dark mode, saved like the language; _app puts the class on <html> **/
export const changeStoreTheme = (mode: 'light' | 'dark') => {
	localStorage.setItem('storeTheme', mode);
	storeThemeVar({ mode });
};

/** "1 product", "12 products": one text for one, another for the rest **/
export const productCount = (t: TFunction, n: number): string =>
	n === 1 ? t('1 product') : t('{{n}} products', { n });
