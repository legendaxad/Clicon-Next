import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, Stack } from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_ORDER_GROUP } from '../../apollo/user/query';
import { userVar } from '../../apollo/store';
import { OrderGroup } from '../../libs/types/order/order';
import { useMoney } from '../../libs/components/common/PriceTag';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 15 Checkout Success **/
const CheckoutSuccess: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const user = useReactiveVar(userVar);
	const groupCode = router.query.group as string;

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_ORDER_GROUP, {
		fetchPolicy: 'network-only',
		variables: { input: groupCode },
		skip: !groupCode || !user?._id,
	});
	const group: OrderGroup | undefined = data?.getOrderGroup;
	const trackLink = `/track-order/detail?code=${groupCode}&email=${encodeURIComponent(group?.orders?.[0]?.orderAddress?.email ?? user.memberEmail)}`;

	return (
		<Stack className={'success-page'}>
			<Stack className={'container'}>
				<Box className={'success-box'}>
					<span className={'check'}>
						<CheckCircleOutlineRoundedIcon />
					</span>
					<h2>{t('Your order is successfully placed')}</h2>
					<p>
						{t('Order')} <strong>#{groupCode}</strong>
						{group && (
							<>
								{' '}
								{t('for')} {money(group.groupTotal)}
							</>
						)}
						{t('. We sent the details to your email and you can follow every step live on the tracking page.')}
					</p>
					{group && group.orders.length > 1 && (
						<Box className={'split-list'}>
							{group.orders.map((order) => (
								<span key={order._id}>
									<StorefrontOutlinedIcon /> #{order.orderCode} {t('from')} {order.sellerData?.memberStoreName}
								</span>
							))}
						</Box>
					)}
					<Box className={'buttons'}>
						<Link href={'/'}>
							<Button variant="outlined">{t('GO TO HOME')}</Button>
						</Link>
						<Link href={trackLink}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								{t('TRACK ORDER')}
							</Button>
						</Link>
					</Box>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(CheckoutSuccess);
