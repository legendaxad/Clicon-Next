import { BoardArticleCategory } from './enums/board-article.enum';
import type { ModelName } from './three/models';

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
			'Open Track Order from the top menu and enter your order ID with the email you used at checkout. If you are signed in, Dashboard > Order History shows every order with a live progress bar that updates as soon as the seller changes the status.',
	},
	{
		topic: 'order',
		question: 'How do I cancel a Clicon order?',
		answer:
			'You can cancel an order while it is still "Order Placed". Go to Dashboard > Order History, open the order and press Cancel Order. Once the seller starts packaging, please contact support and we will help you.',
	},
	{
		topic: 'order',
		question: 'Why was my cart split into several orders?',
		answer:
			'Clicon is a marketplace. When your cart has products from different sellers, each seller gets their own order so it can be packed and shipped separately. All of them share one order group code and you pay once.',
	},
	{
		topic: 'payment',
		question: 'Which payment methods can I use?',
		answer:
			'You can pay by debit or credit card, PayPal, Venmo, Amazon Pay or cash on delivery. Saved cards in Dashboard > Cards & Address make checkout faster. We only keep the last four digits of a card.',
	},
	{
		topic: 'payment',
		question: 'How do coupons work?',
		answer:
			'Enter a coupon code in the cart, for example WELCOME5 from our newsletter. The discount is shown before you pay. Some coupons need a minimum order amount and each one has an end date.',
	},
	{
		topic: 'shipping',
		question: "What are the 'Delivery Timelines'?",
		answer:
			'Most orders are packed within one business day and delivered in 2 to 5 business days. Orders over $100 ship for free. You can follow every step on the order detail page.',
	},
	{
		topic: 'shipping',
		question: 'Can I change my delivery address after ordering?',
		answer:
			'If the order is still "Order Placed", contact the support team with your order ID and the new address. After the seller ships the order the address cannot be changed.',
	},
	{
		topic: 'returns',
		question: 'How do I return my item?',
		answer:
			'You can return most items within 30 days of delivery. Send us a message from the FAQ page with your order ID and the reason, and we will send you a return label.',
	},
	{
		topic: 'returns',
		question: 'How long is the refund process?',
		answer:
			'After the seller receives the returned item, refunds are sent within 5 business days. Card refunds can take a few more days to appear on your statement.',
	},
	{
		topic: 'account',
		question: 'I forgot my password. What should I do?',
		answer:
			'Press "Forget Password" on the sign in page. We email you a 6 digit code that works for 15 minutes. Enter it with your new password and you are signed in again.',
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

/** "What can we assist you with today?" buttons on screen 24 **/
export const supportTopics: { key: string; label: string; href: string }[] = [
	{ key: 'track', label: 'Track Order', href: '/track-order' },
	{ key: 'password', label: 'Reset Password', href: '/account/forgot-password' },
	{ key: 'payment', label: 'Payment Option', href: '/cs/faq?topic=payment' },
	{ key: 'account', label: 'User & Account', href: '/cs/faq?topic=account' },
	{ key: 'wishlist', label: 'Wishlist & Compare', href: '/wishlist' },
	{ key: 'shipping', label: 'Shipping & Billing', href: '/cs/faq?topic=shipping' },
	{ key: 'cart', label: 'Shopping Cart & Wallet', href: '/cart' },
	{ key: 'seller', label: 'Sell on Clicon', href: '/cs/faq?topic=seller' },
];

export const teamMembers: { name: string; role: string; color: string }[] = [
	{ name: 'Kevin Gilbert', role: 'Chief Executive Officer', color: '#FA8232' },
	{ name: 'Kristin Watson', role: 'Assistant of CEO', color: '#2DA5F3' },
	{ name: 'Jacob Jones', role: 'Head of Designer', color: '#2DB224' },
	{ name: 'Brooklyn Simmons', role: 'UX Designer', color: '#EBC80C' },
	{ name: 'Leslie Alexander', role: 'Product Designer', color: '#EE5858' },
	{ name: 'Cameron Williamson', role: 'Head of Development', color: '#1B6392' },
	{ name: 'Jenny Wilson', role: 'Head of Marketing', color: '#9B51E0' },
	{ name: 'Darrell Steward', role: 'Customer Support Lead', color: '#475156' },
];

export const aboutFeatures: string[] = [
	'Great 24/7 customer services.',
	'600+ Dedicated employe.',
	'50+ Branches all over the world.',
	'Over 1 Million Electronics Products',
];

/** footer tags and the search box suggestions **/
export const popularTags = [
	'Game',
	'iPhone',
	'TV',
	'Asus Laptops',
	'Macbook',
	'SSD',
	'Graphics Card',
	'Power Bank',
	'Smart TV',
	'Speaker',
	'Tablet',
	'Microwave',
	'Samsung',
];
