import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { Avatar, Box, Button } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';
import ReceiptOutlinedIcon from '@mui/icons-material/ReceiptOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { GET_MY_ORDER_STATS, GET_MY_ORDERS, GET_VISITED } from '../../../apollo/user/query';
import { Member } from '../../types/member/member';
import { Order, OrderStats } from '../../types/order/order';
import { Product } from '../../types/product/product';
import { AddressType } from '../../enums/member.enum';
import { T } from '../../types/common';
import { getImageUrl } from '../../utils';
import useLikeProduct from '../../hooks/useLikeProduct';
import ProductCard from '../common/ProductCard';
import { SkeletonList } from '../common/ProductCardSkeleton';
import OrderTable from './OrderTable';
import PaymentCard from './PaymentCard';
import AddressBox from './AddressBox';
import AddressModal from './AddressModal';
import AddCardModal from './AddCardModal';
import { useTranslation } from 'next-i18next/pages';

/** screen 27 **/
const Dashboard = ({ profile, refetchProfile }: { profile: Member; refetchProfile: () => void }) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [addressType, setAddressType] = useState<AddressType | null>(null);
	const [addCard, setAddCard] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const { data: statsData } = useQuery(GET_MY_ORDER_STATS, { fetchPolicy: 'network-only' });
	const { data: ordersData, loading: ordersLoading } = useQuery(GET_MY_ORDERS, {
		fetchPolicy: 'network-only',
		variables: { input: { page: 1, limit: 7, search: {} } },
	});
	const {
		data: visitedData,
		loading: visitedLoading,
		refetch: visitedRefetch,
	} = useQuery(GET_VISITED, {
		fetchPolicy: 'network-only',
		variables: { input: { page: 1, limit: 4 } },
	});
	const likeProductHandler = useLikeProduct(visitedRefetch);

	const stats: OrderStats | undefined = statsData?.getMyOrderStats;
	const orders: Order[] = ordersData?.getMyOrders?.list ?? [];
	const visited: Product[] = visitedData?.getVisited?.list ?? [];
	const firstName = profile.memberFullName.split(' ')[0];
	const fallback = {
		firstName: firstName,
		lastName: profile.memberFullName.split(' ').slice(1).join(' '),
		email: profile.memberEmail,
		phone: profile.memberPhone ?? '',
	};
	const statBoxes = [
		{ key: 'total', label: 'Total Orders', value: stats?.totalOrders, icon: <RocketLaunchOutlinedIcon /> },
		{ key: 'pending', label: 'Pending Orders', value: stats?.pendingOrders, icon: <ReceiptOutlinedIcon /> },
		{ key: 'completed', label: 'Completed Orders', value: stats?.completedOrders, icon: <Inventory2OutlinedIcon /> },
	];
	const goTo = (category: string) => router.push({ pathname: '/mypage', query: { category } });

	return (
		<Box className={'mypage-dashboard'}>
			<Box className={'hello'}>
				<h2>
					{t('Hello,')} {firstName}
				</h2>
				<p>
					{t('From your account dashboard. you can easily check & view your')}{' '}
					<a onClick={() => goTo('orders')}>{t('Recent Orders')}</a>
					{t(', manage your')} <a onClick={() => goTo('cards')}>{t('Shipping and Billing Addresses')}</a>{' '}
					{t('and edit your')} <a onClick={() => goTo('settings')}>{t('Password')}</a> {t('and')}{' '}
					<a onClick={() => goTo('settings')}>{t('Account Details')}</a>.
				</p>
			</Box>

			<Box className={'dash-row'}>
				<Box className={'mypage-box account-box'}>
					<h4 className={'box-title'}>{t('Account Info')}</h4>
					<Box className={'box-body'}>
						<Box className={'who'}>
							<Avatar src={getImageUrl(profile.memberImage)} sx={{ width: 48, height: 48 }} />
							<Box>
								<strong>{profile.memberFullName}</strong>
								<span>
									{profile.memberBillingAddress
										? `${profile.memberBillingAddress.city}, ${profile.memberBillingAddress.country}`
										: t('Clicon member')}
								</span>
							</Box>
						</Box>
						<p>
							<span>{t('Email:')}</span> {profile.memberEmail}
							{!profile.memberVerified && (
								<Link href={'/account/verify-email'} className={'verify-link'}>
									{t('Verify')}
								</Link>
							)}
						</p>
						<p>
							<span>{t('Phone:')}</span> {profile.memberPhone || '-'}
						</p>
						<Button variant="outlined" className={'outline-btn'} onClick={() => goTo('settings')}>
							{t('Edit Account')}
						</Button>
					</Box>
				</Box>

				<AddressBox
					title={t('Billing Address')}
					address={profile.memberBillingAddress}
					onEdit={() => setAddressType(AddressType.BILLING)}
				/>

				<Box className={'stat-boxes'}>
					{statBoxes.map((box) => (
						<Box key={box.key} className={`stat-box ${box.key}`}>
							<span className={'stat-icon'}>{box.icon}</span>
							<Box>
								<strong>{box.value ?? '-'}</strong>
								<span>{t(box.label)}</span>
							</Box>
						</Box>
					))}
				</Box>
			</Box>

			<Box className={'mypage-box'}>
				<Box className={'box-title row'}>
					<h4>{t('Payment Option')}</h4>
					<a onClick={() => setAddCard(true)}>
						{t('Add Card')} <ArrowForwardRoundedIcon />
					</a>
				</Box>
				<Box className={'cards-row'}>
					{(profile.memberCards ?? []).slice(0, 2).map((card) => (
						<PaymentCard key={card._id} card={card} />
					))}
					{(profile.memberCards ?? []).length < 2 && (
						<button className={'add-card-tile'} onClick={() => setAddCard(true)}>
							<AddRoundedIcon />
							<span>{t('Add a card')}</span>
						</button>
					)}
				</Box>
			</Box>

			<Box className={'mypage-box'}>
				<Box className={'box-title row'}>
					<h4>{t('Recent Order')}</h4>
					<a onClick={() => goTo('orders')}>
						{t('View All')} <ArrowForwardRoundedIcon />
					</a>
				</Box>
				{orders.length > 0 ? (
					<OrderTable orders={orders} />
				) : (
					<p className={'box-empty'}>{ordersLoading ? t('Loading...') : t('You have no orders yet.')}</p>
				)}
			</Box>

			<Box className={'mypage-box'}>
				<Box className={'box-title row'}>
					<h4>{t('Browsing History')}</h4>
					<a onClick={() => goTo('history')}>
						{t('View All')} <ArrowForwardRoundedIcon />
					</a>
				</Box>
				<Box className={'history-grid'}>
					{visitedLoading && !visited.length ? (
						<SkeletonList count={4} />
					) : visited.length ? (
						visited.map((product) => (
							<ProductCard key={product._id} product={product} likeProductHandler={likeProductHandler} />
						))
					) : (
						<p className={'box-empty'}>{t('Products you look at will show up here.')}</p>
					)}
				</Box>
			</Box>

			<AddressModal
				addressType={addressType}
				address={addressType === AddressType.BILLING ? profile.memberBillingAddress : profile.memberShippingAddress}
				fallback={fallback as T}
				onClose={() => setAddressType(null)}
				onSaved={refetchProfile}
			/>
			<AddCardModal open={addCard} onClose={() => setAddCard(false)} onSaved={refetchProfile} />
		</Box>
	);
};

export default Dashboard;
