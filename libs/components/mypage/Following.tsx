import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Avatar, Box, Button, Pagination, Skeleton } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_MY_FOLLOWINGS } from '../../../apollo/user/query';
import { Following as FollowingItem } from '../../types/follow/follow';
import { FollowInquiry } from '../../types/follow/follow.input';
import { getImageUrl, productCount } from '../../utils';
import EmptyState from '../common/EmptyState';
import FollowButton from '../common/FollowButton';
import ProductRow from '../common/ProductRow';

/** the stores this member follows, each with its newest products **/
const Following = () => {
	const { t } = useTranslation('common');
	const [searchFilter, setSearchFilter] = useState<FollowInquiry>({ page: 1, limit: 5 });

	/** APOLLO REQUESTS **/
	const { data, loading } = useQuery(GET_MY_FOLLOWINGS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
	});
	const followings: FollowingItem[] = data?.getMyFollowings?.list ?? [];
	const total: number = data?.getMyFollowings?.metaCounter?.[0]?.total ?? 0;

	return (
		<>
			<Box className={'account-head'}>
				<h1>{t('Following')}</h1>
			</Box>
			{loading && !followings.length && <Skeleton variant="rounded" height={280} />}
			{!loading && !followings.length && (
				<EmptyState
					title={t('You are not following any store yet.')}
					text={t('Follow a store from its page and see its new products here.') as string}
				>
					<Link href={'/shop'}>
						<Button variant="contained" component={'span'}>
							{t('Start shopping')}
						</Button>
					</Link>
				</EmptyState>
			)}
			{followings.map((item) => {
				const store = item.followingData;
				if (!store) return null;
				return (
					<Box key={item._id} className={'account-part followed-store'}>
						<Box className={'store-line'}>
							<Link href={`/store?id=${item.followingId}`} className={'store-name'}>
								<Avatar variant="rounded" src={store.memberStoreLogo ? getImageUrl(store.memberStoreLogo) : undefined}>
									{(store.memberStoreName ?? '').slice(0, 2).toUpperCase()}
								</Avatar>
								<span>
									<strong>{store.memberStoreName}</strong>
									<em>{productCount(t, store.memberProducts)}</em>
								</span>
							</Link>
							<FollowButton storeId={item.followingId} initialFollowers={store.memberFollowers} size="small" />
						</Box>
						{item.followingProducts?.length ? (
							<Box className={'row-grid'}>
								{item.followingProducts.map((product) => (
									<ProductRow key={product._id} product={product} />
								))}
							</Box>
						) : (
							<p className={'box-empty'}>{t('No products for sale right now.')}</p>
						)}
					</Box>
				);
			})}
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

export default Following;
