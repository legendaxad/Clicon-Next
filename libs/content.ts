import { BoardArticleCategory } from './enums/board-article.enum';
import type { ModelName } from './three/models';
import type { Category } from './types/category/category';

/** static text for the blog, help center, FAQ and about pages (screens 21-26) **/

export const articleCategoryLabels: { [key in BoardArticleCategory]: string } = {
	[BoardArticleCategory.NEWS]: 'Tech News',
	[BoardArticleCategory.REVIEWS]: 'Product Reviews',
	[BoardArticleCategory.GUIDES]: 'Buying Guides',
	[BoardArticleCategory.DEALS]: 'Deals & Offers',
	[BoardArticleCategory.GAMING]: 'Gaming',
};

export const articleSortOptions = [
	{ label: 'Newest', sort: 'createdAt' },
	{ label: 'Most Viewed', sort: 'articleViews' },
	{ label: 'Most Liked', sort: 'articleLikes' },
	{ label: 'Most Discussed', sort: 'articleComments' },
];

/** products with a 360° view, by productSku. A new one needs a model in libs/three/models.ts **/
export const productModels: { [productSku: string]: ModelName } = {
	'PS5-DISC': 'playstation',
	'DRN-4K-W': 'drone',
	'XBX-ELITE2': 'controller',
	'IPH-11-64': 'iphone11',
	'IPH-15P-128': 'iphone15pro',
	'SAM-A71': 'galaxyA71',
	'SAM-S21': 'galaxyS21',
	'SAM-S24U-256': 'galaxyS24ultra',
	'SAM-ZF5-256': 'galaxyZflip5',
	'GGL-PX6P': 'pixel6pro',
	'GGL-PX8-128': 'pixel8',
	'OP-9PRO': 'oneplus9pro',
	'VIVO-Y51': 'vivoY51',
	'SNY-XP1': 'xperia1',
	'SNY-XP1-256': 'xperia1',
	'MI-14-256': 'xiaomi14',
	'NTH-P2-256': 'nothing2',
	'MBA-M2-256': 'laptop',
	'BEATS-SOLO3': 'headphones',
	'AMZ-HP-01': 'headphones',
};

export interface FaqItem {
	topic: string;
	question: string;
	answer: string;
}

export const faqTopics: { key: string; label: string }[] = [
	{ key: 'order', label: 'Orders' },
	{ key: 'payment', label: 'Payment' },
	{ key: 'shipping', label: 'Shipping' },
	{ key: 'returns', label: 'Returns & Refunds' },
	{ key: 'account', label: 'Account' },
	{ key: 'seller', label: 'Selling on Clicon' },
];

export const faqs: FaqItem[] = [
	{
		topic: 'order',
		question: 'How do I track my order?',
		answer:
			'Open Track Order at the top of the page and enter your order number with the email you used at checkout. If you are signed in, My Account > Order History shows all your orders, and each one updates by itself when the seller changes its status.',
	},
	{
		topic: 'order',
		question: 'How do I cancel a Clicon order?',
		answer:
			'You can cancel an order until the seller starts packing it. Go to My Account > Order History, open the order and choose Cancel order. If you already paid, the money goes back the way it came. After that, write to support and we will help you.',
	},
	{
		topic: 'order',
		question: 'Why was my cart split into several orders?',
		answer:
			'Clicon is a marketplace. When your cart has products from different sellers, each seller gets their own order so it can be packed and shipped separately. You still pay only once.',
	},
	{
		topic: 'payment',
		question: 'Which payment methods can I use?',
		answer:
			'The checkout shows the ways to pay that are open right now. Card payments happen on a secure page from Stripe, so your card number never reaches Clicon. With cash on delivery you pay when the order arrives.',
	},
	{
		topic: 'payment',
		question: 'How do coupons work?',
		answer:
			'Enter the code in the cart and the discount shows before you pay. Some coupons need a minimum order amount, and each one has an end date.',
	},
	{
		topic: 'payment',
		question: 'How do points work?',
		answer:
			'You earn 1 point for every dollar once an order is delivered. 100 points take $1 off, and points can pay for up to half of an order. Your balance is in My Account > Points.',
	},
	{
		topic: 'shipping',
		question: 'How long does delivery take, and what does it cost?',
		answer:
			'Standard delivery takes about 5 days. It is free from $100 and costs $10 below that. Express delivery takes about 2 days and costs $25. The checkout shows the expected date before you order.',
	},
	{
		topic: 'shipping',
		question: 'Can I change my delivery address after ordering?',
		answer:
			'Write to support with your order number and the new address before the seller ships the order. After that the address cannot be changed.',
	},
	{
		topic: 'returns',
		question: 'How do I return my item?',
		answer:
			'You can send most items back within 30 days of delivery. Write to support with your order number and the reason, and we will tell you where to send it.',
	},
	{
		topic: 'returns',
		question: 'How long is the refund process?',
		answer:
			'We send the refund once the seller has the item back. Banks can take a few more days to show it on your card statement.',
	},
	{
		topic: 'account',
		question: 'I forgot my password. What should I do?',
		answer:
			'Choose "Forgot password" on the sign in page. We email you a 6 digit code that works for 15 minutes. Enter it with your new password and you can sign in again.',
	},
	{
		topic: 'account',
		question: 'Why should I verify my email?',
		answer:
			'A verified email makes sure order updates and password codes reach you. Open the menu under your name and choose "Verify your email" to get a code.',
	},
	{
		topic: 'seller',
		question: 'How do I start selling on Clicon?',
		answer:
			'Create an account and tick "I want to sell on Clicon". Fill in your store name and details. The Clicon team reviews every new store, and you can add products as soon as your store is approved.',
	},
	{
		topic: 'seller',
		question: 'How do I change my shop name?',
		answer:
			'Sign in as a seller and open Seller Center > Store Settings. You can change the store name, description and logo at any time.',
	},
];

/** shortcuts on the support page **/
export const supportTopics: { key: string; label: string; href: string }[] = [
	{ key: 'track', label: 'Track an order', href: '/track-order' },
	{ key: 'returns', label: 'Returns & Refunds', href: '/cs/faq?topic=returns' },
	{ key: 'shipping', label: 'Shipping', href: '/cs/faq?topic=shipping' },
	{ key: 'payment', label: 'Payment', href: '/cs/faq?topic=payment' },
	{ key: 'account', label: 'Account', href: '/cs/faq?topic=account' },
	{ key: 'password', label: 'Reset Password', href: '/account/forgot-password' },
	{ key: 'wishlist', label: 'Wishlist & Compare', href: '/wishlist' },
	{ key: 'seller', label: 'Selling on Clicon', href: '/cs/faq?topic=seller' },
];

/** how Clicon works, on the about page. Only things the store really does **/
export const aboutPoints: { title: string; text: string }[] = [
	{
		title: 'Every seller is checked first',
		text: 'A new store waits for our approval before it can list a single product.',
	},
	{
		title: 'The total never surprises you',
		text: 'Shipping, tax and discounts are on screen before you order, and that is the amount you pay.',
	},
	{
		title: 'Your card stays with the bank',
		text: 'Card payments happen on a secure page from Stripe. Clicon never sees or keeps your card number.',
	},
	{
		title: 'You always know where it is',
		text: 'Each order shows its latest step the moment the seller updates it, with or without an account.',
	},
];

/** groups of the "All products" menu, by categorySlug. Categories an admin adds later land in the last group **/
const categoryGroups: { label: string; slugs: string[] }[] = [
	{ label: 'Work & Create', slugs: ['computer-laptop', 'computer-accessories', 'camera-photo'] },
	{
		label: 'Phones & Wearables',
		slugs: ['smartphone', 'headphone', 'mobile-accessories', 'wearable-technology', 'watches-accessories'],
	},
	{
		label: 'Home & Entertainment',
		slugs: ['gaming-console', 'electronics-devices', 'tv-home-appliances', 'gps-navigation'],
	},
];

export const groupCategories = (categories: Category[]): { label: string; categories: Category[] }[] => {
	const known = categoryGroups.flatMap((ele) => ele.slugs);
	const groups = categoryGroups.map((group) => ({
		label: group.label,
		categories: group.slugs
			.map((slug) => categories.find((ele) => ele.categorySlug === slug))
			.filter((ele): ele is Category => !!ele),
	}));
	const rest = categories.filter((ele) => !known.includes(ele.categorySlug));
	if (rest.length) groups.push({ label: 'More', categories: rest });
	return groups.filter((ele) => ele.categories.length > 0);
};

/** ready-made views of the shop, each one is a real filter **/
export const collections: { label: string; href: string }[] = [
	{ label: 'New arrivals', href: '/shop?sort=newest' },
	{ label: 'Best sellers', href: '/shop?sort=bestselling' },
	{ label: 'Deals', href: '/shop?onSale=true' },
	{ label: 'Top rated', href: '/shop?rating=4&sort=rating' },
	{ label: 'Under $100', href: '/shop?max=100' },
];

/** the home hero: catalog products that have a 3D model. The picture is the same model, drawn once **/
export const heroProducts: { sku: string; label: string; model: ModelName; image: string }[] = [
	{ sku: 'PS5-DISC', label: 'Console', model: 'playstation', image: '/img/hero/playstation.webp' },
	{ sku: 'XBX-ELITE2', label: 'Controller', model: 'controller', image: '/img/hero/controller.webp' },
	{ sku: 'DRN-4K-W', label: 'Drone', model: 'drone', image: '/img/hero/drone.webp' },
];

/** first questions the assistant offers **/
export const assistantQuestions: string[] = [
	'A laptop for video editing',
	'Compare two phones under $400',
	'What does refresh rate mean?',
	'A gift for a gamer, up to $100',
];

/** the same on a product page **/
export const productQuestions: string[] = [
	'Is this right for me?',
	'What do the specs mean in plain words?',
	'Is there something cheaper that is as good?',
	'What do buyers say about it?',
];
