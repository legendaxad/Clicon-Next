import React from 'react';
import Link from 'next/link';
import { Box, Stack } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import AppleIcon from '@mui/icons-material/Apple';
import useDeviceDetect from '../hooks/useDeviceDetect';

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
	const device = useDeviceDetect();

	if (device === 'mobile') {
		return (
			<Stack className={'footer-container'}>
				<img src="/img/logo/logoFooter.svg" alt="Clicon" className={'logo'} />
				<p className={'phone'}>(629) 555-0129</p>
				<p className={'address'}>4517 Washington Ave. Manchester, Kentucky 39495</p>
				<Box className={'links'}>
					{quickLinks.map((link) => (
						<Link key={link.label} href={link.href}>
							{link.label}
						</Link>
					))}
				</Box>
				<Box className={'tags'}>
					{popularTags.slice(0, 8).map((tag) => (
						<Link key={tag} href={`/shop?text=${encodeURIComponent(tag)}`} className={'tag'}>
							{tag}
						</Link>
					))}
				</Box>
				<span className={'copyright'}>Clicon - eCommerce Template &copy; {new Date().getFullYear()}</span>
			</Stack>
		);
	}

	return (
		<Stack className={'footer-container'}>
			<Stack className={'container main'}>
				<Box className={'footer-box contact'}>
					<img src="/img/logo/logoFooter.svg" alt="Clicon" className={'logo'} />
					<span className={'label'}>Customer Supports:</span>
					<p className={'phone'}>(629) 555-0129</p>
					<p className={'address'}>
						4517 Washington Ave.
						<br />
						Manchester, Kentucky 39495
					</p>
					<p className={'email'}>info@clicon.com</p>
				</Box>

				<Box className={'footer-box'}>
					<strong>Top Category</strong>
					{topCategories.map((category) => (
						<Link key={category} href={'/shop'}>
							{category}
						</Link>
					))}
					<Link href={'/shop'} className={'browse'}>
						Browse All Product <ArrowForwardRoundedIcon />
					</Link>
				</Box>

				<Box className={'footer-box'}>
					<strong>Quick links</strong>
					{quickLinks.map((link) => (
						<Link key={link.label} href={link.href}>
							{link.label}
						</Link>
					))}
				</Box>

				<Box className={'footer-box'}>
					<strong>Download App</strong>
					<Box className={'app-badge'}>
						<PlayArrowRoundedIcon />
						<div>
							<span>Get it now</span>
							<p>Google Play</p>
						</div>
					</Box>
					<Box className={'app-badge'}>
						<AppleIcon />
						<div>
							<span>Get it now</span>
							<p>App Store</p>
						</div>
					</Box>
				</Box>

				<Box className={'footer-box tags'}>
					<strong>Popular Tag</strong>
					<Box className={'tag-list'}>
						{popularTags.map((tag) => (
							<Link key={tag} href={`/shop?text=${encodeURIComponent(tag)}`} className={'tag'}>
								{tag}
							</Link>
						))}
					</Box>
				</Box>
			</Stack>
			<Stack className={'second'}>
				<span>Clicon - eCommerce &copy; {new Date().getFullYear()}. Design by Templatecookie</span>
			</Stack>
		</Stack>
	);
};

export default Footer;
