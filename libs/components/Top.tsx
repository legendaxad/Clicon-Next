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
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import {
	assistantVar,
	cartDrawerVar,
	cartVar,
	compareVar,
	currencyVar,
	storeThemeVar,
	userVar,
} from '../../apollo/store';
import { GET_CATEGORIES, GET_CURRENCY_RATES } from '../../apollo/user/query';
import { Category } from '../types/category/category';
import { CurrencyRate } from '../types/product/product';
import { saveCurrency } from '../shop';
import SearchBox from './common/SearchBox';
import SignInPopup from './account/SignInPopup';
import CartDrawer from './cart/CartDrawer';
import MobileMenu from './common/MobileMenu';
import MegaMenu from './common/MegaMenu';
import NotificationMenu from './common/NotificationMenu';
import Logo from './common/Logo';
import { useMoney } from './common/PriceTag';
import { getJwtToken, logOut, updateUserInfo } from '../auth';
import { MemberType } from '../enums/member.enum';
import { FREE_SHIPPING_FROM, languages } from '../config';
import { changeLanguage, changeStoreTheme, getImageUrl } from '../utils';
import useDeviceDetect, { isDeviceKnown } from '../hooks/useDeviceDetect';

/** categories that get their own place next to "All products" **/
const mainCategories = ['smartphone', 'computer-laptop', 'headphone', 'gaming-console', 'camera-photo'];
const MENU_WAIT = 140; // the mouse may cross the bar without opening the panel

const Top = () => {
	const device = useDeviceDetect();
	const [deviceKnown, setDeviceKnown] = useState<boolean>(isDeviceKnown);
	const router = useRouter();
	const { t } = useTranslation('common');
	const money = useMoney();
	const user = useReactiveVar(userVar);
	const currency = useReactiveVar(currencyVar);
	const storeTheme = useReactiveVar(storeThemeVar);
	const cart = useReactiveVar(cartVar);
	const compareList = useReactiveVar(compareVar);
	const cartCount = cart.reduce((sum, ele) => sum + ele.itemQuantity, 0);
	const [megaOpen, setMegaOpen] = useState<boolean>(false);
	const [langAnchor, setLangAnchor] = useState<null | HTMLElement>(null);
	const [currencyAnchor, setCurrencyAnchor] = useState<null | HTMLElement>(null);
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
	const navCategories = mainCategories
		.map((slug) => categories.find((ele) => ele.categorySlug === slug))
		.filter((ele): ele is Category => !!ele);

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

	const changeCurrencyHandler = (value: CurrencyRate) => {
		saveCurrency(value);
		setCurrencyAnchor(null);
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
	const shippingNote = t('Free standard shipping on orders over {{amount}}', { amount: money(FREE_SHIPPING_FROM) });

	const tabs = [
		{ label: 'Home', href: '/', icon: <HomeOutlinedIcon /> },
		{ label: 'Shop', href: '/shop', icon: <GridViewRoundedIcon /> },
		{ label: 'Wishlist', href: '/wishlist', icon: <FavoriteBorderRoundedIcon /> },
		{ label: 'Account', href: user?._id ? '/mypage' : '/account/join', icon: <PersonOutlineRoundedIcon /> },
	];

	const mobileTop = (
		<div key={'mobile'} className={'top-tree for-mobile'}>
			<Box className={'top-note'}>{shippingNote}</Box>
			<Stack className={`navbar-main ${isHome ? 'on-dark' : ''}`}>
				<Box className={'bar-row'}>
					<IconButton onClick={() => setMenuOpen(true)} aria-label={t('Open menu') as string} className={'menu-btn'}>
						<MenuRoundedIcon />
					</IconButton>
					<Link href={'/'} className={'logo-box'}>
						<Logo />
					</Link>
					<Box className={'icons'}>
						<IconButton
							onClick={() => router.push('/compare')}
							aria-label={`${t('Compare')} ${compareList.length || ''}`.trim()}
						>
							<Badge badgeContent={compareList.length || null} className={'count-badge'}>
								<SyncAltRoundedIcon />
							</Badge>
						</IconButton>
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
									<span>{t('Ask')}</span>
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
			{/* ANNOUNCEMENT */}
			<Stack className={'top-bar'}>
				<Stack className={'container'}>
					<span className={'welcome'}>{shippingNote}</span>
					<Box className={'top-bar-right'}>
						<Link href={'/track-order'}>{t('Track Order')}</Link>
						<Link href={'/cs'}>{t('Support')}</Link>
						<button type="button" className={'select'} onClick={(e) => setLangAnchor(e.currentTarget)}>
							{(languages.find((ele) => ele.code === router.locale) ?? languages[0]).name}
							<KeyboardArrowDownRoundedIcon />
						</button>
						<Menu anchorEl={langAnchor} open={Boolean(langAnchor)} onClose={() => setLangAnchor(null)}>
							{languages.map((lang) => (
								<MenuItem
									key={lang.code}
									selected={lang.code === router.locale}
									onClick={() => {
										setLangAnchor(null);
										changeLanguage(router, lang.code);
									}}
								>
									{lang.name}
								</MenuItem>
							))}
						</Menu>
						<button type="button" className={'select'} onClick={(e) => setCurrencyAnchor(e.currentTarget)}>
							{currency.currencyCode}
							<KeyboardArrowDownRoundedIcon />
						</button>
						<Menu anchorEl={currencyAnchor} open={Boolean(currencyAnchor)} onClose={() => setCurrencyAnchor(null)}>
							{rates.map((rate) => (
								<MenuItem
									key={rate.currencyCode}
									selected={rate.currencyCode === currency.currencyCode}
									onClick={() => changeCurrencyHandler(rate)}
								>
									{rate.currencyCode} ({rate.currencySymbol})
								</MenuItem>
							))}
						</Menu>
						{themeButton}
					</Box>
				</Stack>
			</Stack>

			{/* MAIN BAR AND NAV, stay at the top of the window */}
			<Stack className={`main-bar ${isHome ? 'on-dark' : ''}`} onMouseLeave={() => megaHoverHandler(false)}>
				<Stack className={'container bar-row'}>
					<Link href={'/'} className={'logo-box'}>
						<Logo />
					</Link>
					<SearchBox />
					<Box className={'icons'}>
						<Tooltip title={t('Compare')}>
							<IconButton
								className={'icon'}
								aria-label={`${t('Compare')} ${compareList.length || ''}`.trim()}
								onClick={() => router.push('/compare')}
							>
								<Badge badgeContent={compareList.length || null} className={'count-badge'}>
									<SyncAltRoundedIcon />
								</Badge>
							</IconButton>
						</Tooltip>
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

				<Box className={'container nav-row'} component="nav" aria-label={t('Main menu') as string}>
					<button
						ref={megaButton}
						type="button"
						className={`category-btn ${megaOpen ? 'open' : ''}`}
						aria-expanded={megaOpen}
						aria-controls={'mega-menu'}
						onClick={megaClickHandler}
						onMouseEnter={() => megaHoverHandler(true)}
					>
						<span className={'bars'} aria-hidden />
						{t('All products')}
					</button>
					<Box className={'nav-links'} onMouseEnter={() => megaHoverHandler(false)}>
						{navCategories.map((category) => (
							<Link
								key={category._id}
								href={`/shop?category=${category._id}`}
								className={`nav-link ${router.query.category === category._id ? 'active' : ''}`}
							>
								{t(category.categoryName)}
							</Link>
						))}
						<Link
							href={'/shop?sort=newest'}
							className={`nav-link ${router.query.sort === 'newest' && !router.query.category ? 'active' : ''}`}
						>
							{t('New')}
						</Link>
						<Link
							href={'/shop?onSale=true'}
							className={`nav-link ${router.query.onSale && !router.query.category ? 'active' : ''}`}
						>
							{t('Deals')}
						</Link>
						<Link href={'/blog'} className={`nav-link ${router.pathname.startsWith('/blog') ? 'active' : ''}`}>
							{t('Stories')}
						</Link>
					</Box>
					<button type="button" className={'ask-btn'} onClick={() => assistantVar({ open: true })}>
						<AutoAwesomeOutlinedIcon /> {t('Ask Clicon')}
					</button>
				</Box>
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
