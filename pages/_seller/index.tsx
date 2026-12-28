import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar, useSubscription } from '@apollo/client';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import withSellerLayout from '../../libs/components/layout/LayoutSeller';
import { GET_MY_PROFILE, GET_SELLER_DASHBOARD } from '../../apollo/user/query';
import { SELLER_ORDER_ARRIVED } from '../../apollo/user/subscription';
import DashboardView from '../../libs/components/panel/DashboardView';
import { formatMoney } from '../../libs/components/panel/charts/chartUtils';
import { DashboardStats } from '../../libs/types/statistic/statistic';
import { T } from '../../libs/types/common';
import { userVar } from '../../apollo/store';
import { Member } from '../../libs/types/member/member';
import { MemberStatus } from '../../libs/enums/member.enum';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const SellerHome: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const { data, loading } = useQuery(GET_MY_PROFILE, { fetchPolicy: 'network-only' });
	const profile: Member | undefined = data?.getMyProfile;
	const status = profile?.memberStatus ?? user.memberStatus;
	const [days, setDays] = useState<number>(30);
	const [arrived, setArrived] = useState<string>('');

	const {
		data: statsData,
		loading: statsLoading,
		refetch: getSellerDashboardRefetch,
	} = useQuery(GET_SELLER_DASHBOARD, {
		fetchPolicy: 'cache-and-network',
		variables: { input: { days } },
		skip: status !== MemberStatus.ACTIVE,
		notifyOnNetworkStatusChange: true,
	});
	const stats: DashboardStats | undefined = statsData?.getSellerDashboard;

	/** live: a new order refreshes the numbers **/
	useSubscription(SELLER_ORDER_ARRIVED, {
		skip: status !== MemberStatus.ACTIVE,
		onData: async ({ data: live }: T) => {
			const order = live?.data?.sellerOrderArrived;
			if (!order) return;
			setArrived(
				t('New order #{{code}} for {{amount}}', { code: order.orderCode, amount: formatMoney(order.orderTotal) }),
			);
			await getSellerDashboardRefetch({ input: { days } });
		},
	});

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{profile?.memberStoreName ?? user.memberStoreName}</Typography>
					<span>
						{t('Welcome back,')} {user.memberFullName}.
					</span>
				</div>
				<Button variant="outlined" onClick={() => router.push('/_seller/store')}>
					{t('Store settings')}
				</Button>
			</Box>

			{status === MemberStatus.PENDING && (
				<Alert severity="warning" className={'panel-alert'}>
					{t(
						'Your store is waiting for approval from the Clicon team. You can set up your store profile now, and you can list products as soon as it is approved.',
					)}
				</Alert>
			)}
			{status === MemberStatus.BLOCK && (
				<Alert severity="error" className={'panel-alert'}>
					{t('Your store has been blocked. Please contact Clicon support.')}
				</Alert>
			)}

			<DashboardView
				stats={stats}
				loading={statsLoading}
				days={days}
				daysHandler={setDays}
				isAdmin={false}
				side={
					arrived ? (
						<Box className={'live-feed'}>
							<h4>{t('Just now')}</h4>
							<p className={'arrived'}>{arrived}</p>
						</Box>
					) : null
				}
			/>
		</Stack>
	);
};

export default withSellerLayout(SellerHome, 'Dashboard');
