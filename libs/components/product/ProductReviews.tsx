import React, { useState } from 'react';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import { Avatar, Box, Button, LinearProgress, Rating } from '@mui/material';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { GET_PRODUCT_REVIEWS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { Review, Reviews } from '../../types/review/review';
import { getImageUrl } from '../../utils';
import { useTranslation } from 'next-i18next/pages';

const PAGE_SIZE = 5;

/** REVIEW tab of product detail (08): summary, 5 to 1 star bars and the buyer reviews **/
const ProductReviews = ({ product }: { product: Product }) => {
	const { t } = useTranslation('common');
	const [rating, setRating] = useState<number | undefined>(undefined);
	const [limit, setLimit] = useState<number>(PAGE_SIZE);

	/** APOLLO REQUESTS **/
	const { data, loading } = useQuery(GET_PRODUCT_REVIEWS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page: 1, limit, search: { productId: product._id, reviewRating: rating } } },
		notifyOnNetworkStatusChange: true,
	});
	const reviews: Reviews | undefined = data?.getProductReviews;
	const list: Review[] = reviews?.list ?? [];
	const total = reviews?.metaCounter?.[0]?.total ?? 0;
	const allCount = (reviews?.ratingCounts ?? []).reduce((sum, ele) => sum + ele.count, 0);
	const average = reviews?.averageRating ?? product.productRating;

	/** HANDLERS **/
	const filterHandler = (value?: number) => {
		setRating(rating === value ? undefined : value);
		setLimit(PAGE_SIZE);
	};

	return (
		<Box className={'product-reviews'}>
			<Box className={'review-summary'}>
				<Box className={'score'}>
					<strong>{average.toFixed(1)}</strong>
					<Rating value={average} precision={0.1} readOnly />
					<span>
						{allCount.toLocaleString('en-US')} {t('ratings')}
					</span>
				</Box>
				<Box className={'bars'}>
					{(reviews?.ratingCounts ?? []).map((ele) => (
						<button
							key={ele.rating}
							className={`bar-row ${rating === ele.rating ? 'active' : ''}`}
							onClick={() => filterHandler(ele.rating)}
							disabled={!ele.count}
						>
							<span className={'label'}>
								{ele.rating} {t('Star')}
							</span>
							<LinearProgress variant="determinate" value={allCount ? (ele.count / allCount) * 100 : 0} />
							<span className={'count'}>{ele.count}</span>
						</button>
					))}
				</Box>
				<p className={'how'}>{t('Only buyers whose order was delivered can rate a product.')}</p>
			</Box>

			{rating && (
				<p className={'filter-note'}>
					{t('Showing')} {rating} {t('star reviews.')} <a onClick={() => filterHandler(undefined)}>{t('Show all')}</a>
				</p>
			)}

			<Box className={'review-list'}>
				{list.map((review) => (
					<Box key={review._id} className={'review-item'}>
						<Avatar src={getImageUrl(review.memberData?.memberImage)} />
						<Box className={'review-main'}>
							<Box className={'review-head'}>
								<strong>{review.memberData?.memberFullName}</strong>
								<span className={'verified'}>{t('Verified purchase')}</span>
								<span className={'date'}>{moment(review.createdAt).format('D MMM, YYYY')}</span>
							</Box>
							<Rating value={review.reviewRating} readOnly size="small" />
							<p>{review.reviewContent}</p>
							{review.reviewReply && (
								<Box className={'seller-reply'}>
									<StorefrontOutlinedIcon />
									<Box>
										<strong>{t('Seller reply')}</strong>
										<p>{review.reviewReply}</p>
									</Box>
								</Box>
							)}
						</Box>
					</Box>
				))}
				{!loading && list.length === 0 && (
					<p className={'box-empty'}>{t('No reviews yet. Be the first to rate it!')}</p>
				)}
			</Box>

			{total > list.length && (
				<Button
					variant="outlined"
					className={'more-btn'}
					disabled={loading}
					onClick={() => setLimit(limit + PAGE_SIZE)}
				>
					{loading ? t('Loading...') : t('Show more reviews ({{n}})', { n: total - list.length })}
				</Button>
			)}
		</Box>
	);
};

export default ProductReviews;
