import React, { useState } from 'react';
import type { NextPage } from 'next';
import moment from 'moment';
import { useQuery, useReactiveVar, useSubscription } from '@apollo/client';
import { Box, Stack, Typography } from '@mui/material';
import withAdminLayout from '../../libs/components/layout/LayoutAdmin';
import DashboardView from '../../libs/components/panel/DashboardView';
import { GET_ADMIN_DASHBOARD } from '../../apollo/admin/query';
import { LIVE_ACTIVITY } from '../../apollo/user/subscription';
import { userVar } from '../../apollo/store';
import { DashboardStats } from '../../libs/types/statistic/statistic';
import { T } from '../../libs/types/common';
import { getImageUrl } from '../../libs/utils';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

interface FeedItem {
	id: string;
	productTitle: string;
	productImage?: string;
	buyerName: string;
	buyerCity?: string;
	createdAt: Date;
}

/** super admin dashboard: statistic module + a live feed of new orders (graphql-ws) **/
const AdminHome: NextPage = () => {
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [days, setDays] = useState<number>(30);
	const [feed, setFeed] = useState<FeedItem[]>([]);

	/** APOLLO REQUESTS **/
	const {
		data,
		loading,
		refetch: getAdminDashboardRefetch,
	} = useQuery(GET_ADMIN_DASHBOARD, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { days } },
		notifyOnNetworkStatusChange: true,
	});
	const stats: DashboardStats | undefined = data?.getAdminDashboard;

	useSubscription(LIVE_ACTIVITY, {
		onData: async ({ data: live }: T) => {
			const activity = live?.data?.liveActivity;
			if (!activity) return;
			const item: FeedItem = { ...activity, id: `${activity.productId}-${Date.now()}` };
			setFeed((list) => [item, ...list].slice(0, 5));
			await getAdminDashboardRefetch({ input: { days } });
		},
	});

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">
						{t('Hello,')} {user?.memberFullName}
					</Typography>
					<span>
						<i className={'live-dot'} /> {t('Live: the numbers update as soon as a buyer places an order.')}
					</span>
				</div>
			</Box>

			<DashboardView
				stats={stats}
				loading={loading}
				days={days}
				daysHandler={setDays}
				isAdmin
				side={
					<Box className={'live-feed'}>
						<h4>{t('Live orders')}</h4>
						{feed.length === 0 && <p className={'chart-empty'}>{t('Waiting for the next order…')}</p>}
						{feed.map((ele) => (
							<Box key={ele.id} className={'feed-item'}>
								<img src={getImageUrl(ele.productImage)} alt={''} />
								<div>
									<strong>{ele.buyerName}</strong> {t('bought')} <span>{ele.productTitle}</span>
									<em>
										{ele.buyerCity ? `${ele.buyerCity} · ` : ''}
										{moment(ele.createdAt).fromNow()}
									</em>
								</div>
							</Box>
						))}
					</Box>
				}
			/>
		</Stack>
	);
};

export default withAdminLayout(AdminHome, 'Dashboard');
