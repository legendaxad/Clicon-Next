import { Direction } from './enums/common.enum';
import { ProductLabel } from './enums/product.enum';
import { PISearch, ProductsInquiry } from './types/product/product.input';
import { T } from './types/common';

/** SHOP FILTER: the page address holds every choice, so a filtered list can be shared and "back" finds it again **/

export const SHOP_LIMIT = 24;
/** stands for "no upper price" **/
export const PRICE_LIMIT = 1000000;

export const sortOptions = [
	{ key: 'popular', label: 'Most Popular', sort: 'productRank', direction: Direction.DESC },
	{ key: 'newest', label: 'Newest', sort: 'createdAt', direction: Direction.DESC },
	{ key: 'price', label: 'Price: Low to High', sort: 'productFinalPrice', direction: Direction.ASC },
	{ key: 'price-down', label: 'Price: High to Low', sort: 'productFinalPrice', direction: Direction.DESC },
	{ key: 'rating', label: 'Top Rated', sort: 'productRating', direction: Direction.DESC },
	{ key: 'bestselling', label: 'Best Selling', sort: 'productSold', direction: Direction.DESC },
];

const toList = (value: unknown): string[] =>
	(Array.isArray(value) ? value : [value]).filter((ele): ele is string => typeof ele === 'string' && !!ele);
const toNumber = (value: unknown): number | undefined => {
	const number = Number(toList(value)[0]);
	return Number.isFinite(number) && number > 0 ? number : undefined;
};

/** address => what the API gets. Anything unknown in the address is left out **/
export const readFilter = (query: T): ProductsInquiry => {
	const search: PISearch = {};
	const [category] = toList(query.category);
	const [text] = toList(query.text);
	const brandList = toList(query.brand);
	const tagList = toList(query.tag);
	const labels: string[] = Object.values(ProductLabel);
	const labelList = toList(query.label).filter((ele) => labels.includes(ele)) as ProductLabel[];
	const start = toNumber(query.min);
	const end = toNumber(query.max);
	const rating = toNumber(query.rating);

	if (category && /^[a-f\d]{24}$/i.test(category)) search.categoryId = category;
	if (text) search.text = text.slice(0, 100);
	if (brandList.length) search.brandList = brandList;
	if (tagList.length) search.tagList = tagList;
	if (labelList.length) search.labelList = labelList;
	if (start || end) search.pricesRange = { start: start ?? 0, end: end ?? PRICE_LIMIT };
	if (rating) search.minRating = Math.min(Math.floor(rating), 5);
	if (query.onSale === 'true' || query.sale) search.onSale = true;
	if (query.inStock === 'true') search.inStock = true;

	const option = sortOptions.find((ele) => ele.key === query.sort) ?? sortOptions[0];
	return {
		page: Math.floor(toNumber(query.page) ?? 1),
		limit: SHOP_LIMIT,
		sort: option.sort,
		direction: option.direction,
		search,
	};
};

export const sortKeyOf = (filter: ProductsInquiry): string =>
	(sortOptions.find((ele) => ele.sort === filter.sort && ele.direction === filter.direction) ?? sortOptions[0]).key;

/** what the API gets => address. Default values stay out of it **/
export const writeFilter = (filter: ProductsInquiry): string => {
	const { search } = filter;
	const params = new URLSearchParams();
	if (search.text) params.set('text', search.text);
	if (search.categoryId) params.set('category', search.categoryId);
	search.brandList?.forEach((ele) => params.append('brand', ele));
	search.tagList?.forEach((ele) => params.append('tag', ele));
	search.labelList?.forEach((ele) => params.append('label', ele));
	if (search.pricesRange?.start) params.set('min', String(search.pricesRange.start));
	if (search.pricesRange && search.pricesRange.end < PRICE_LIMIT) params.set('max', String(search.pricesRange.end));
	if (search.minRating) params.set('rating', String(search.minRating));
	if (search.onSale) params.set('onSale', 'true');
	if (search.inStock) params.set('inStock', 'true');
	const sort = sortKeyOf(filter);
	if (sort !== sortOptions[0].key) params.set('sort', sort);
	if (filter.page > 1) params.set('page', String(filter.page));
	const result = params.toString();
	return result ? `/shop?${result}` : '/shop';
};

/** new search with one change; empty values disappear, and the list starts at page 1 again **/
export const changeSearch = (filter: ProductsInquiry, patch: Partial<PISearch>): ProductsInquiry => {
	const search: T = { ...filter.search, ...patch };
	Object.keys(search).forEach((key) => {
		const value = search[key];
		if (value === undefined || value === false || (Array.isArray(value) && !value.length)) delete search[key];
	});
	return { ...filter, page: 1, search };
};

export const toggleValue = (list: string[] | undefined, value: string): string[] => {
	const current = list ?? [];
	return current.includes(value) ? current.filter((ele) => ele !== value) : [...current, value];
};
