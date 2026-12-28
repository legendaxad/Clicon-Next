import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { Box, Pagination } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_VISITED } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import { SkeletonList } from '../common/ProductCardSkeleton';

/** products the member opened, newest first **/
const BrowsingHistory = () => {
	const { t } = useTranslation('common');
	const [searchFilter, setSearchFilter] = useState({ page: 1, limit: 12 });

	/** APOLLO REQUESTS **/
	const { data, loading, refetch } = useQuery(GET_VISITED, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
	});
	const likeProductHandler = useLikeProduct(refetch);
	const products: Product[] = data?.getVisited?.list ?? [];
	const total: number = data?.getVisited?.metaCounter?.[0]?.total ?? 0;

	return (
		<>
			<Box className={'account-head'}>
				<h1>{t('Recently viewed')}</h1>
			</Box>
			{!loading && !products.length ? (
				<p className={'box-empty'}>{t('Products you look at will show up here.')}</p>
			) : (
				<Box className={'products-grid'}>
					{!products.length && <SkeletonList count={6} />}
					{products.map((product) => (
						<ProductCard key={product._id} product={product} likeProductHandler={likeProductHandler} />
					))}
				</Box>
			)}
			{total > searchFilter.limit && (
				<Pagination
					className={'page-numbers'}
					count={Math.ceil(total / searchFilter.limit)}
					page={searchFilter.page}
					color="primary"
					onChange={(_, page) => setSearchFilter({ ...searchFilter, page })}
				/>
			)}
		</>
	);
};

export default BrowsingHistory;
