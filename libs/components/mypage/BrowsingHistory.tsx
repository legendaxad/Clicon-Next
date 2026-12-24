import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { Box, Pagination } from '@mui/material';
import { GET_VISITED } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import { SkeletonList } from '../common/ProductCardSkeleton';
import { useTranslation } from 'next-i18next/pages';

/** screen 33: products the member opened, newest first (View module) **/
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
		<Box className={'mypage-box'}>
			<Box className={'box-title row'}>
				<h4>{t('Browsing History')}</h4>
				<span className={'muted'}>
					{total} {t('products')}
				</span>
			</Box>
			<Box className={'history-grid'}>
				{loading && !products.length ? (
					<SkeletonList count={8} />
				) : products.length ? (
					products.map((product) => (
						<ProductCard key={product._id} product={product} likeProductHandler={likeProductHandler} />
					))
				) : (
					<p className={'box-empty'}>{t('Products you look at will show up here.')}</p>
				)}
			</Box>
			{total > searchFilter.limit && (
				<Box className={'pagination-box'}>
					<Pagination
						count={Math.ceil(total / searchFilter.limit)}
						page={searchFilter.page}
						shape="circular"
						color="primary"
						onChange={(_, page) => setSearchFilter({ ...searchFilter, page })}
					/>
				</Box>
			)}
		</Box>
	);
};

export default BrowsingHistory;
