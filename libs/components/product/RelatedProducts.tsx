import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Stack } from '@mui/material';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { PISearch } from '../../types/product/product.input';
import { Direction } from '../../enums/common.enum';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import AnimatedTitle from '../common/AnimatedTitle';

interface RelatedProductsProps {
	title: string;
	href: string;
	search: PISearch;
	exceptId: string;
	quickViewHandler?: (product: Product) => void;
}

const COUNT = 4;

/** four products with something in common: the category, the brand or the seller **/
const RelatedProducts = ({ title, href, search, exceptId, quickViewHandler }: RelatedProductsProps) => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data, refetch } = useQuery(GET_PRODUCTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit: COUNT + 1, sort: 'productRank', direction: Direction.DESC, search } },
	});
	const likeProductHandler = useLikeProduct(() => refetch());
	const products: Product[] = (data?.getProducts?.list ?? [])
		.filter((ele: Product) => ele._id !== exceptId)
		.slice(0, COUNT);
	if (!products.length) return null;

	return (
		<Stack className={'product-shelf'} component={'section'}>
			<Box className={'section-head'}>
				<AnimatedTitle text={title} />
				<Link href={href}>{t('See all')}</Link>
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
		</Stack>
	);
};

export default RelatedProducts;
