/** HOME PAGE DESIGNS: five versions to compare at /design-1 to /design-5, listed on /design-showcase.
    The real home page is still pages/index.tsx **/

export interface DesignInfo {
	number: number;
	name: string;
	/** one line for the showcase **/
	idea: string;
	/** what to try on the page **/
	tryThis: string;
	colors: string[];
	fonts: string;
	layout: string;
	motion: string;
}

export const designs: DesignInfo[] = [
	{
		number: 1,
		name: 'Premium Tech',
		idea: 'A dark showroom with one lit product at a time, close-up photographs and calm, wide headlines.',
		tryThis: 'Swipe or use the arrows to light the next product, then point at a phone in the row of finishes.',
		colors: ['#16100e', '#5c2e1a', '#c9a56a', '#b7b2aa', '#f3ece1'],
		fonts: 'Tenor Sans, Alegreya Sans',
		layout: 'Centered stage, full-width close-ups, one quiet price list',
		motion: 'Light turns on and glides from product to product',
	},
	{
		number: 2,
		name: 'Minimal Modern',
		idea: 'White space, one typeface and the whole store in one list. The fastest way to a product.',
		tryThis: 'Point at a category in the first screen and its best product appears next to it.',
		colors: ['#ffffff', '#f4f4f4', '#6b6b6b', '#000000', '#1f5bff'],
		fonts: 'Wix Madefor Display',
		layout: 'Two columns, wide margins, large photos without frames',
		motion: 'Almost none: quick cross-fades that answer the pointer',
	},
	{
		number: 3,
		name: 'Futuristic Commerce',
		idea: 'Moving color and real 3D. The products float in a ring that you turn with your hand.',
		tryThis: 'Drag the ring of phones, then pull the slider that takes a product apart.',
		colors: ['#12073d', '#4a1dff', '#ff2e93', '#ff8a3c', '#dfe8ff'],
		fonts: 'Unbounded, Onest',
		layout: 'Full-screen scenes, tall capsules, moving rows of deals',
		motion: '3D ring, X-ray slider, color that never stands still',
	},
	{
		number: 4,
		name: 'Editorial Design',
		idea: 'A magazine you can shop. A yellow cover, big headlines and stories told with real photos and reviews.',
		tryThis: 'Scroll slowly: every spread slides over the one before it. The back page is an index of the store.',
		colors: ['#ffd02e', '#000000', '#ffffff', '#0c3b2e', '#f6b8c8'],
		fonts: 'Noto Serif Display, Literata',
		layout: 'Uneven columns, text that runs around products, full-page photos',
		motion: 'Pages cover each other like a stack of paper',
	},
	{
		number: 5,
		name: 'Creative Hybrid',
		idea: 'Shop by situation. Everything for a morning, a trip or a desk is laid out on one table, ready to take.',
		tryThis: 'Change the table, tap things to leave them out, and put the whole kit in the cart.',
		colors: ['#ff6b47', '#8fd0ff', '#ffb3d1', '#0f6d5c', '#fff6e0'],
		fonts: 'Sofia Sans Extra Condensed, Sofia Sans',
		layout: 'A flat table of products, a duel, one long price ruler',
		motion: 'Products slide to their new place when the table changes',
	},
];

export const designPath = (number: number) => `/design-${number}`;

/** "Apple iPhone 15 Pro 128GB - Natural Titanium" becomes the name and the finish: big headlines have no room for all of it **/
export const splitTitle = (title: string, brand = ''): { name: string; finish: string } => {
	const [full, finish = ''] = title.split(' - ');
	let name = full.split(', ')[0].replace(/\s\d+(GB|TB)(\s.*)?$/, '');
	if (brand && name.startsWith(`${brand} `)) {
		const rest = name.slice(brand.length + 1);
		// "OnePlus 9 Pro" and "Nothing Phone (2)" say nothing without their brand
		if (!/^(\d+ (Pro|5G)|Phone)\b/.test(rest)) name = rest;
	}
	// "… with DualSense Controller" is worth its place only while the name is short
	if (name.length > 30) name = name.replace(/\swith\s.*$/, '');
	return { name: name.trim(), finish: finish.trim() };
};
