import { useTranslation } from 'next-i18next/pages';
import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { Stack } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import Top from '../Top';
import Footer from '../Footer';
import Breadcrumb, { BreadcrumbItem } from '../common/Breadcrumb';
import { getJwtToken, updateUserInfo } from '../../auth';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const withLayoutBasic = (Component: any) => {
	return (props: any) => {
		const router = useRouter();
		const device = useDeviceDetect();
		const { t } = useTranslation('common');

		const memoizedValues = useMemo(() => {
			let title = 'Clicon',
				crumbs: BreadcrumbItem[] = [];

			switch (router.pathname) {
				case '/account/join':
					title = router.query.tab === 'signup' ? 'Sign Up' : 'Sign In';
					crumbs = [{ label: 'User Account' }, { label: title }];
					break;
				case '/account/forgot-password':
					title = 'Forget Password';
					crumbs = [{ label: 'User Account' }, { label: 'Sign In', href: '/account/join' }, { label: title }];
					break;
				case '/account/reset-password':
					title = 'Reset Password';
					crumbs = [{ label: 'User Account' }, { label: 'Sign In', href: '/account/join' }, { label: title }];
					break;
				case '/account/verify-email':
					title = 'Email Verification';
					crumbs = [
						{ label: 'User Account' },
						{ label: 'Sign Up', href: '/account/join?tab=signup' },
						{ label: title },
					];
					break;
				case '/shop':
					title = 'Shop';
					crumbs = [{ label: 'Shop', href: '/shop' }, { label: 'Shop Grid' }];
					break;
				case '/store':
					title = 'Store';
					crumbs = [{ label: 'Shop', href: '/shop' }, { label: 'Store' }];
					break;
				case '/wishlist':
					title = 'Wishlist';
					crumbs = [{ label: 'Wishlist' }];
					break;
				case '/compare':
					title = 'Compare';
					crumbs = [{ label: 'Compare' }];
					break;
				case '/cart':
					title = 'Shopping Cart';
					crumbs = [{ label: 'Shopping Cart' }];
					break;
				case '/checkout':
					title = 'Checkout';
					crumbs = [{ label: 'Shopping Cart', href: '/cart' }, { label: 'Checkout' }];
					break;
				case '/checkout/success':
					title = 'Order Placed';
					crumbs = [];
					break;
				case '/track-order':
					title = 'Track Order';
					crumbs = [{ label: 'Pages' }, { label: 'Track Order' }];
					break;
				case '/track-order/detail':
					title = 'Track Order';
					crumbs = [{ label: 'User Account' }, { label: 'Track Order', href: '/track-order' }, { label: 'Details' }];
					break;
				case '/mypage': {
					const labels: { [key: string]: string } = {
						dashboard: 'Dashboard',
						orders: 'Order History',
						order: 'Order Details',
						cards: 'Cards & Address',
						history: 'Browsing History',
						following: 'Following',
						settings: 'Setting',
					};
					title = labels[`${router.query.category ?? 'dashboard'}`] ?? 'Dashboard';
					crumbs = [{ label: 'User Account' }, { label: 'Dashboard', href: '/mypage' }];
					if (router.query.category === 'order') {
						crumbs.push({ label: 'Order History', href: '/mypage?category=orders' });
					}
					if (title !== 'Dashboard') crumbs.push({ label: title });
					break;
				}
				case '/blog':
					title = 'Blog';
					crumbs = [{ label: 'Pages' }, { label: 'Blog' }];
					break;
				case '/blog/detail':
					title = 'Blog Details';
					crumbs = [{ label: 'Pages' }, { label: 'Blog', href: '/blog' }, { label: 'Details' }];
					break;
				case '/cs':
					title = 'Customer Support';
					crumbs = [{ label: 'Pages' }, { label: 'Customer Support' }];
					break;
				case '/cs/faq':
					title = 'FAQs';
					crumbs = [{ label: 'Pages' }, { label: 'Customer Support', href: '/cs' }, { label: 'FAQs' }];
					break;
				case '/about':
					title = 'About Us';
					break;
				case '/404':
					title = 'Page Not Found';
					break;
				default:
					break;
			}

			return { title, crumbs };
		}, [router.pathname, router.query.tab, router.query.category]);

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
		}, []);

		return (
			<>
				<Head>
					<title>{`${t(memoizedValues.title)} | Clicon`}</title>
					<meta name={'title'} content={`Clicon`} />
				</Head>
				<Stack id={device === 'mobile' ? 'mobile-wrap' : 'pc-wrap'}>
					<Stack id={'top'}>
						<Top />
					</Stack>

					{memoizedValues.crumbs.length > 0 && <Breadcrumb items={memoizedValues.crumbs} />}

					<Stack id={'main'}>
						<Component {...props} />
					</Stack>

					<Stack id={'footer'}>
						<Footer />
					</Stack>
				</Stack>
			</>
		);
	};
};

export default withLayoutBasic;
