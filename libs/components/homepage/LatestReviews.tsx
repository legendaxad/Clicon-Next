import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import moment from 'moment';
import { Box, Stack } from '@mui/material';
import { GET_LATEST_REVIEWS } from '../../../apollo/user/query';
import { Review } from '../../types/review/review';
import AppImage from '../common/AppImage';
import RatingStars from '../common/RatingStars';
import AnimatedTitle from '../common/AnimatedTitle';

/** the newest reviews as they came in. Every one belongs to a delivered order **/
const LatestReviews = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_LATEST_REVIEWS, { variables: { input: 6 } });
	const reviews: Review[] = data?.getLatestReviews ?? [];
	if (!reviews.length) return null;

	return (
		<Stack className={'latest-reviews'} component={'section'}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={t('Fresh from customers')} />
					<p>{t('The latest reviews, good and bad. Only people who received the product can write one.')}</p>
				</Box>
				<Box className={'review-grid'}>
					{reviews.map((review) => (
						<Box key={review._id} className={'review-item'} component={'article'}>
							<RatingStars value={review.reviewRating} />
							<p>{review.reviewContent}</p>
							<span className={'who'}>
								{review.memberData?.memberFullName}, {moment(review.createdAt).fromNow()}
							</span>
							<Link href={`/shop/detail?id=${review.productId}`} className={'about'}>
								<span className={'photo'}>
									<AppImage src={review.productData?.productImages?.[0]} alt={''} sizes={'48px'} />
								</span>
								{review.productData?.productTitle}
							</Link>
						</Box>
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default LatestReviews;
