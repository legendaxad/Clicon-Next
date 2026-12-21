import { REACT_APP_API_URL } from './config';

/** image path from clicon-api uploads/ or a fallback image **/
export const getImageUrl = (path?: string, fallback: string = '/img/profile/defaultUser.svg'): string => {
	if (!path) return fallback;
	if (path.startsWith('http') || path.startsWith('/')) return path;
	return `${REACT_APP_API_URL}/${path}`;
};

export const formatPrice = (value: number, currency: string = 'USD'): string => {
	return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency }).format(value ?? 0);
};
