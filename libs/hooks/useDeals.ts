import { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../apollo/user/query';
import { Product } from '../types/product/product';
import { Direction } from '../enums/common.enum';
import { getDiscountPercent } from '../shop';

/** products on sale that are in stock, the biggest discount first. The API can't sort by that **/
const useDeals = (): Product[] => {
	const { data } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: 40,
				sort: 'productRank',
				direction: Direction.DESC,
				search: { onSale: true, inStock: true },
			},
		},
	});
	return useMemo(
		() =>
			[...(data?.getProducts?.list ?? [])].sort(
				(a: Product, b: Product) => getDiscountPercent(b) - getDiscountPercent(a),
			),
		[data],
	);
};

export default useDeals;
