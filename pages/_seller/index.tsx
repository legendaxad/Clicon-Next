import React from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import withSellerLayout from '../../libs/components/layout/LayoutSeller';
import StatCard from '../../libs/components/panel/StatCard';
import { GET_MY_PROFILE } from '../../apollo/user/query';
import { userVar } from '../../apollo/store';
import { Member } from '../../libs/types/member/member';
import { MemberStatus } from '../../libs/enums/member.enum';

const SellerHome: NextPage = () => {
	const router = useRouter();
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const { data, loading } = useQuery(GET_MY_PROFILE, { fetchPolicy: 'network-only' });
	const profile: Member | undefined = data?.getMyProfile;
	const status = profile?.memberStatus ?? user.memberStatus;

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{profile?.memberStoreName ?? user.memberStoreName}</Typography>
					<span>Welcome back, {user.memberFullName}.</span>
				</div>
				<Button variant="outlined" onClick={() => router.push('/_seller/store')}>
					Store settings
				</Button>
			</Box>

			{status === MemberStatus.PENDING && (
				<Alert severity="warning" className={'panel-alert'}>
					Your store is waiting for approval from the Clicon team. You can set up your store profile now, and you can
					list products as soon as it is approved.
				</Alert>
			)}
			{status === MemberStatus.BLOCK && (
				<Alert severity="error" className={'panel-alert'}>
					Your store has been blocked. Please contact Clicon support.
				</Alert>
			)}

			<Box className={'stat-grid'}>
				<StatCard
					label="Products"
					value={profile?.memberProducts}
					loading={loading}
					icon={<Inventory2OutlinedIcon />}
					tone="blue"
				/>
				<StatCard
					label="Items sold"
					value={profile?.memberSales}
					loading={loading}
					icon={<ShoppingBagOutlinedIcon />}
					tone="green"
				/>
				<StatCard
					label="Reviews"
					value={profile?.memberReviews}
					loading={loading}
					icon={<StarOutlineRoundedIcon />}
					tone="orange"
				/>
				<StatCard
					label="Store views"
					value={profile?.memberViews}
					loading={loading}
					icon={<VisibilityOutlinedIcon />}
					tone="red"
				/>
			</Box>

			<Stack className={'panel-card placeholder'}>
				<strong>Sales overview</strong>
				<span>Your revenue chart, latest orders and low stock alerts appear here once you start selling.</span>
			</Stack>
		</Stack>
	);
};

export default withSellerLayout(SellerHome, 'Dashboard');
