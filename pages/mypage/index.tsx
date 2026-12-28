import React, { useEffect } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Skeleton, Stack } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_MY_PROFILE } from '../../apollo/user/query';
import { userVar } from '../../apollo/store';
import { getJwtToken } from '../../libs/auth';
import { Member } from '../../libs/types/member/member';
import MyPageMenu from '../../libs/components/mypage/MyPageMenu';
import Dashboard from '../../libs/components/mypage/Dashboard';
import OrderHistory from '../../libs/components/mypage/OrderHistory';
import OrderDetail from '../../libs/components/mypage/OrderDetail';
import CardsAddress from '../../libs/components/mypage/CardsAddress';
import BrowsingHistory from '../../libs/components/mypage/BrowsingHistory';
import Following from '../../libs/components/mypage/Following';
import Points from '../../libs/components/mypage/Points';
import Alerts from '../../libs/components/mypage/Alerts';
import Settings from '../../libs/components/mypage/Settings';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** the customer's account, one part per ?category= **/
const MyPage: NextPage = () => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const category = `${router.query.category ?? 'dashboard'}`;

	/** APOLLO REQUESTS **/
	const { data, refetch } = useQuery(GET_MY_PROFILE, {
		fetchPolicy: 'network-only',
		skip: !user?._id,
	});
	const profile: Member | undefined = data?.getMyProfile;

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		if (!getJwtToken()) router.replace(`/account/join?referrer=${encodeURIComponent(router.asPath)}`).then();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady]);

	const refetchProfile = () => {
		refetch().then();
	};

	return (
		<Stack className={'mypage'}>
			<Box className={'container'}>
				<MyPageMenu category={category} />
				<Box className={'mypage-content'} key={category}>
					{!profile || !router.isReady ? (
						<Skeleton variant="rounded" height={420} />
					) : (
						<>
							{category === 'dashboard' && <Dashboard profile={profile} />}
							{category === 'orders' && <OrderHistory />}
							{category === 'order' && <OrderDetail orderId={`${router.query.orderId ?? ''}`} />}
							{category === 'points' && <Points />}
							{category === 'alerts' && <Alerts />}
							{category === 'cards' && <CardsAddress profile={profile} refetchProfile={refetchProfile} />}
							{category === 'following' && <Following />}
							{category === 'history' && <BrowsingHistory />}
							{category === 'settings' && <Settings profile={profile} refetchProfile={refetchProfile} />}
						</>
					)}
				</Box>
			</Box>
		</Stack>
	);
};

export default withLayoutBasic(MyPage);
