import React from 'react';
import Link from 'next/link';
import { Box, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import AppleIcon from '@mui/icons-material/Apple';
import useDeviceDetect from '../hooks/useDeviceDetect';
import { useTranslation } from 'next-i18next';

const topCategories = ['Computer & Laptop', 'SmartPhone', 'Headphone', 'Accessories', 'Camera & Photo', 'TV & Homes'];
const quickLinks = [
	{ label: 'Shop Product', href: '/shop' },
	{ label: 'Shoping Cart', href: '/cart' },
	{ label: 'Wishlist', href: '/wishlist' },
	{ label: 'Compare', href: '/compare' },
	{ label: 'Track Order', href: '/track-order' },
	{ label: 'Customer Help', href: '/cs' },
	{ label: 'About Us', href: '/about' },
	{ label: 'Blog', href: '/blog' },
];
const popularTags = [
	'Game',
	'iPhone',
	'TV',
	'Asus Laptops',
	'Macbook',
	'SSD',
	'Graphics Card',
	'Power Bank',
	'Smart TV',
	'Speaker',
	'Tablet',
	'Microwave',
	'Samsung',
];

const Footer = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();

	if (device === 'mobile') {
		return (
			<Stack className={'footer-container'}>
				<img src="/img/logo/logoFooter.svg" alt="Clicon" className={'logo'} />
				<p className={'phone'}>(629) 555-0129</p>
				<p className={'address'}>{t('4517 Washington Ave. Manchester, Kentucky 39495')}</p>
				<Box className={'links'}>
					{quickLinks.map((link) => (
						<Link key={link.label} href={link.href}>
							{t(link.label)}
						</Link>
					))}
				</Box>
				<Box className={'tags'}>
					{popularTags.slice(0, 8).map((tag) => (
						<Link key={tag} href={`/shop?text=${encodeURIComponent(tag)}`} className={'tag'}>
							{t(tag)}
						</Link>
					))}
				</Box>
				<span className={'copyright'}>
					{t('Clicon - eCommerce Template ©')} {new Date().getFullYear()}
				</span>
			</Stack>
		);
	}

	return (
		<Stack className={'footer-container'}>
			<Stack className={'container main'}>
				<Box className={'footer-box contact'}>
					<img src="/img/logo/logoFooter.svg" alt="Clicon" className={'logo'} />
					<span className={'label'}>{t('Customer Supports:')}</span>
					<p className={'phone'}>(629) 555-0129</p>
					<p className={'address'}>
						{t('4517 Washington Ave.')}
						<br />
						{t('Manchester, Kentucky 39495')}
					</p>
					<p className={'email'}>{t('info@clicon.com')}</p>
				</Box>

				<Box className={'footer-box'}>
					<strong>{t('Top Category')}</strong>
					{topCategories.map((category) => (
						<Link key={category} href={'/shop'}>
							{t(category)}
						</Link>
					))}
					<Link href={'/shop'} className={'browse'}>
						{t('Browse All Product')} <ArrowForwardRoundedIcon />
					</Link>
				</Box>

				<Box className={'footer-box'}>
					<strong>{t('Quick links')}</strong>
					{quickLinks.map((link) => (
						<Link key={link.label} href={link.href}>
							{t(link.label)}
						</Link>
					))}
				</Box>

				<Box className={'footer-box'}>
					<strong>{t('Download App')}</strong>
					<Box className={'app-badge'}>
						<PlayArrowRoundedIcon />
						<div>
							<span>{t('Get it now')}</span>
							<p>{t('Google Play')}</p>
						</div>
					</Box>
					<Box className={'app-badge'}>
						<AppleIcon />
						<div>
							<span>{t('Get it now')}</span>
							<p>{t('App Store')}</p>
						</div>
					</Box>
				</Box>

				<Box className={'footer-box tags'}>
					<strong>{t('Popular Tag')}</strong>
					<Box className={'tag-list'}>
						{popularTags.map((tag) => (
							<Link key={tag} href={`/shop?text=${encodeURIComponent(tag)}`} className={'tag'}>
								{t(tag)}
							</Link>
						))}
					</Box>
				</Box>
			</Stack>
			<Stack className={'second'}>
				<span>
					{t('Clicon - eCommerce ©')} {new Date().getFullYear()}
					{t('. Design by Templatecookie')}
				</span>
			</Stack>
		</Stack>
	);
};

export default Footer;
