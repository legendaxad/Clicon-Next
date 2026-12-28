import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Box, Button, Chip, Skeleton, Stack, ToggleButton, ToggleButtonGroup } from '@mui/material';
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
import { paymentStatusLabels } from '../../order';
import { orderStatusColor } from '../seller/orders/SellerOrderList';
import { DashboardStats } from '../../types/statistic/statistic';
import { getImageUrl } from '../../utils';
import { useTranslation } from 'next-i18next/pages';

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
	const { t } = useTranslation('common');
	const router = useRouter();
	const [metric, setMetric] = useState<'revenue' | 'orders'>('revenue');
	const [asTable, setAsTable] = useState<boolean>(false);
	const deltaLabel = t('vs previous {{days}} days', { days });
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
							{t('{{days}} days', { days: range })}
						</ToggleButton>
					))}
				</ToggleButtonGroup>
			</Box>

			<Box className={'stat-grid'}>
				<StatCard
					label={t('Revenue')}
					value={stats ? formatMoney(stats.revenue) : undefined}
					loading={loading && !stats}
					icon={<PaymentsOutlinedIcon />}
					tone="orange"
					delta={stats?.revenueChange}
					deltaLabel={deltaLabel}
				/>
				<StatCard
					label={t('Orders')}
					value={stats?.orders}
					loading={loading && !stats}
					icon={<ReceiptLongOutlinedIcon />}
					tone="blue"
					delta={stats?.ordersChange}
					deltaLabel={deltaLabel}
					onClick={() => router.push(`${base}/orders`)}
				/>
				<StatCard
					label={t('Average order')}
					value={stats ? formatMoney(stats.averageOrder) : undefined}
					loading={loading && !stats}
					icon={<ShoppingBasketOutlinedIcon />}
					tone="green"
					note={t('Cancelled orders are not counted')}
				/>
				{isAdmin ? (
					<StatCard
						label={t('Buyers')}
						value={stats?.buyers ?? 0}
						loading={loading && !stats}
						icon={<PeopleAltOutlinedIcon />}
						tone="red"
						note={t('{{n}} joined in the last {{days}} days', { n: stats?.newBuyers ?? 0, days })}
						onClick={() => router.push('/_admin/members')}
					/>
				) : (
					<StatCard
						label={t('Rating')}
						value={stats ? `${stats.averageRating} / 5` : undefined}
						loading={loading && !stats}
						icon={<StarOutlineRoundedIcon />}
						tone="red"
						note={t('{{n}} reviews, {{waiting}} waiting for a reply', {
							n: stats?.reviews ?? 0,
							waiting: stats?.notRepliedReviews ?? 0,
						})}
						onClick={() => router.push('/_seller/reviews')}
					/>
				)}
			</Box>

			{!isAdmin && (
				<Box className={'stat-grid small'}>
					<StatCard
						label={t('Followers')}
						value={stats?.followers ?? 0}
						loading={loading && !stats}
						icon={<PeopleAltOutlinedIcon />}
						tone="orange"
						note={t('{{n}} new in the last {{days}} days', { n: stats?.newFollowers ?? 0, days })}
						onClick={() => router.push('/_seller/followers')}
					/>
					<StatCard
						label={t('Active products')}
						value={stats?.products ?? 0}
						loading={loading && !stats}
						icon={<StorefrontOutlinedIcon />}
						tone="blue"
						onClick={() => router.push('/_seller/products')}
					/>
					<StatCard
						label={t('Low stock')}
						value={stats?.lowStockProducts ?? 0}
						loading={loading && !stats}
						icon={<WarningAmberRoundedIcon />}
						tone="red"
						note={t('{{n}} sold out', { n: stats?.outOfStockProducts ?? 0 })}
						onClick={() => router.push('/_seller/products')}
					/>
				</Box>
			)}

			{isAdmin && (
				<Box className={'stat-grid small'}>
					<StatCard
						label={t('Active sellers')}
						value={stats?.sellers ?? 0}
						loading={loading && !stats}
						icon={<StorefrontOutlinedIcon />}
						tone="green"
						onClick={() => router.push('/_admin/sellers')}
					/>
					<StatCard
						label={t('Waiting for approval')}
						value={stats?.pendingSellers ?? 0}
						loading={loading && !stats}
						icon={<HourglassTopRoundedIcon />}
						tone="orange"
						onClick={() => router.push('/_admin/sellers')}
					/>
					<StatCard
						label={t('New support messages')}
						value={stats?.newInquiries ?? 0}
						loading={loading && !stats}
						icon={<MailOutlineRoundedIcon />}
						tone="blue"
						onClick={() => router.push('/_admin/cs')}
					/>
					<StatCard
						label={t('Product rating')}
						value={stats ? `${stats.averageRating} / 5` : undefined}
						loading={loading && !stats}
						icon={<StarOutlineRoundedIcon />}
						tone="red"
						note={`${stats?.reviews ?? 0} ${t('reviews')}`}
						onClick={() => router.push('/_admin/reviews')}
					/>
				</Box>
			)}

			<Box className={'dash-grid two-one'}>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>
								{metric === 'revenue' ? t('Revenue') : t('Orders')} {t('by day')}
							</h3>
							<span>
								{metric === 'revenue' ? formatMoney(stats?.revenue ?? 0) : t('{{n}} orders', { n: stats?.orders ?? 0 })}{' '}
								{t('in the last')} {days} {t('days')}
							</span>
						</div>
						<Box className={'chart-tools'}>
							<ToggleButtonGroup size="small" exclusive value={metric} onChange={(e, v) => v && setMetric(v)}>
								<ToggleButton value="revenue">{t('Revenue')}</ToggleButton>
								<ToggleButton value="orders">{t('Orders')}</ToggleButton>
							</ToggleButtonGroup>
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
										<th>{t('Orders')}</th>
										<th>{t('Revenue')}</th>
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
							valueLabel={(metric === 'revenue' ? t('Revenue') : t('Orders')) as string}
						/>
					)}
				</Stack>

				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>{t('Orders by status')}</h3>
							<span>
								{t('All orders placed in the last')} {days} {t('days')}
							</span>
						</div>
					</Box>
					{stats ? (
						<SegmentBar
							unit={t('Orders by status') as string}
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

			<Box className={'dash-grid two-one'}>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>{t('Recent orders')}</h3>
							<span>{t('The newest orders, whatever the period above.')}</span>
						</div>
						<Button size="small" onClick={() => router.push(`${base}/orders`)}>
							{t('All orders')}
						</Button>
					</Box>
					<RecentOrders stats={stats} onOpen={(code) => router.push(`${base}/orders?text=${code}`)} />
				</Stack>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>{t('Customers')}</h3>
							<span>
								{t('{{n}} people ordered, {{back}}% of them more than once.', {
									n: stats?.customers ?? 0,
									back: stats?.returningCustomers ?? 0,
								})}
							</span>
						</div>
					</Box>
					<BarList
						items={(stats?.topCustomers ?? []).map((ele) => ({
							key: ele._id,
							label: ele.memberFullName,
							image: getImageUrl(ele.memberImage),
							value: ele.revenue,
							display: formatMoney(ele.revenue),
							detail: `${t('{{n}} orders', { n: ele.orders })} · ${formatMoney(ele.revenue)}`,
						}))}
					/>
				</Stack>
			</Box>

			<Box className={'dash-grid halves'}>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>{t('Top products')}</h3>
							<span>
								{t('By revenue, last')} {days} {t('days')}
							</span>
						</div>
					</Box>
					<BarList
						items={(stats?.topProducts ?? []).map((ele) => ({
							key: ele._id,
							label: ele.productTitle,
							image: getImageUrl(ele.productImage),
							value: ele.revenue,
							display: formatMoney(ele.revenue),
							detail: `${t('{{n}} sold', { n: ele.sold })} · ${formatMoney(ele.revenue)}`,
						}))}
					/>
				</Stack>

				{isAdmin ? (
					<Stack className={'panel-card chart-card'}>
						<Box className={'chart-head'}>
							<div>
								<h3>{t('Top sellers')}</h3>
								<span>
									{t('By revenue, last')} {days} {t('days')}
								</span>
							</div>
						</Box>
						<BarList
							items={(stats?.topSellers ?? []).map((ele) => ({
								key: ele._id,
								label: ele.memberStoreName,
								image: getImageUrl(ele.memberImage),
								value: ele.revenue,
								display: formatMoney(ele.revenue),
								detail: `${t('{{n}} orders', { n: ele.orders })} · ${formatMoney(ele.revenue)}`,
							}))}
						/>
					</Stack>
				) : (
					<Stack className={'panel-card chart-card'}>
						<Box className={'chart-head'}>
							<div>
								<h3>{t('Low stock')}</h3>
								<span>
									{t('{{n}} with 5 or fewer left, {{out}} sold out.', {
										n: stats?.lowStockProducts ?? 0,
										out: stats?.outOfStockProducts ?? 0,
									})}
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
							<h3>{t('Sales by category')}</h3>
							<span>
								{t('Item revenue, last')} {days} {t('days')}
							</span>
						</div>
					</Box>
					<BarList
						items={(stats?.categoryShare ?? []).map((ele) => ({
							key: ele.key,
							label: ele.key,
							value: ele.amount ?? 0,
							display: compactMoney(ele.amount ?? 0),
							detail: `${t('{{n}} items', { n: ele.count })} · ${formatMoney(ele.amount ?? 0)}`,
						}))}
					/>
				</Stack>
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>{t('Payment methods')}</h3>
							<span>
								{t('Orders, last')} {days} {t('days')}
							</span>
						</div>
					</Box>
					<BarList
						items={(stats?.paymentCounts ?? []).map((ele) => ({
							key: ele.key,
							label: paymentLabels[ele.key] ?? ele.key,
							value: ele.count,
							display: `${ele.count}`,
							detail: `${t('{{n}} orders', { n: ele.count })} · ${formatMoney(ele.amount ?? 0)}`,
						}))}
					/>
				</Stack>
			</Box>

			{isAdmin && (
				<Stack className={'panel-card chart-card'}>
					<Box className={'chart-head'}>
						<div>
							<h3>{t('Low stock')}</h3>
							<span>
								{t('{{n}} with 5 or fewer left, {{out}} sold out. All sellers.', {
									n: stats?.lowStockProducts ?? 0,
									out: stats?.outOfStockProducts ?? 0,
								})}
							</span>
						</div>
					</Box>
					<LowStockList stats={stats} onEdit={() => router.push('/_admin/products')} />
				</Stack>
			)}
		</Stack>
	);
};

const RecentOrders = ({ stats, onOpen }: { stats?: DashboardStats; onOpen: (orderCode: string) => void }) => {
	const { t } = useTranslation('common');
	const list = stats?.recentOrders ?? [];
	if (!stats) return <Skeleton variant="rounded" height={200} />;
	if (!list.length) return <p className={'chart-empty'}>{t('No orders yet.')}</p>;
	return (
		<Box className={'recent-orders'}>
			{list.map((ele) => (
				<button key={ele._id} type={'button'} className={'recent-order'} onClick={() => onOpen(ele.orderCode)}>
					<span className={'who'}>
						<strong>{ele.buyerName}</strong>
						<em>
							#{ele.orderCode} · {moment(ele.createdAt).fromNow()}
						</em>
					</span>
					<Chip
						size="small"
						label={t(orderStatusSeries[ele.orderStatus].label)}
						color={orderStatusColor[ele.orderStatus]}
					/>
					<span className={'money'}>
						<strong>{formatMoney(ele.orderTotal)}</strong>
						<em>{t(paymentStatusLabels[ele.paymentStatus])}</em>
					</span>
				</button>
			))}
		</Box>
	);
};

const LowStockList = ({ stats, onEdit }: { stats?: DashboardStats; onEdit: (id: string) => void }) => {
	const { t } = useTranslation('common');
	const list = stats?.lowStockList ?? [];
	if (!list.length) return <p className={'chart-empty'}>{t('Every product has enough stock.')}</p>;
	return (
		<Box className={'low-stock-list'}>
			{list.map((ele) => (
				<Box key={ele._id} className={'low-stock-item'} onClick={() => onEdit(ele._id)}>
					<img src={getImageUrl(ele.productImage)} alt={''} />
					<span>{ele.productTitle}</span>
					<b className={ele.productStock === 0 ? 'out' : ''}>
						{ele.productStock === 0 ? (
							t('Out of stock')
						) : (
							<>
								<WarningAmberRoundedIcon /> {ele.productStock} {t('left')}
							</>
						)}
					</b>
				</Box>
			))}
		</Box>
	);
};

export default DashboardView;
