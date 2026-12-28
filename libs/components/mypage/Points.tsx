import React, { useState } from 'react';
import Link from 'next/link';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import { Box, Pagination, Skeleton } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_MY_POINTS } from '../../../apollo/user/query';
import { MyPoints } from '../../types/point/point';
import { PointType } from '../../enums/point.enum';
import { useMoney } from '../common/PriceTag';

const LIMIT = 12;

const pointLabels: { [key in PointType]: string } = {
	[PointType.EARNED]: 'Earned with a delivered order',
	[PointType.USED]: 'Used on an order',
	[PointType.RETURNED]: 'Returned, the order was canceled',
	[PointType.REVOKED]: 'Taken back, the order was canceled',
};

/** loyalty points: the balance and where every point came from **/
const Points = () => {
	const { t } = useTranslation('common');
	const money = useMoney();
	const [page, setPage] = useState<number>(1);

	/** APOLLO REQUESTS **/
	const { data, previousData, loading } = useQuery(GET_MY_POINTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { page, limit: LIMIT } },
	});
	const points: MyPoints | undefined = (data ?? previousData)?.getMyPoints;
	const total = points?.metaCounter?.[0]?.total ?? 0;

	return (
		<>
			<Box className={'account-head'}>
				<h1>{t('Points')}</h1>
			</Box>
			{!points && loading && <Skeleton variant="rounded" height={280} />}
			{points && (
				<>
					<Box className={'points-balance'}>
						<strong>{points.memberPoints.toLocaleString('en-US')}</strong>
						<p>{t('worth {{amount}} at the checkout', { amount: money(points.pointsValue) })}</p>
						<span>
							{t(
								'You get 1 point for every dollar of a delivered order. 100 points take $1 off, up to half of an order.',
							)}
						</span>
					</Box>
					{points.list.length > 0 ? (
						<ul className={'plain-list'}>
							{points.list.map((ele) => (
								<li key={ele._id}>
									<Box className={'text'}>
										<b>{t(pointLabels[ele.pointType])}</b>
										<span>
											<Link href={`/mypage?category=order&orderId=${ele.orderId}`}>#{ele.orderCode}</Link>,{' '}
											{moment(ele.createdAt).format('D MMM YYYY')}
										</span>
									</Box>
									<strong className={ele.pointAmount > 0 ? 'plus' : ''}>
										{ele.pointAmount > 0 ? '+' : ''}
										{ele.pointAmount.toLocaleString('en-US')}
									</strong>
								</li>
							))}
						</ul>
					) : (
						<p className={'box-empty'}>{t('Your first points come with your next delivered order.')}</p>
					)}
					{total > LIMIT && (
						<Pagination
							className={'page-numbers'}
							count={Math.ceil(total / LIMIT)}
							page={page}
							color="primary"
							onChange={(_, value) => setPage(value)}
						/>
					)}
				</>
			)}
		</>
	);
};

export default Points;
