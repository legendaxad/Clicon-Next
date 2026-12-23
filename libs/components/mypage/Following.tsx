import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Avatar, Box, Button, Pagination, Skeleton } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import moment from 'moment';
import { GET_MY_FOLLOWINGS } from '../../../apollo/user/query';
import { Following as FollowingItem } from '../../types/follow/follow';
import { FollowInquiry } from '../../types/follow/follow.input';
import { getImageUrl } from '../../utils';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import FollowButton from '../common/FollowButton';
import { useTranslation } from 'next-i18next/pages';

/** buyer: the stores they follow, each with its newest products **/
const Following = () => {
	const { t } = useTranslation('common');
	const [searchFilter, setSearchFilter] = useState<FollowInquiry>({ page: 1, limit: 5 });

	/** APOLLO REQUESTS **/
	const { data, loading, refetch } = useQuery(GET_MY_FOLLOWINGS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
	});
	const likeProductHandler = useLikeProduct(refetch);
	const followings: FollowingItem[] = data?.getMyFollowings?.list ?? [];
	const total: number = data?.getMyFollowings?.metaCounter?.[0]?.total ?? 0;

	return (
		<Box className={'mypage-box following-box'}>
			<Box className={'box-title row'}>
				<h4>{t('Following')}</h4>
				<span className={'muted'}>
					{total} {total === 1 ? t('store') : t('stores')}
				</span>
			</Box>

			<Box className={'following-list'}>
				{loading && !followings.length ? (
					[0, 1].map((key) => <Skeleton key={key} variant="rounded" height={220} />)
				) : followings.length ? (
					followings.map((item) => {
						const store = item.followingData;
						if (!store) return null;
						const storeLink = `/store?id=${item.followingId}`;
						return (
							<Box key={item._id} className={'follow-card'}>
								<Box className={'follow-head'}>
									<Link href={storeLink} className={'store-name'}>
										<Avatar
											variant="rounded"
											src={store.memberStoreLogo ? getImageUrl(store.memberStoreLogo) : undefined}
										>
											{(store.memberStoreName ?? '').slice(0, 2).toUpperCase()}
										</Avatar>
										<span>
											<strong>{store.memberStoreName}</strong>
											<em>
												{store.memberProducts} {t('products · following since')}{' '}
												{moment(item.createdAt).format('D MMM YYYY')}
											</em>
										</span>
									</Link>
									<Box className={'follow-actions'}>
										<FollowButton storeId={item.followingId} initialFollowers={store.memberFollowers} size="small" />
										<Link href={storeLink}>
											<Button size="small" className={'visit-btn'} endIcon={<ArrowForwardRoundedIcon />}>
												{t('Visit store')}
											</Button>
										</Link>
									</Box>
								</Box>
								{item.followingProducts?.length ? (
									<Box className={'follow-products'}>
										{item.followingProducts.map((product) => (
											<ProductCard key={product._id} product={product} likeProductHandler={likeProductHandler} />
										))}
									</Box>
								) : (
									<p className={'box-empty'}>{t('No products for sale right now.')}</p>
								)}
							</Box>
						);
					})
				) : (
					<Box className={'following-empty'}>
						<p>{t('You are not following any store yet.')}</p>
						<span>{t('Follow a store from its page, or with the Follow button next to "Sold by" on a product.')}</span>
						<Link href={'/shop'}>
							<Button variant="contained">{t('GO TO SHOP')}</Button>
						</Link>
					</Box>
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

export default Following;
