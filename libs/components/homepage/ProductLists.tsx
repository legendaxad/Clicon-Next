import React from 'react';
import { useQuery } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import { GET_PRODUCTS } from '../../../apollo/user/query';
import { ProductsInquiry } from '../../types/product/product.input';
import { Product } from '../../types/product/product';
import { Direction } from '../../enums/common.enum';
import ProductRow from '../common/ProductRow';
import { useTranslation } from 'next-i18next/pages';

const ProductColumn = ({ title, input }: { title: string; input: ProductsInquiry }) => {
	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS, { fetchPolicy: 'cache-and-network', variables: { input } });
	const list: Product[] = data?.getProducts?.list ?? [];

	return (
		<Box className={'product-column'}>
			<h3>{title}</h3>
			{list.map((product) => (
				<ProductRow key={product._id} product={product} />
			))}
		</Box>
	);
};

const columns: { title: string; input: ProductsInquiry }[] = [
	{
		title: 'FLASH SALE TODAY',
		input: { page: 1, limit: 3, sort: 'productSold', direction: Direction.DESC, search: { onSale: true } },
	},
	{ title: 'BEST SELLERS', input: { page: 1, limit: 3, sort: 'productSold', direction: Direction.DESC, search: {} } },
	{ title: 'TOP RATED', input: { page: 1, limit: 3, sort: 'productRating', direction: Direction.DESC, search: {} } },
	{ title: 'NEW ARRIVAL', input: { page: 1, limit: 3, sort: 'createdAt', direction: Direction.DESC, search: {} } },
];

/** the four small lists above "Latest News" on screen 01 **/
const ProductLists = () => {
	const { t } = useTranslation('common');
	return (
		<Stack className={'product-lists'}>
			<Stack className={'container'}>
				{columns.map((column) => (
					<ProductColumn key={column.title} title={t(column.title)} input={column.input} />
				))}
			</Stack>
		</Stack>
	);
};

export default ProductLists;
