import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar, useSubscription } from '@apollo/client';
import { Box, Button, CircularProgress, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { TRACK_ORDER } from '../../apollo/user/query';
import { ORDER_STATUS_CHANGED } from '../../apollo/user/subscription';
import { userVar } from '../../apollo/store';
import { OrderGroup } from '../../libs/types/order/order';
import { T } from '../../libs/types/common';
import OrderTracker from '../../libs/components/order/OrderTracker';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 18 Track Order detail: updates live while the seller moves the order **/
const TrackOrderDetail: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const code = router.query.code as string;
	const email = router.query.email as string;

	/** APOLLO REQUESTS **/
	const { data, loading, error, refetch } = useQuery(TRACK_ORDER, {
		fetchPolicy: 'network-only',
		variables: { input: { orderCode: code, email: email } },
		skip: !code || !email,
	});
	const group: OrderGroup | undefined = data?.trackOrder;

	useSubscription(ORDER_STATUS_CHANGED, {
		skip: !user?._id || !group,
		onData: ({ data: event }: T) => {
			if (event?.data?.orderStatusChanged?.orderGroupCode === group?.orderGroupCode) refetch();
		},
	});

	return (
		<Stack className={'track-page detail'}>
			<Stack className={'container'}>
				{loading && !group && (
					<Box className={'loading-box'}>
						<CircularProgress />
					</Box>
				)}
				{error && (
					<Box className={'panel-box empty-box'}>
						<h3>{t('We could not find this order')}</h3>
						<p>{error.graphQLErrors?.[0]?.message ?? t('Please check the order ID and email.')}</p>
						<Link href={'/track-order'}>
							<Button variant="contained">{t('TRY AGAIN')}</Button>
						</Link>
					</Box>
				)}
				{group && (
					<>
						{user?._id && (
							<p className={'live-note'}>
								<span className={'live-dot'} />{' '}
								{t('Live: this page updates by itself when the seller moves your order.')}
							</p>
						)}
						{group.orders.map((order, index) => (
							<OrderTracker key={order._id} order={order} index={index} count={group.orders.length} />
						))}
					</>
				)}
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(TrackOrderDetail);
