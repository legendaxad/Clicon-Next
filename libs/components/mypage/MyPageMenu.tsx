import React from 'react';
import { useRouter } from 'next/router';
import { Box } from '@mui/material';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import CompareArrowsRoundedIcon from '@mui/icons-material/CompareArrowsRounded';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { logOut } from '../../auth';
import { sweetConfirmAlert } from '../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';

export const myPageMenu = [
	{ label: 'Dashboard', category: 'dashboard', icon: <StorefrontOutlinedIcon /> },
	{ label: 'Order History', category: 'orders', icon: <ReceiptLongOutlinedIcon /> },
	{ label: 'Track Order', href: '/track-order', icon: <LocationOnOutlinedIcon /> },
	{ label: 'Shopping Cart', href: '/cart', icon: <ShoppingCartOutlinedIcon /> },
	{ label: 'Wishlist', href: '/wishlist', icon: <FavoriteBorderRoundedIcon /> },
	{ label: 'Compare', href: '/compare', icon: <CompareArrowsRoundedIcon /> },
	{ label: 'Cards & Address', category: 'cards', icon: <CreditCardOutlinedIcon /> },
	{ label: 'Following', category: 'following', icon: <StorefrontRoundedIcon /> },
	{ label: 'Browsing History', category: 'history', icon: <HistoryRoundedIcon /> },
	{ label: 'Setting', category: 'settings', icon: <SettingsOutlinedIcon /> },
];

/** left menu of every /mypage screen (27-34) **/
const MyPageMenu = ({ category }: { category: string }) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	// the order detail screen belongs to Order History
	const active = category === 'order' ? 'orders' : category;

	const logoutHandler = async () => {
		if (!(await sweetConfirmAlert('Do you want to log out?'))) return;
		logOut();
		await router.push('/');
	};

	return (
		<Box className={'mypage-menu'}>
			{myPageMenu.map((item) => (
				<button
					key={item.label}
					className={`menu-item ${item.category === active ? 'active' : ''}`}
					onClick={() =>
						item.href
							? router.push(item.href)
							: router.push({ pathname: '/mypage', query: { category: item.category } })
					}
				>
					{item.icon}
					<span>{t(item.label)}</span>
				</button>
			))}
			<button className={'menu-item'} onClick={logoutHandler}>
				<LogoutRoundedIcon />
				<span>{t('Log-out')}</span>
			</button>
		</Box>
	);
};

export default MyPageMenu;
