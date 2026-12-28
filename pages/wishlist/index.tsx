import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, Pagination, Stack } from '@mui/material';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'next-i18next/pages';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_FAVORITES } from '../../apollo/user/query';
import { userVar } from '../../apollo/store';
import { Product } from '../../libs/types/product/product';
import useLikeProduct from '../../libs/hooks/useLikeProduct';
import EmptyState from '../../libs/components/common/EmptyState';
import ProductCard from '../../libs/components/common/ProductCard';
import { SkeletonList } from '../../libs/components/common/ProductCardSkeleton';
import QuickView from '../../libs/components/product/QuickView';
import RecentlyViewed from '../../libs/components/product/RecentlyViewed';
import { productCount } from '../../libs/utils';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const LIMIT = 12;

/** the products with a heart. Taking the heart off a card removes it from the list **/
const Wishlist: NextPage = () => {
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [page, setPage] = useState<number>(1);
	const [quickView, setQuickView] = useState<Product | null>(null);

	/** APOLLO REQUESTS **/
	const { data, previousData, loading, error, refetch } = useQuery(GET_FAVORITES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page, limit: LIMIT } },
		skip: !user?._id,
	});
	const likeProductHandler = useLikeProduct(() => refetch());
	const favorites = (data ?? previousData)?.getFavorites;
	const products: Product[] = favorites?.list ?? [];
	const total: number = favorites?.metaCounter?.[0]?.total ?? 0;

	const emptyState = () => {
		if (!user?._id) {
			return (
				<EmptyState
					icon={<FavoriteBorderRoundedIcon />}
					title={t('Keep what you like')}
					text={t('Sign in to save products and find them here later.') as string}
				>
					<Link href={'/account/join?referrer=/wishlist'}>
						<Button variant="contained" component={'span'}>
							{t('Sign In')}
						</Button>
					</Link>
				</EmptyState>
			);
		}
		if (error && !products.length) {
			return (
				<EmptyState title={t('We could not load your wishlist')}>
					<Button variant="contained" onClick={() => refetch()}>
						{t('Try again')}
					</Button>
				</EmptyState>
			);
		}
		return (
			<EmptyState
				icon={<FavoriteBorderRoundedIcon />}
				title={t('Your wishlist is empty')}
				text={t('Tap the heart on any product to save it.') as string}
			>
				<Link href={'/shop'}>
					<Button variant="contained" component={'span'}>
						{t('Start shopping')}
					</Button>
				</Link>
			</EmptyState>
		);
	};

	return (
		<Stack className={'wishlist-page'}>
			{total > 0 && (
				<Box className={'container page-title'}>
					<h1>{t('Wishlist')}</h1>
					<p>{productCount(t, total)}</p>
				</Box>
			)}
			<Box className={'container column'}>
				{products.length > 0 || (loading && !!user?._id) ? (
					<Box className={'products-grid'} aria-busy={loading}>
						{products.length === 0 && <SkeletonList count={4} />}
						{products.map((product) => (
							<ProductCard
								key={product._id}
								product={product}
								likeProductHandler={likeProductHandler}
								quickViewHandler={setQuickView}
							/>
						))}
					</Box>
				) : (
					emptyState()
				)}
				{total > LIMIT && (
					<Pagination
						className={'page-numbers'}
						page={page}
						count={Math.ceil(total / LIMIT)}
						onChange={(_, value) => setPage(value)}
						color="primary"
					/>
				)}
			</Box>
			<RecentlyViewed />
			<QuickView product={quickView} onClose={() => setQuickView(null)} />
		</Stack>
	);
};

export default withLayoutBasic(Wishlist);
