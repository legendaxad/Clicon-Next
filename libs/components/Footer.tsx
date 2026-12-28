import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { Box, Stack } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_BRANDS } from '../../apollo/user/query';
import { assistantVar } from '../../apollo/store';
import { Brand } from '../types/brand/brand';
import { collections } from '../content';
import { supportEmail, supportPhone } from '../config';
import Logo from './common/Logo';

const columns: { title: string; links: { label: string; href: string }[] }[] = [
	{ title: 'Shop', links: [{ label: 'All products', href: '/shop' }, ...collections] },
	{
		title: 'Your orders',
		links: [
			{ label: 'Track Order', href: '/track-order' },
			{ label: 'Order History', href: '/mypage?category=orders' },
			{ label: 'Wishlist', href: '/wishlist' },
			{ label: 'Compare', href: '/compare' },
			{ label: 'Cart', href: '/cart' },
		],
	},
	{
		title: 'Help',
		links: [
			{ label: 'Support', href: '/cs' },
			{ label: 'FAQs', href: '/cs/faq' },
			{ label: 'Returns & Refunds', href: '/cs/faq?topic=returns' },
			{ label: 'Shipping', href: '/cs/faq?topic=shipping' },
			{ label: 'Payment', href: '/cs/faq?topic=payment' },
		],
	},
	{
		title: 'Clicon',
		links: [
			{ label: 'About Us', href: '/about' },
			{ label: 'Stories', href: '/blog' },
			{ label: 'Sell on Clicon', href: '/cs/faq?topic=seller' },
		],
	},
];

/** the same footer for every screen, the styles put its columns two by two on phones **/
const Footer = () => {
	const { t } = useTranslation('common');

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_BRANDS, { fetchPolicy: 'cache-first' });
	const brands: Brand[] = (data?.getBrands ?? []).slice(0, 12);

	return (
		<Stack className={'footer-container'}>
			<Box className={'container footer-lead'}>
				<h2>{t('Beyond shopping.')}</h2>
				<Box className={'contact'}>
					<p>{t('Questions about a product or an order?')}</p>
					<button type="button" onClick={() => assistantVar({ open: true })}>
						{t('Ask Clicon')}
					</button>
					<a href={`mailto:${supportEmail}`}>{supportEmail}</a>
					<a href={`tel:${supportPhone}`}>{supportPhone}</a>
				</Box>
			</Box>
			<Box className={'container footer-columns'}>
				{columns.map((column) => (
					<nav key={column.title} aria-label={t(column.title) as string}>
						<h3>{t(column.title)}</h3>
						{column.links.map((link) => (
							<Link key={link.href} href={link.href}>
								{t(link.label)}
							</Link>
						))}
					</nav>
				))}
				{brands.length > 0 && (
					<nav className={'brands'} aria-label={t('Popular brands') as string}>
						<h3>{t('Popular brands')}</h3>
						{brands.map((brand) => (
							<Link key={brand.brandName} href={`/shop?brand=${encodeURIComponent(brand.brandName)}`}>
								{brand.brandName}
							</Link>
						))}
					</nav>
				)}
			</Box>
			<Box className={'container footer-end'}>
				<Logo />
				<span>© {new Date().getFullYear()} Clicon</span>
			</Box>
		</Stack>
	);
};

export default Footer;
