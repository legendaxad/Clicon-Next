import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Box } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { logOut } from '../../auth';
import { sweetConfirmAlert } from '../../sweetAlert';

export const myPageMenu: { label: string; category?: string; href?: string }[] = [
	{ label: 'Overview', category: 'dashboard' },
	{ label: 'Order History', category: 'orders' },
	{ label: 'Points', category: 'points' },
	{ label: 'Notifications', category: 'alerts' },
	{ label: 'Wishlist', href: '/wishlist' },
	{ label: 'Following', category: 'following' },
	{ label: 'Recently viewed', category: 'history' },
	{ label: 'Addresses and cards', category: 'cards' },
	{ label: 'Settings', category: 'settings' },
];

/** a list on the left of the account, on phones a row that scrolls sideways **/
const MyPageMenu = ({ category }: { category: string }) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const menuRef = useRef<HTMLElement>(null);
	// the order detail page belongs to the order history
	const active = category === 'order' ? 'orders' : category;

	/** LIFECYCLES **/
	useEffect(() => {
		const menu = menuRef.current;
		const item = menu?.querySelector<HTMLElement>('.active');
		if (menu && item) menu.scrollLeft = item.offsetLeft - 16;
	}, [active]);

	/** HANDLERS **/
	const logoutHandler = async () => {
		if (!(await sweetConfirmAlert('Do you want to log out?'))) return;
		logOut();
		await router.push('/');
	};

	return (
		<Box className={'mypage-menu'} component={'nav'} aria-label={t('My Account') as string} ref={menuRef}>
			{myPageMenu.map((item) => (
				<Link
					key={item.label}
					href={item.href ?? `/mypage?category=${item.category}`}
					className={item.category === active ? 'active' : ''}
					aria-current={item.category === active ? 'page' : undefined}
				>
					{t(item.label)}
				</Link>
			))}
			<button type="button" onClick={logoutHandler}>
				{t('Log-out')}
			</button>
		</Box>
	);
};

export default MyPageMenu;
