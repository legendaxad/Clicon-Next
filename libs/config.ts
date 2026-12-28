export const REACT_APP_API_URL = `${process.env.REACT_APP_API_URL}`;

export const Messages = {
	error1: 'Something went wrong!',
	error2: 'Please login first!',
	error3: 'Please fulfill all inputs!',
	error4: 'Message is empty!',
	error5: 'Only images with jpeg, jpg, png, webp format allowed!',
	error6: 'Passwords do not match!',
	error7: 'Please accept the Terms of Condition and Privacy Policy.',
	error8: 'Please enter the 6 digit code from the email.',
	error9: 'Password must be 8 to 30 characters.',
};

export const supportPhone = '+1-202-555-0104';
export const supportEmail = 'support@clicon.com';

/** a new code can be asked for after this many seconds (same as clicon-api CODE_RESEND_SECONDS) **/
export const CODE_RESEND_SECONDS = 60;

/** same as clicon-api LOW_STOCK_LIMIT **/
export const LOW_STOCK_LIMIT = 5;

/** same set as next-i18next.config.js, each name is written in its own language **/
export const languages: { code: string; label: string; name: string }[] = [
	{ code: 'en', label: 'Eng', name: 'English' },
	{ code: 'kr', label: 'Kor', name: '한국어' },
	{ code: 'ru', label: 'Rus', name: 'Русский' },
];

/** below this window width the store uses the mobile tree (#mobile-wrap); keep in sync with $mobile-max in scss/variables.scss **/
export const MOBILE_MAX_WIDTH = 1199;

/** same as clicon-api: standard shipping is free from this amount (USD) **/
export const FREE_SHIPPING_FROM = 100;
