import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next/pages';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Avatar, Badge, Box, Divider, IconButton, Menu, MenuItem, Stack, Tooltip } from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import { assistantVar, cartDrawerVar, cartVar, compareVar, storeThemeVar, userVar } from '../../apollo/store';
import { GET_CATEGORIES, GET_CURRENCY_RATES } from '../../apollo/user/query';
import { Category } from '../types/category/category';
import { CurrencyRate } from '../types/product/product';
import SearchBox from './common/SearchBox';
import SignInPopup from './account/SignInPopup';
import CartDrawer from './cart/CartDrawer';
import MobileMenu from './common/MobileMenu';
import MegaMenu from './common/MegaMenu';
import PreferencesMenu from './common/PreferencesMenu';
import NotificationMenu from './common/NotificationMenu';
import Logo from './common/Logo';
import { getJwtToken, logOut, updateUserInfo } from '../auth';
import { MemberType } from '../enums/member.enum';
import { changeStoreTheme, getImageUrl } from '../utils';
import useDeviceDetect, { isDeviceKnown } from '../hooks/useDeviceDetect';

/** beside "Shop", which opens the panel with everything else **/
const navLinks = [
	{ label: 'New', href: '/shop?sort=newest', param: 'sort', value: 'newest' },
	{ label: 'Deals', href: '/shop?onSale=true', param: 'onSale', value: 'true' },
];
const MENU_WAIT = 140; // the mouse may cross the bar without opening the panel

const Top = () => {
	const device = useDeviceDetect();
	const [deviceKnown, setDeviceKnown] = useState<boolean>(isDeviceKnown);
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const storeTheme = useReactiveVar(storeThemeVar);
	const cart = useReactiveVar(cartVar);
	const compareList = useReactiveVar(compareVar);
	const cartCount = cart.reduce((sum, ele) => sum + ele.itemQuantity, 0);
	const [megaOpen, setMegaOpen] = useState<boolean>(false);
	const [preferencesAnchor, setPreferencesAnchor] = useState<null | HTMLElement>(null);
	const [userAnchor, setUserAnchor] = useState<null | HTMLElement>(null);
	const [signInAnchor, setSignInAnchor] = useState<null | HTMLElement>(null);
	const [menuOpen, setMenuOpen] = useState<boolean>(false);
	const megaTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const megaButton = useRef<HTMLButtonElement>(null);
	// the home page opens on the dark hero, so its header is dark too
	const isHome = router.pathname === '/';

	/** APOLLO REQUESTS **/
	const { data: getCurrencyRatesData } = useQuery(GET_CURRENCY_RATES, { fetchPolicy: 'cache-first' });
	const { data: getCategoriesData } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const rates: CurrencyRate[] = getCurrencyRatesData?.getCurrencyRates ?? [];
	const categories: Category[] = getCategoriesData?.getCategories ?? [];

	/** LIFECYCLES **/
	useEffect(() => {
		setDeviceKnown(true);
	}, []);

	useEffect(() => {
		const jwt = getJwtToken();
		if (jwt) updateUserInfo(jwt);
	}, []);

	useEffect(() => {
		const closeHandler = () => setMegaOpen(false);
		router.events.on('routeChangeStart', closeHandler);
		return () => {
			clearTimeout(megaTimer.current);
			router.events.off('routeChangeStart', closeHandler);
		};
	}, [router.events]);

	useEffect(() => {
		if (!megaOpen) return;
		const keyHandler = (e: KeyboardEvent) => {
			if (e.key !== 'Escape') return;
			setMegaOpen(false);
			megaButton.current?.focus();
		};
		window.addEventListener('keydown', keyHandler);
		return () => window.removeEventListener('keydown', keyHandler);
	}, [megaOpen]);

	/** HANDLERS **/
	const megaHoverHandler = (open: boolean) => {
		clearTimeout(megaTimer.current);
		megaTimer.current = setTimeout(() => setMegaOpen(open), MENU_WAIT);
	};

	const megaClickHandler = () => {
		clearTimeout(megaTimer.current);
		setMegaOpen(!megaOpen);
	};

	const userClickHandler = (event: React.MouseEvent<HTMLElement>) => {
		if (user?._id) setUserAnchor(event.currentTarget);
		else setSignInAnchor(event.currentTarget);
	};

	const userMenuHandler = async (href: string) => {
		setUserAnchor(null);
		await router.push(href);
	};

	const logoutHandler = async () => {
		setUserAnchor(null);
		logOut();
		await router.push('/');
	};

	const isDark = storeTheme.mode === 'dark';
	const themeLabel = (isDark ? t('Light mode') : t('Dark mode')) as string;
	const themeButton = (
		<Tooltip title={themeLabel}>
			<IconButton
				className={'theme-toggle'}
				aria-label={themeLabel}
				onClick={() => changeStoreTheme(isDark ? 'light' : 'dark')}
			>
				{isDark ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
			</IconButton>
		</Tooltip>
	);
	// takes a place in the bar only while something is being compared
	const compareButton = compareList.length > 0 && (
		<Tooltip title={t('Compare')}>
			<IconButton
				className={'icon'}
				aria-label={`${t('Compare')} ${compareList.length}`}
				onClick={() => router.push('/compare')}
			>
				<Badge badgeContent={compareList.length} className={'count-badge'}>
					<SyncAltRoundedIcon />
				</Badge>
			</IconButton>
		</Tooltip>
	);

	const tabs = [
		{ label: 'Home', href: '/', icon: <HomeOutlinedIcon /> },
		{ label: 'Shop', href: '/shop', icon: <GridViewRoundedIcon /> },
		{ label: 'Wishlist', href: '/wishlist', icon: <FavoriteBorderRoundedIcon /> },
		{ label: 'Account', href: user?._id ? '/mypage' : '/account/join', icon: <PersonOutlineRoundedIcon /> },
	];

	const mobileTop = (
		<div key={'mobile'} className={'top-tree for-mobile'}>
			<Stack className={`navbar-main ${isHome ? 'on-dark' : ''}`}>
				<Box className={'bar-row'}>
					<IconButton onClick={() => setMenuOpen(true)} aria-label={t('Open menu') as string} className={'menu-btn'}>
						<MenuRoundedIcon />
					</IconButton>
					<Link href={'/'} className={'logo-box'}>
						<Logo />
					</Link>
					<Box className={'icons'}>
						{compareButton}
						{user?._id && <NotificationMenu />}
						<IconButton onClick={() => cartDrawerVar(true)} aria-label={`${t('Cart')} ${cartCount || ''}`.trim()}>
							<Badge badgeContent={cartCount || null} className={'count-badge cart-target'}>
								<ShoppingBagOutlinedIcon />
							</Badge>
						</IconButton>
					</Box>
				</Box>
				<SearchBox />
			</Stack>
			<MobileMenu
				open={menuOpen}
				categories={categories}
				rates={rates}
				themeButton={themeButton}
				onClose={() => setMenuOpen(false)}
			/>
			<CartDrawer />

			{/* bottom tab bar, always in thumb reach */}
			<nav className={'bottom-nav'} aria-label={t('Main menu') as string}>
				{tabs.map((tab, index) => {
					const active = tab.href === '/' ? isHome : router.pathname.startsWith(tab.href);
					return (
						<React.Fragment key={tab.label}>
							{index === 2 && (
								<button type="button" className={'tab'} onClick={() => assistantVar({ open: true })}>
									<AutoAwesomeOutlinedIcon />
									<span>{t('Ask AI')}</span>
								</button>
							)}
							<Link
								href={tab.href}
								className={`tab ${active ? 'active' : ''}`}
								aria-current={active ? 'page' : undefined}
							>
								{tab.icon}
								<span>{t(tab.label)}</span>
							</Link>
						</React.Fragment>
					);
				})}
			</nav>
		</div>
	);

	const desktopTop = (
		<div key={'desktop'} className={'top-tree for-desktop'}>
			{/* ONE BAR, stays at the top of the window */}
			<Stack className={`main-bar ${isHome ? 'on-dark' : ''}`} onMouseLeave={() => megaHoverHandler(false)}>
				<Stack className={'container bar-row'}>
					<Link href={'/'} className={'logo-box'}>
						<Logo />
					</Link>
					<Box className={'nav-links'} component="nav" aria-label={t('Main menu') as string}>
						<button
							ref={megaButton}
							type="button"
							className={`nav-link shop-btn ${megaOpen ? 'open' : ''}`}
							aria-expanded={megaOpen}
							aria-controls={'mega-menu'}
							onClick={megaClickHandler}
							onMouseEnter={() => megaHoverHandler(true)}
						>
							{t('Shop')} <KeyboardArrowDownRoundedIcon />
						</button>
						{navLinks.map((ele) => (
							<Link
								key={ele.href}
								href={ele.href}
								className={`nav-link ${router.query[ele.param] === ele.value && !router.query.category ? 'active' : ''}`}
								onMouseEnter={() => megaHoverHandler(false)}
							>
								{t(ele.label)}
							</Link>
						))}
					</Box>
					<SearchBox />
					<Box className={'icons'}>
						<Tooltip title={t('Language and currency')}>
							<IconButton
								className={'icon'}
								aria-label={t('Language and currency') as string}
								onClick={(e) => setPreferencesAnchor(e.currentTarget)}
							>
								<LanguageRoundedIcon />
							</IconButton>
						</Tooltip>
						<PreferencesMenu anchorEl={preferencesAnchor} rates={rates} onClose={() => setPreferencesAnchor(null)} />
						{compareButton}
						<Tooltip title={t('Wishlist')}>
							<IconButton
								className={'icon'}
								aria-label={t('Wishlist') as string}
								onClick={() => router.push('/wishlist')}
							>
								<FavoriteBorderRoundedIcon />
							</IconButton>
						</Tooltip>
						{user?._id && <NotificationMenu />}
						<Tooltip title={user?._id ? user.memberFullName : t('Sign In')}>
							<IconButton className={'icon'} aria-label={t('Account') as string} onClick={userClickHandler}>
								{user?._id ? (
									<Avatar src={getImageUrl(user.memberImage)} alt={''} sx={{ width: 28, height: 28 }} />
								) : (
									<PersonOutlineRoundedIcon />
								)}
								{user?._id && !user.memberVerified && <span className={'unverified-dot'} />}
							</IconButton>
						</Tooltip>
						<IconButton
							className={'icon cart-btn'}
							aria-label={`${t('Cart')} ${cartCount || ''}`.trim()}
							onClick={() => cartDrawerVar(true)}
						>
							<Badge badgeContent={cartCount || null} className={'count-badge cart-target'}>
								<ShoppingBagOutlinedIcon />
							</Badge>
						</IconButton>
						<Menu
							anchorEl={userAnchor}
							open={Boolean(userAnchor)}
							onClose={() => setUserAnchor(null)}
							anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
							transformOrigin={{ vertical: 'top', horizontal: 'right' }}
						>
							<Box className={'user-menu-head'}>
								<strong>{user?.memberFullName}</strong>
								<span>{user?.memberEmail}</span>
							</Box>
							<Divider />
							{user?._id && !user.memberVerified && (
								<MenuItem className={'verify-item'} onClick={() => userMenuHandler('/account/verify-email')}>
									{t('Verify your email')} <span className={'dot'} />
								</MenuItem>
							)}
							<MenuItem onClick={() => userMenuHandler('/mypage')}>{t('My Account')}</MenuItem>
							<MenuItem onClick={() => userMenuHandler('/mypage?category=orders')}>{t('Order History')}</MenuItem>
							{user?.memberType === MemberType.SELLER && (
								<MenuItem onClick={() => userMenuHandler('/_seller')}>{t('Seller Panel')}</MenuItem>
							)}
							{user?.memberType === MemberType.ADMIN && (
								<MenuItem onClick={() => userMenuHandler('/_admin')}>{t('Admin Panel')}</MenuItem>
							)}
							<MenuItem onClick={logoutHandler}>{t('Log out')}</MenuItem>
						</Menu>
						<SignInPopup anchorEl={signInAnchor} onClose={() => setSignInAnchor(null)} />
					</Box>
				</Stack>

				{megaOpen && (
					<Box onMouseEnter={() => megaHoverHandler(true)}>
						<MegaMenu categories={categories} onClose={() => setMegaOpen(false)} />
					</Box>
				)}
			</Stack>
			{megaOpen && <Box className={'mega-shade'} onClick={() => setMegaOpen(false)} />}
			<CartDrawer />
		</div>
	);

	// the first page comes with both bars and CSS shows the right one, so phones do not see the page jump
	return (
		<>
			{(!deviceKnown || device === 'mobile') && mobileTop}
			{(!deviceKnown || device === 'desktop') && desktopTop}
		</>
	);
};

export default Top;
