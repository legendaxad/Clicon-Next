import React from 'react';
import type { NextPage } from 'next';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, Stack, Typography } from '@mui/material';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import BlockRoundedIcon from '@mui/icons-material/BlockRounded';
import withAdminLayout from '../../libs/components/layout/LayoutAdmin';
import StatCard from '../../libs/components/panel/StatCard';
import { GET_ALL_MEMBERS_BY_ADMIN } from '../../apollo/admin/query';
import { MemberStatus, MemberType } from '../../libs/enums/member.enum';
import { userVar } from '../../apollo/store';
import { T } from '../../libs/types/common';

/** counts come from getAllMembersByAdmin metaCounter; the statistic module and charts arrive in phase 7 **/
const countQuery = (search: T) => ({
	fetchPolicy: 'network-only' as const,
	variables: { input: { page: 1, limit: 1, search } },
});
const totalOf = (data: T) => data?.getAllMembersByAdmin?.metaCounter?.[0]?.total ?? 0;

const AdminHome: NextPage = () => {
	const router = useRouter();
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const buyers = useQuery(GET_ALL_MEMBERS_BY_ADMIN, countQuery({ memberType: MemberType.USER }));
	const sellers = useQuery(GET_ALL_MEMBERS_BY_ADMIN, countQuery({ memberType: MemberType.SELLER }));
	const pending = useQuery(
		GET_ALL_MEMBERS_BY_ADMIN,
		countQuery({ memberType: MemberType.SELLER, memberStatus: MemberStatus.PENDING }),
	);
	const blocked = useQuery(GET_ALL_MEMBERS_BY_ADMIN, countQuery({ memberStatus: MemberStatus.BLOCK }));

	const pendingTotal = totalOf(pending.data);

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">Hello, {user?.memberFullName}</Typography>
					<span>Here is what is happening on Clicon today.</span>
				</div>
			</Box>

			<Box className={'stat-grid'}>
				<StatCard
					label="Buyers"
					value={totalOf(buyers.data)}
					loading={buyers.loading}
					icon={<PeopleAltOutlinedIcon />}
					tone="blue"
				/>
				<StatCard
					label="Sellers"
					value={totalOf(sellers.data)}
					loading={sellers.loading}
					icon={<StorefrontOutlinedIcon />}
					tone="green"
				/>
				<StatCard
					label="Waiting for approval"
					value={pendingTotal}
					loading={pending.loading}
					icon={<HourglassTopRoundedIcon />}
					tone="orange"
				/>
				<StatCard
					label="Blocked accounts"
					value={totalOf(blocked.data)}
					loading={blocked.loading}
					icon={<BlockRoundedIcon />}
					tone="red"
				/>
			</Box>

			{pendingTotal > 0 && (
				<Stack className={'panel-card notice'}>
					<div>
						<strong>
							{pendingTotal} seller{pendingTotal > 1 ? 's are' : ' is'} waiting for your approval
						</strong>
						<span>New sellers cannot list products until you approve them.</span>
					</div>
					<Button variant="contained" onClick={() => router.push('/_admin/sellers')}>
						Review sellers
					</Button>
				</Stack>
			)}

			<Stack className={'panel-card placeholder'}>
				<strong>Sales analytics</strong>
				<span>Revenue, orders and top products charts appear here once orders exist (phase 7).</span>
			</Stack>
		</Stack>
	);
};

export default withAdminLayout(AdminHome, 'Dashboard');
