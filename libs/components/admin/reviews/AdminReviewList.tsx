import React from 'react';
import moment from 'moment';
import {
	Avatar,
	Box,
	Button,
	Chip,
	Rating,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
} from '@mui/material';
import { Review } from '../../../types/review/review';
import { ReviewStatus } from '../../../enums/review.enum';
import { getImageUrl } from '../../../utils';
import { useTranslation } from 'next-i18next/pages';

interface AdminReviewListProps {
	reviews: Review[];
	updateReviewHandler: (review: Review, reviewStatus: ReviewStatus) => void;
}

export const AdminReviewList = ({ reviews, updateReviewHandler }: AdminReviewListProps) => {
	const { t } = useTranslation('common');
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Product')}</TableCell>
						<TableCell>{t('Buyer')}</TableCell>
						<TableCell>{t('Review')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
						<TableCell align="right">{t('Action')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{reviews.length === 0 && (
						<TableRow>
							<TableCell colSpan={5} className={'empty'}>
								{t('No reviews match these filters.')}
							</TableCell>
						</TableRow>
					)}
					{reviews.map((review) => (
						<TableRow key={review._id} hover className={review.reviewStatus === ReviewStatus.DELETE ? 'dimmed' : ''}>
							<TableCell className={'product-col'}>
								<Box className={'member-cell'}>
									<Avatar
										variant="rounded"
										src={getImageUrl(review.productData?.productImages?.[0])}
										className={'product-thumb'}
									/>
									<div>
										<strong className={'product-name'}>
											{review.productData?.productTitle ?? t('Removed product')}
										</strong>
										<span>{review.sellerData?.memberStoreName ?? ''}</span>
									</div>
								</Box>
							</TableCell>
							<TableCell>
								<Box className={'member-cell'}>
									<Avatar src={getImageUrl(review.memberData?.memberImage)} sx={{ width: 32, height: 32 }} />
									<div>
										<strong>{review.memberData?.memberFullName}</strong>
										<span>{moment(review.createdAt).format('MMM D, YYYY')}</span>
									</div>
								</Box>
							</TableCell>
							<TableCell className={'wrap-cell review-col'}>
								<Rating value={review.reviewRating} size="small" readOnly />
								<p>{review.reviewContent}</p>
								{review.reviewReply && (
									<p className={'reply'}>
										<strong>{t('Seller reply:')}</strong> {review.reviewReply}
									</p>
								)}
							</TableCell>
							<TableCell>
								<Chip
									size="small"
									variant="outlined"
									label={review.reviewStatus === ReviewStatus.ACTIVE ? t('VISIBLE') : t('HIDDEN')}
									color={review.reviewStatus === ReviewStatus.ACTIVE ? 'success' : 'default'}
								/>
							</TableCell>
							<TableCell align="right">
								{review.reviewStatus === ReviewStatus.ACTIVE ? (
									<Button size="small" color="error" onClick={() => updateReviewHandler(review, ReviewStatus.DELETE)}>
										{t('Hide')}
									</Button>
								) : (
									<Button size="small" onClick={() => updateReviewHandler(review, ReviewStatus.ACTIVE)}>
										{t('Restore')}
									</Button>
								)}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
