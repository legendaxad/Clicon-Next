import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useTranslation } from 'next-i18next/pages';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Avatar, Badge, Box, Divider, IconButton, Menu, MenuItem, Stack, Tooltip } from '@mui/material';
import TwitterIcon from '@mui/icons-material/Twitter';
import FacebookIcon from '@mui/icons-material/Facebook';
import PinterestIcon from '@mui/icons-material/Pinterest';
import RedditIcon from '@mui/icons-material/Reddit';
import YouTubeIcon from '@mui/icons-material/YouTube';
import InstagramIcon from '@mui/icons-material/Instagram';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PhoneInTalkOutlinedIcon from '@mui/icons-material/PhoneInTalkOutlined';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import { cartVar, compareVar, currencyVar, storeThemeVar, userVar } from '../../apollo/store';
import { GET_CATEGORIES, GET_CURRENCY_RATES } from '../../apollo/user/query';
import { Category } from '../types/category/category';
import { CurrencyRate } from '../types/product/product';
import { saveCurrency } from '../shop';
import SearchBox from './common/SearchBox';
import SignInPopup from './account/SignInPopup';
import CartPopup from './cart/CartPopup';
import MobileMenu from './common/MobileMenu';
import { getJwtToken, logOut, updateUserInfo } from '../auth';
import { MemberType } from '../enums/member.enum';
import { languages, supportPhone } from '../config';
import { changeLanguage, changeStoreTheme, getImageUrl } from '../utils';
import useDeviceDetect from '../hooks/useDeviceDetect';

const Top = () => {
	const device = useDeviceDetect();
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const currency = useReactiveVar(currencyVar);
	const storeTheme = useReactiveVar(storeThemeVar);
	const cart = useReactiveVar(cartVar);
	const compareList = useReactiveVar(compareVar);
	const cartCount = cart.reduce((sum, ele) => sum + ele.itemQuantity, 0);
	const [categoryAnchor, setCategoryAnchor] = useState<null | HTMLElement>(null);
	const [langAnchor, setLangAnchor] = useState<null | HTMLElement>(null);
	const [currencyAnchor, setCurrencyAnchor] = useState<null | HTMLElement>(null);
	const [userAnchor, setUserAnchor] = useState<null | HTMLElement>(null);
	const [signInAnchor, setSignInAnchor] = useState<null | HTMLElement>(null);
	const [fixed, setFixed] = useState<boolean>(false);
	const [cartAnchor, setCartAnchor] = useState<null | HTMLElement>(null);
	const [menuOpen, setMenuOpen] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const { data: getCurrencyRatesData } = useQuery(GET_CURRENCY_RATES, { fetchPolicy: 'cache-first' });
	const { data: getCategoriesData } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const rates: CurrencyRate[] = getCurrencyRatesData?.getCurrencyRates ?? [];
	const categories: Category[] = getCategoriesData?.getCategories ?? [];

	/** LIFECYCLES **/
	useEffect(() => {
		const jwt = getJwtToken();
		if (jwt) updateUserInfo(jwt);
	}, []);

	useEffect(() => {
		// the main bar sticks to the top once the top bar has scrolled away
		const scrollHandler = () => setFixed(window.scrollY > 140);
		scrollHandler();
		window.addEventListener('scroll', scrollHandler, { passive: true });
		return () => window.removeEventListener('scroll', scrollHandler);
	}, []);

	/** HANDLERS **/
	const changeCurrencyHandler = (value: CurrencyRate) => {
		saveCurrency(value);
		setCurrencyAnchor(null);
	};

	const categoryClickHandler = async (category?: Category) => {
		setCategoryAnchor(null);
		if (!category) await router.push('/shop');
		else await router.push(`/shop?category=${category._id}`);
	};

	const userClickHandler = (event: React.MouseEvent<HTMLElement>) => {
		if (user?._id) setUserAnchor(event.currentTarget);
		else if (device === 'mobile') router.push('/account/join').then();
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

	const themeButton = (
		<Tooltip title={storeTheme.mode === 'dark' ? t('Light mode') : t('Dark mode')}>
			<IconButton
				className={'theme-toggle'}
				aria-label={(storeTheme.mode === 'dark' ? t('Light mode') : t('Dark mode')) as string}
				onClick={() => changeStoreTheme(storeTheme.mode === 'dark' ? 'light' : 'dark')}
			>
				{storeTheme.mode === 'dark' ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
			</IconButton>
		</Tooltip>
	);

	if (device === 'mobile') {
		const tabs = [
			{ label: 'Home', href: '/', icon: <HomeOutlinedIcon /> },
			{ label: 'Shop', href: '/shop', icon: <StorefrontOutlinedIcon /> },
			{ label: 'Wishlist', href: '/wishlist', icon: <FavoriteBorderRoundedIcon /> },
			{ label: 'Cart', href: '/cart', icon: <ShoppingCartOutlinedIcon />, badge: cartCount },
			{ label: 'Account', href: user?._id ? '/mypage' : '/account/join', icon: <PersonOutlineRoundedIcon /> },
		];
		return (
			<Stack className={'navbar'}>
				<Stack className={`navbar-main ${fixed ? 'fixed' : ''}`}>
					<Box className={'bar-row'}>
						<IconButton onClick={() => setMenuOpen(true)} aria-label={t('Open menu')} className={'menu-btn'}>
							<MenuRoundedIcon />
						</IconButton>
						<Link href={'/'} className={'logo-box'}>
							<img src="/img/logo/logo.svg" alt="Clicon" />
						</Link>
						<Box className={'icons'}>
							{themeButton}
							<IconButton onClick={() => router.push('/compare')} aria-label={t('Compare')}>
								<Badge badgeContent={compareList.length} color="default" className={'cart-badge'}>
									<SyncAltRoundedIcon />
								</Badge>
							</IconButton>
							<IconButton onClick={() => router.push('/cart')} aria-label={t('Cart')}>
								<Badge badgeContent={cartCount} showZero color="default" className={'cart-badge cart-target'}>
									<ShoppingCartOutlinedIcon />
								</Badge>
							</IconButton>
						</Box>
					</Box>
					<SearchBox />
				</Stack>
				<MobileMenu open={menuOpen} categories={categories} rates={rates} onClose={() => setMenuOpen(false)} />

				{/* bottom tab bar, always in thumb reach */}
				<Box className={'bottom-nav'}>
					{tabs.map((tab) => {
						const active = tab.href === '/' ? router.pathname === '/' : router.pathname.startsWith(tab.href);
						return (
							<Link key={tab.label} href={tab.href} className={`tab ${active ? 'active' : ''}`}>
								<Badge
									badgeContent={tab.badge ?? 0}
									color="primary"
									className={tab.href === '/cart' ? 'cart-target' : ''}
								>
									{tab.icon}
								</Badge>
								<span>{t(tab.label)}</span>
							</Link>
						);
					})}
				</Box>
			</Stack>
		);
	}

	return (
		<Stack className={'navbar'}>
			{/* TOP BAR */}
			<Stack className={'top-bar'}>
				<Stack className={'container'}>
					<span className={'welcome'}>{t('Welcome to Clicon online eCommerce store.')}</span>
					<Box className={'top-bar-right'}>
						<Box className={'follow'}>
							<span>{t('Follow us')}:</span>
							<TwitterIcon />
							<FacebookIcon />
							<PinterestIcon />
							<RedditIcon />
							<YouTubeIcon />
							<InstagramIcon />
						</Box>
						<Divider orientation="vertical" flexItem className={'divider'} />
						<Box className={'select'} onClick={(e) => setLangAnchor(e.currentTarget)}>
							<span>{(languages.find((ele) => ele.code === router.locale) ?? languages[0]).label}</span>
							<KeyboardArrowDownRoundedIcon />
						</Box>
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
						<Box className={'select'} onClick={(e) => setCurrencyAnchor(e.currentTarget)}>
							<span>{currency.currencyCode}</span>
							<KeyboardArrowDownRoundedIcon />
						</Box>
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
						<Divider orientation="vertical" flexItem className={'divider'} />
						{themeButton}
					</Box>
				</Stack>
			</Stack>

			{/* MAIN BAR */}
			{fixed && <Box className={'main-bar-space'} />}
			<Stack className={`main-bar ${fixed ? 'fixed' : ''}`}>
				<Stack className={'container'}>
					<Link href={'/'} className={'logo-box'}>
						<img src="/img/logo/logo.svg" alt="Clicon" />
					</Link>
					<SearchBox />
					<Box className={'icons'}>
						<IconButton className={'icon'} onClick={(e) => setCartAnchor(e.currentTarget)}>
							<Badge badgeContent={cartCount} showZero className={'cart-badge cart-target'}>
								<ShoppingCartOutlinedIcon />
							</Badge>
						</IconButton>
						<CartPopup anchorEl={cartAnchor} onClose={() => setCartAnchor(null)} />
						<IconButton className={'icon'} onClick={() => router.push('/wishlist')}>
							<FavoriteBorderRoundedIcon />
						</IconButton>
						<IconButton className={'icon'} onClick={userClickHandler}>
							{user?._id ? (
								<Avatar src={getImageUrl(user.memberImage)} sx={{ width: 32, height: 32 }} />
							) : (
								<PersonOutlineRoundedIcon />
							)}
							{user?._id && !user.memberVerified && <span className={'unverified-dot'} />}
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
			</Stack>

			{/* NAV BAR */}
			<Stack className={'nav-bar'}>
				<Stack className={'container'}>
					<Box className={'nav-left'}>
						<Box
							className={`category-btn ${categoryAnchor ? 'open' : ''}`}
							onClick={(e) => setCategoryAnchor(e.currentTarget)}
						>
							<span>{t('All Category')}</span>
							<KeyboardArrowDownRoundedIcon />
						</Box>
						<Menu
							anchorEl={categoryAnchor}
							open={Boolean(categoryAnchor)}
							onClose={() => setCategoryAnchor(null)}
							className={'category-menu'}
						>
							{categories.map((category) => (
								<MenuItem key={category._id} onClick={() => categoryClickHandler(category)}>
									{t(category.categoryName)}
								</MenuItem>
							))}
							<Divider />
							<MenuItem onClick={() => categoryClickHandler()}>{t('Browse All Product')}</MenuItem>
						</Menu>
						<Link href={'/track-order'} className={'nav-link'}>
							<LocationOnOutlinedIcon />
							<span>{t('Track Order')}</span>
						</Link>
						<Link href={'/compare'} className={'nav-link'}>
							<SyncAltRoundedIcon />
							<span>{t('Compare')}</span>
							{compareList.length > 0 && <span className={'nav-count'}>{compareList.length}</span>}
						</Link>
						<Link href={'/cs'} className={'nav-link'}>
							<HeadsetMicOutlinedIcon />
							<span>{t('Customer Support')}</span>
						</Link>
						<Link href={'/cs/faq'} className={'nav-link'}>
							<InfoOutlinedIcon />
							<span>{t('Need Help')}</span>
						</Link>
					</Box>
					<Box className={'phone'}>
						<PhoneInTalkOutlinedIcon />
						<span>{supportPhone}</span>
					</Box>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default Top;
