import React, { useEffect, useState } from 'react';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import { GET_RECOMMENDED_PRODUCTS } from '../../../apollo/user/query';
import { userVar } from '../../../apollo/store';
import { Product } from '../../types/product/product';
import { readViewed } from '../../shop';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import AnimatedTitle from '../common/AnimatedTitle';

interface RecommendedProductsProps {
	title: string;
	limit?: number;
	/** stay away until there is something to base it on, instead of showing the same best sellers again **/
	onlyPersonal?: boolean;
	quickViewHandler?: (product: Product) => void;
}

/** products like the ones this shopper looked at, liked or bought. Guests: from what this browser opened **/
const RecommendedProducts = ({
	title,
	limit = 4,
	onlyPersonal = false,
	quickViewHandler,
}: RecommendedProductsProps) => {
	const user = useReactiveVar(userVar);
	const [viewedIds, setViewedIds] = useState<string[] | null>(null);

	/** LIFECYCLES **/
	useEffect(() => {
		setViewedIds(readViewed());
	}, []);

	/** APOLLO REQUESTS **/
	const { data, refetch } = useQuery(GET_RECOMMENDED_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { limit, viewedIds: viewedIds ?? [] } },
		skip: !viewedIds || (onlyPersonal && !user?._id && !viewedIds.length),
	});
	const likeProductHandler = useLikeProduct(() => refetch());
	const products: Product[] = data?.getRecommendedProducts?.list ?? [];
	if (!products.length || (onlyPersonal && !data?.getRecommendedProducts?.personal)) return null;

	return (
		<Stack className={'product-shelf'} component={'section'}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={title} />
				</Box>
				<Box className={'products-grid'}>
					{products.map((product) => (
						<ProductCard
							key={product._id}
							product={product}
							likeProductHandler={likeProductHandler}
							quickViewHandler={quickViewHandler}
						/>
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default RecommendedProducts;
