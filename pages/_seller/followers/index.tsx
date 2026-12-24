import React, { useState } from 'react';
import type { NextPage } from 'next';
import Link from 'next/link';
import moment from 'moment';
import { useQuery, useReactiveVar, useSubscription } from '@apollo/client';
import {
	Avatar,
	Box,
	Button,
	InputAdornment,
	OutlinedInput,
	Skeleton,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TablePagination,
	TableRow,
	ToggleButton,
	ToggleButtonGroup,
	Typography,
} from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import StatCard from '../../../libs/components/panel/StatCard';
import TrendChart from '../../../libs/components/panel/charts/TrendChart';
import { compactNumber } from '../../../libs/components/panel/charts/chartUtils';
import { dashboardRanges } from '../../../libs/components/panel/DashboardView';
import { GET_MY_FOLLOWERS, GET_MY_FOLLOWER_STATS } from '../../../apollo/user/query';
import { STORE_FOLLOWERS_CHANGED } from '../../../apollo/user/subscription';
import { userVar } from '../../../apollo/store';
import { Follower, FollowerStats } from '../../../libs/types/follow/follow';
import { FollowInquiry } from '../../../libs/types/follow/follow.input';
import { getImageUrl } from '../../../libs/utils';
import { T } from '../../../libs/types/common';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** seller panel: who follows the store and how the number grows **/
const SellerFollowers: NextPage = ({ initialInquiry, ...props }: any) => {
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [followersInquiry, setFollowersInquiry] = useState<FollowInquiry>(initialInquiry);
	const [followers, setFollowers] = useState<Follower[]>([]);
	const [followersTotal, setFollowersTotal] = useState<number>(0);
	const [searchText, setSearchText] = useState<string>('');
	const [days, setDays] = useState<number>(30);
	const [asTable, setAsTable] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const { loading, refetch: getMyFollowersRefetch } = useQuery(GET_MY_FOLLOWERS, {
		fetchPolicy: 'network-only',
		variables: { input: followersInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setFollowers(data?.getMyFollowers?.list ?? []);
			setFollowersTotal(data?.getMyFollowers?.metaCounter[0]?.total ?? 0);
		},
	});

	const {
		data: statsData,
		loading: statsLoading,
		refetch: getMyFollowerStatsRefetch,
	} = useQuery(GET_MY_FOLLOWER_STATS, {
		fetchPolicy: 'network-only',
		variables: { input: { days } },
	});
	const stats: FollowerStats | undefined = statsData?.getMyFollowerStats;

	// a buyer follows or unfollows: refresh the numbers and the list
	useSubscription(STORE_FOLLOWERS_CHANGED, {
		variables: { input: user?._id },
		skip: !user?._id,
		onData: () => {
			getMyFollowerStatsRefetch().then();
			getMyFollowersRefetch().then();
		},
	});

	/** total at the end of each day: what the store had before the period, plus each day's new followers **/
	const growth = (() => {
		if (!stats) return [];
		let running = stats.followers - stats.newFollowers;
		return stats.daily.map((ele) => {
			running += ele.count;
			return { date: ele.date, value: running, added: ele.count };
		});
	})();

	/** HANDLERS **/
	const searchHandler = () => {
		const text = searchText.trim();
		setFollowersInquiry({ ...followersInquiry, page: 1, search: text ? { text } : {} });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setFollowersInquiry({ ...followersInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setFollowersInquiry({ ...followersInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	return (
		<Stack className={'panel-page followers-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Followers')}</Typography>
					<span>{t('Buyers who follow your store see your newest products on their Following page.')}</span>
				</div>
				<Box className={'head-actions'}>
					<ToggleButtonGroup size="small" exclusive value={days} onChange={(e, value) => value && setDays(value)}>
						{dashboardRanges.map((range) => (
							<ToggleButton key={range} value={range}>
								{t('Last')} {range} {t('days')}
							</ToggleButton>
						))}
					</ToggleButtonGroup>
					{user?._id && (
						<Link href={`/store?id=${user._id}`} target="_blank">
							<Button variant="outlined" size="small" endIcon={<OpenInNewRoundedIcon />}>
								{t('View my store')}
							</Button>
						</Link>
					)}
				</Box>
			</Box>

			<Box className={'stat-grid small'}>
				<StatCard
					label={t('Followers')}
					value={stats?.followers}
					loading={statsLoading && !stats}
					icon={<PeopleAltOutlinedIcon />}
					tone="orange"
					note={t('Updates live when a buyer follows')}
				/>
				<StatCard
					label={t('New in the last {{days}} days', { days })}
					value={stats?.newFollowers}
					loading={statsLoading && !stats}
					icon={<PersonAddAlt1OutlinedIcon />}
					tone="green"
					delta={stats?.followersChange}
					deltaLabel={t('vs previous {{days}} days', { days })}
				/>
			</Box>

			<Stack className={'panel-card chart-card'}>
				<Box className={'chart-head'}>
					<div>
						<h3>{t('Followers over time')}</h3>
						<span>
							{t('Total followers at the end of each day, last')} {days} {t('days')}
						</span>
					</div>
					<Box className={'chart-tools'}>
						<ToggleButtonGroup size="small" exclusive value={asTable ? 'table' : 'chart'}>
							<ToggleButton value="chart" onClick={() => setAsTable(false)}>
								{t('Chart')}
							</ToggleButton>
							<ToggleButton value="table" onClick={() => setAsTable(true)}>
								{t('Table')}
							</ToggleButton>
						</ToggleButtonGroup>
					</Box>
				</Box>
				{!stats ? (
					<Skeleton variant="rounded" height={280} />
				) : asTable ? (
					<Box className={'chart-table'}>
						<table>
							<thead>
								<tr>
									<th>{t('Date')}</th>
									<th>{t('New followers')}</th>
									<th>{t('Total')}</th>
								</tr>
							</thead>
							<tbody>
								{[...growth].reverse().map((ele) => (
									<tr key={ele.date}>
										<td>{moment(ele.date).format('ddd, MMM D')}</td>
										<td>{ele.added}</td>
										<td>{ele.value}</td>
									</tr>
								))}
							</tbody>
						</table>
					</Box>
				) : (
					<TrendChart
						data={growth.map((ele) => ({ date: ele.date, value: ele.value }))}
						height={280}
						axisFormat={compactNumber}
						valueFormat={(value) => `${value}`}
						valueLabel={'followers'}
					/>
				)}
			</Stack>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<strong className={'toolbar-title'}>
						{followersTotal.toLocaleString('en-US')} {followersTotal === 1 ? t('follower') : t('followers')}
					</strong>
					<OutlinedInput
						value={searchText}
						onChange={(e) => setSearchText(e.target.value)}
						onKeyDown={(e) => e.key === 'Enter' && searchHandler()}
						className={'panel-search-input'}
						placeholder={t('Search by name')}
						endAdornment={
							<InputAdornment position="end">
								<SearchRoundedIcon onClick={searchHandler} className={'clickable'} />
							</InputAdornment>
						}
					/>
				</Box>

				<Box className={loading ? 'loading' : ''}>
					<Table className={'panel-table'}>
						<TableHead>
							<TableRow>
								<TableCell>{t('Buyer')}</TableCell>
								<TableCell>{t('Followed')}</TableCell>
								<TableCell align="right">{t('Stores they follow')}</TableCell>
								<TableCell align="right">{t('Reviews written')}</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{followers.length === 0 && (
								<TableRow>
									<TableCell colSpan={4} align="center" className={'empty'}>
										{followersInquiry.search?.text
											? t('No follower matches this name.')
											: t(
													'No followers yet. Buyers can follow your store from your store page or any of your products.',
												)}
									</TableCell>
								</TableRow>
							)}
							{followers.map((follower) => (
								<TableRow key={follower._id} hover>
									<TableCell>
										<Box className={'member-cell'}>
											<Avatar
												src={
													follower.followerData?.memberImage
														? getImageUrl(follower.followerData.memberImage)
														: undefined
												}
											>
												{(follower.followerData?.memberFullName ?? '?').slice(0, 1)}
											</Avatar>
											<div>
												<strong>
													{follower.followerData?.memberFullName}
													{follower.followerData?.memberVerified && <VerifiedRoundedIcon className={'verified'} />}
												</strong>
												<span>
													{t('Joined')} {moment(follower.followerData?.createdAt).format('MMM YYYY')}
												</span>
											</div>
										</Box>
									</TableCell>
									<TableCell>
										{moment(follower.createdAt).format('MMM D, YYYY')}
										<span className={'muted-line'}>{moment(follower.createdAt).fromNow()}</span>
									</TableCell>
									<TableCell align="right">{follower.followerData?.memberFollowings ?? 0}</TableCell>
									<TableCell align="right">{follower.followerData?.memberReviews ?? 0}</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 50]}
					component="div"
					count={followersTotal}
					rowsPerPage={followersInquiry.limit}
					page={followersInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>
		</Stack>
	);
};

SellerFollowers.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
		search: {},
	},
};

export default withSellerLayout(SellerFollowers);
