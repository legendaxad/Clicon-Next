import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Box, Skeleton, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ShoppingBasketOutlinedIcon from '@mui/icons-material/ShoppingBasketOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import moment from 'moment';
import StatCard from './StatCard';
import TrendChart from './charts/TrendChart';
import BarList from './charts/BarList';
import SegmentBar from './charts/SegmentBar';
import { compactMoney, compactNumber, formatMoney, orderStatusSeries } from './charts/chartUtils';
import { DashboardStats } from '../../types/statistic/statistic';
import { getImageUrl } from '../../utils';

export const dashboardRanges = [7, 30, 90];

const paymentLabels: { [key: string]: string } = {
	CARD: 'Card',
	PAYPAL: 'PayPal',
	CASH: 'Cash on delivery',
	VENMO: 'Venmo',
	AMAZON_PAY: 'Amazon Pay',
};

interface DashboardViewProps {
	stats?: DashboardStats;
	loading: boolean;
	days: number;
	daysHandler: (days: number) => void;
	isAdmin: boolean;
	side?: React.ReactNode;
}

/** charts and tiles shared by the admin (/_admin) and seller (/_seller) dashboards **/
const DashboardView = ({ stats, loading, days, daysHandler, isAdmin, side }: DashboardViewProps) => {
	const router = useRouter();
	const [metric, setMetric] = useState<'revenue' | 'orders'>('revenue');
	const [asTable, setAsTable] = useState<boolean>(false);
	const deltaLabel = `vs previous ${days} days`;
	const daily = stats?.daily ?? [];
	const base = isAdmin ? '/_admin' : '/_seller';

	return (
		<Stack className={'dashboard-view'}>
			<Box className={'range-row'}>
				<ToggleButtonGroup
					size="small"
					exclusive
					value={days}
					onChange={(e, value) => value && daysHandler(value)}
					className={'range-toggle'}
				>
					{dashboardRanges.map((range) => (
						<ToggleButton key={range} value={range}>
							Last {range} days
						</ToggleButton>
					))}
				</ToggleButtonGroup>
			</Box>

			<Box className={'stat-grid'}>
				<StatCard
					label="Revenue"
					value={stats ? formatMoney(stats.revenue) : undefined}
					loading={loading && !stats}
					icon={<PaymentsOutlinedIcon />}
					tone="orange"
					delta={stats?.revenueChange}
					deltaLabel={deltaLabel}
				/>
				<StatCard
					label="Orders"
					value={stats?.orders}
					loading={loading && !stats}
					icon={<ReceiptLongOutlinedIcon />}
					tone="blue"
					delta={stats?.ordersChange}
					deltaLabel={deltaLabel}
					onClick={() => router.push(`${base}/orders`)}
				/>
				<StatCard
					label="Average order"
					value={stats ? formatMoney(stats.averageOrder) : undefined}
					loading={loading && !stats}
					icon={<ShoppingBasketOutlinedIcon />}
					tone="green"
					note={`Cancelled orders are not counted`}
				/>
				{isAdmin ? (
					<StatCard
						label="Buyers"
						value={stats?.buyers ?? 0}
						loading={loading && !stats}
						icon={<PeopleAltOutlinedIcon />}
						tone="red"
						note={`${stats?.newBuyers ?? 0} joined in the last ${days} days`}
						onClick={() => router.push('/_admin/members')}
					/>
				) : (
					<StatCard
						label="Rating"
						value={stats ? `${stats.averageRating} / 5` : undefined}
						loading={loading && !stats}
						icon={<StarOutlineRoundedIcon />}
						tone="red"
						note={`${stats?.reviews ?? 0} reviews, ${stats?.notRepliedReviews ?? 0} waiting for a reply`}
						onClick={() => router.push('/_seller/reviews')}
					/>
				)}
			</Box>

			{!isAdmin && (
				<Box className={'stat-grid small'}>
					<StatCard
						label="Followers"
						value={stats?.followers ?? 0}
						loading={loading && !stats}
						icon={<PeopleAltOutlinedIcon />}
						tone="orange"
						note={`${stats?.newFollowers ?? 0} new in the last ${days} days`}
						onClick={() => router.push('/_seller/followers')}
					/>
					<StatCard
						label="Active products"
						value={stats?.products ?? 0}
						loading={loading && !stats}
						icon={<StorefrontOutlinedIcon />}
						tone="blue"
						onClick={() => router.push('/_seller/products')}
					/>
					<StatCard
						label="Low stock"
						value={stats?.lowStockProducts ?? 0}
						loading={loading && !stats}
						icon={<WarningAmberRoundedIcon />}
						tone="red"
						note={'5 or fewer left'}
						onClick={() => router.push('/_seller/products')}
					/>
				</Box>
			)}

			{isAdmin && (
				<Box className={'stat-grid small'}>
					<StatCard
						label="Active sellers"
						value={stats?.sellers ?? 0}
						loading={loading && !stats}
						icon={<StorefrontOutlinedIcon />}
						tone="green"
						onClick={() => router.push('/_admin/sellers')}
					/>
					<StatCard
						label="Waiting for approval"
						value={stats?.pendingSellers ?? 0}
						loading={loading && !stats}
						icon={<HourglassTopRoundedIcon />}
						tone="orange"
						onClick={() => router.push('/_admin/sellers')}
					/>
					<StatCard
						label="New support messages"
						value={stats?.newInquiries ?? 0}
						loading={loading && !stats}
						icon={<MailOutlineRoundedIcon />}
						tone="blue"
						onClick={() => router.push('/_admin/cs')}
					/>
					<StatCard
						label="Product rating"
						value={stats ? `${stats.averageRating} / 5` : undefined}
						loading={loading && !stats}
						icon={<StarOutlineRoundedIcon />}
						tone="red"
						note={`${stats?.reviews ?? 0} reviews`}
						onClick={() => router.push('/_admin/reviews')}
					/>
				</Box>
			)}

			<Box className={'dash-grid two-one'}>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>{metric === 'revenue' ? 'Revenue' : 'Orders'} by day</h3>
							<span>
								{metric === 'revenue' ? formatMoney(stats?.revenue ?? 0) : `${stats?.orders ?? 0} orders`} in the last{' '}
								{days} days
							</span>
						</div>
						<Box className={'chart-tools'}>
							<ToggleButtonGroup size="small" exclusive value={metric} onChange={(e, v) => v && setMetric(v)}>
								<ToggleButton value="revenue">Revenue</ToggleButton>
								<ToggleButton value="orders">Orders</ToggleButton>
							</ToggleButtonGroup>
							<ToggleButtonGroup size="small" exclusive value={asTable ? 'table' : 'chart'}>
								<ToggleButton value="chart" onClick={() => setAsTable(false)}>
									Chart
								</ToggleButton>
								<ToggleButton value="table" onClick={() => setAsTable(true)}>
									Table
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
										<th>Date</th>
										<th>Orders</th>
										<th>Revenue</th>
									</tr>
								</thead>
								<tbody>
									{[...daily].reverse().map((ele) => (
										<tr key={ele.date}>
											<td>{moment(ele.date).format('ddd, MMM D')}</td>
											<td>{ele.orders}</td>
											<td>{formatMoney(ele.revenue)}</td>
										</tr>
									))}
								</tbody>
							</table>
						</Box>
					) : (
						<TrendChart
							data={daily.map((ele) => ({ date: ele.date, value: metric === 'revenue' ? ele.revenue : ele.orders }))}
							axisFormat={metric === 'revenue' ? compactMoney : compactNumber}
							valueFormat={metric === 'revenue' ? formatMoney : (value) => `${value}`}
							valueLabel={metric === 'revenue' ? 'revenue' : 'orders'}
						/>
					)}
				</Stack>

				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>Orders by status</h3>
							<span>All orders placed in the last {days} days</span>
						</div>
					</Box>
					{stats ? (
						<SegmentBar
							unit={'orders'}
							segments={Object.keys(orderStatusSeries).map((key) => ({
								key,
								label: orderStatusSeries[key].label,
								slot: orderStatusSeries[key].slot,
								value: stats.statusCounts.find((ele) => ele.key === key)?.count ?? 0,
							}))}
						/>
					) : (
						<Skeleton variant="rounded" height={200} />
					)}
					{side}
				</Stack>
			</Box>

			<Box className={'dash-grid halves'}>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>Top products</h3>
							<span>By revenue, last {days} days</span>
						</div>
					</Box>
					<BarList
						items={(stats?.topProducts ?? []).map((ele) => ({
							key: ele._id,
							label: ele.productTitle,
							image: getImageUrl(ele.productImage),
							value: ele.revenue,
							display: formatMoney(ele.revenue),
							detail: `${ele.sold} sold · ${formatMoney(ele.revenue)}`,
						}))}
					/>
				</Stack>

				{isAdmin ? (
					<Stack className={'panel-card chart-card'}>
						<Box className={'chart-head'}>
							<div>
								<h3>Top sellers</h3>
								<span>By revenue, last {days} days</span>
							</div>
						</Box>
						<BarList
							items={(stats?.topSellers ?? []).map((ele) => ({
								key: ele._id,
								label: ele.memberStoreName,
								image: getImageUrl(ele.memberImage),
								value: ele.revenue,
								display: formatMoney(ele.revenue),
								detail: `${ele.orders} orders · ${formatMoney(ele.revenue)}`,
							}))}
						/>
					</Stack>
				) : (
					<Stack className={'panel-card chart-card'}>
						<Box className={'chart-head'}>
							<div>
								<h3>Low stock</h3>
								<span>
									{stats?.lowStockProducts ?? 0} active product{stats?.lowStockProducts === 1 ? '' : 's'} with 5 or
									fewer left
								</span>
							</div>
						</Box>
						<LowStockList stats={stats} onEdit={(id) => router.push(`/_seller/products/edit?id=${id}`)} />
					</Stack>
				)}
			</Box>

			<Box className={'dash-grid halves'}>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>Sales by category</h3>
							<span>Item revenue, last {days} days</span>
						</div>
					</Box>
					<BarList
						items={(stats?.categoryShare ?? []).map((ele) => ({
							key: ele.key,
							label: ele.key,
							value: ele.amount ?? 0,
							display: compactMoney(ele.amount ?? 0),
							detail: `${ele.count} items · ${formatMoney(ele.amount ?? 0)}`,
						}))}
					/>
				</Stack>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>Payment methods</h3>
							<span>Orders, last {days} days</span>
						</div>
					</Box>
					<BarList
						items={(stats?.paymentCounts ?? []).map((ele) => ({
							key: ele.key,
							label: paymentLabels[ele.key] ?? ele.key,
							value: ele.count,
							display: `${ele.count}`,
							detail: `${ele.count} orders · ${formatMoney(ele.amount ?? 0)}`,
						}))}
					/>
				</Stack>
			</Box>

			{isAdmin && (
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>Low stock</h3>
							<span>{stats?.lowStockProducts ?? 0} active products with 5 or fewer left, all sellers</span>
						</div>
					</Box>
					<LowStockList stats={stats} onEdit={() => router.push('/_admin/products')} />
				</Stack>
			)}
		</Stack>
	);
};

const LowStockList = ({ stats, onEdit }: { stats?: DashboardStats; onEdit: (id: string) => void }) => {
	const list = stats?.lowStockList ?? [];
	if (!list.length) return <p className={'chart-empty'}>Every product has enough stock.</p>;
	return (
		<Box className={'low-stock-list'}>
			{list.map((ele) => (
				<Box key={ele._id} className={'low-stock-item'} onClick={() => onEdit(ele._id)}>
					<img src={getImageUrl(ele.productImage)} alt={''} />
					<span>{ele.productTitle}</span>
					<b className={ele.productStock === 0 ? 'out' : ''}>
						{ele.productStock === 0 ? (
							'Out of stock'
						) : (
							<>
								<WarningAmberRoundedIcon /> {ele.productStock} left
							</>
						)}
					</b>
				</Box>
			))}
		</Box>
	);
};

export default DashboardView;
