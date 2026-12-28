import { changeSearch, PRICE_LIMIT, readFilter, sortKeyOf, toggleValue, writeFilter } from './shopFilter';

const query = (address: string) => {
	const params = new URLSearchParams(address.split('?')[1] ?? '');
	const result: { [key: string]: string | string[] } = {};
	Array.from(new Set(params.keys())).forEach((key) => {
		const list = params.getAll(key);
		result[key] = list.length > 1 ? list : list[0];
	});
	return result;
};

describe('shop filter in the address', () => {
	it('gives an empty search for a plain address', () => {
		const filter = readFilter({});
		expect(filter.search).toEqual({});
		expect(filter.page).toBe(1);
		expect(writeFilter(filter)).toBe('/shop');
	});

	it('survives the way into the address and back', () => {
		const address =
			'/shop?text=pro+max&category=65f0c0ffee65f0c0ffee65f0&brand=Apple&brand=LG&tag=Game&min=50&max=900&rating=4&onSale=true&inStock=true&sort=price&page=3';
		expect(writeFilter(readFilter(query(address)))).toBe(address);
	});

	it('leaves out what the API would refuse', () => {
		const filter = readFilter({ category: 'x', rating: '99', min: 'abc', page: '-2', label: 'NOPE', sort: 'hack' });
		expect(filter.search).toEqual({ minRating: 5 });
		expect(filter.page).toBe(1);
		expect(sortKeyOf(filter)).toBe('popular');
	});

	it('reads a price with only one end', () => {
		expect(readFilter({ min: '100' }).search.pricesRange).toEqual({ start: 100, end: PRICE_LIMIT });
		expect(readFilter({ max: '100' }).search.pricesRange).toEqual({ start: 0, end: 100 });
	});

	it('still opens the old sale links', () => {
		expect(readFilter({ sale: 'true' }).search.onSale).toBe(true);
	});

	it('goes back to page 1 and drops empty values on a change', () => {
		const filter = readFilter({ page: '4', brand: 'Apple' });
		const next = changeSearch(filter, { brandList: toggleValue(filter.search.brandList, 'Apple'), inStock: true });
		expect(next.page).toBe(1);
		expect(next.search).toEqual({ inStock: true });
	});
});
