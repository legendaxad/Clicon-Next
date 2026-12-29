import { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { GET_PRODUCTS } from '../../../../apollo/user/query';
import { Product } from '../../../types/product/product';

export interface DesignProducts {
	/** the products that are on sale now, by SKU **/
	products: { [sku: string]: Product | undefined };
	loading: boolean;
	failed: boolean;
	refetch: () => Promise<unknown>;
}

/** the catalog products one design shows, asked for by SKU in a single request **/
const useDesignProducts = (skuList: string[]): DesignProducts => {
	const { data, error, refetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: skuList.length, search: { skuList } } },
	});
	const products = useMemo(() => {
		const list: Product[] = data?.getProducts?.list ?? [];
		return Object.fromEntries(list.map((ele) => [ele.productSku, ele]));
	}, [data]);

	return { products, loading: !data && !error, failed: !!error && !data, refetch };
};

export default useDesignProducts;
