import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import { Box, MenuItem, Select, Stack, Tab, Tabs, TablePagination, Typography } from '@mui/material';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { AdminReviewList } from '../../../libs/components/admin/reviews/AdminReviewList';
import { GET_ALL_REVIEWS_BY_ADMIN } from '../../../apollo/admin/query';
import { UPDATE_REVIEW_BY_ADMIN } from '../../../apollo/admin/mutation';
import { Review } from '../../../libs/types/review/review';
import { ReviewStatus } from '../../../libs/enums/review.enum';
import { T } from '../../../libs/types/common';
import { sweetConfirmAlert, sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = [
	{ value: 'ALL', label: 'ALL' },
	{ value: ReviewStatus.ACTIVE, label: 'VISIBLE' },
	{ value: ReviewStatus.DELETE, label: 'HIDDEN' },
];

const AdminReviews: NextPage = ({ initialInquiry, ...props }: any) => {
	const { t } = useTranslation('common');
	const [reviewsInquiry, setReviewsInquiry] = useState<T>(initialInquiry);
	const [reviews, setReviews] = useState<Review[]>([]);
	const [reviewsTotal, setReviewsTotal] = useState<number>(0);
	const [statusTab, setStatusTab] = useState<string>('ALL');

	/** APOLLO REQUESTS **/
	const [updateReviewByAdmin] = useMutation(UPDATE_REVIEW_BY_ADMIN);

	const { loading, refetch: getAllReviewsRefetch } = useQuery(GET_ALL_REVIEWS_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: reviewsInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setReviews(data?.getAllReviewsByAdmin?.list ?? []);
			setReviewsTotal(data?.getAllReviewsByAdmin?.metaCounter[0]?.total ?? 0);
		},
	});

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: string) => {
		setStatusTab(value);
		const search: T = { ...reviewsInquiry.search };
		if (value === 'ALL') delete search.reviewStatus;
		else search.reviewStatus = value;
		setReviewsInquiry({ ...reviewsInquiry, page: 1, search });
	};

	const ratingChangeHandler = (value: number) => {
		const search: T = { ...reviewsInquiry.search };
		if (!value) delete search.reviewRating;
		else search.reviewRating = value;
		setReviewsInquiry({ ...reviewsInquiry, page: 1, search });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setReviewsInquiry({ ...reviewsInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setReviewsInquiry({ ...reviewsInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const updateReviewHandler = async (review: Review, reviewStatus: ReviewStatus) => {
		try {
			if (reviewStatus === ReviewStatus.DELETE) {
				const confirmed = await sweetConfirmAlert(
					'Hide this review? It leaves the product page and the product rating is worked out again.',
				);
				if (!confirmed) return;
			}
			await updateReviewByAdmin({ variables: { input: { _id: review._id, reviewStatus } } });
			await getAllReviewsRefetch({ input: reviewsInquiry });
			await sweetTopSmallSuccessAlert(reviewStatus === ReviewStatus.DELETE ? 'Review hidden' : 'Review restored');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Reviews')}</Typography>
					<span>{t('Buyers can only review items from delivered orders. Hide anything abusive or off topic.')}</span>
				</div>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs value={statusTab} onChange={tabChangeHandler} textColor="primary" indicatorColor="primary">
						{statusTabs.map((tab) => (
							<Tab key={tab.value} value={tab.value} label={t(tab.label)} />
						))}
					</Tabs>
					<Box className={'toolbar-right'}>
						<Select
							size="small"
							value={reviewsInquiry.search.reviewRating ?? 0}
							onChange={(e) => ratingChangeHandler(Number(e.target.value))}
							className={'panel-select'}
						>
							<MenuItem value={0}>{t('All ratings')}</MenuItem>
							{[5, 4, 3, 2, 1].map((rating) => (
								<MenuItem key={rating} value={rating}>
									{rating} {t('star')}
									{rating > 1 ? t('s') : ''}
								</MenuItem>
							))}
						</Select>
					</Box>
				</Box>

				<Box className={loading ? 'loading' : ''}>
					<AdminReviewList reviews={reviews} updateReviewHandler={updateReviewHandler} />
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40]}
					component="div"
					count={reviewsTotal}
					rowsPerPage={reviewsInquiry.limit}
					page={reviewsInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>
		</Stack>
	);
};

AdminReviews.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
		search: {},
	},
};

export default withAdminLayout(AdminReviews, 'Reviews');
