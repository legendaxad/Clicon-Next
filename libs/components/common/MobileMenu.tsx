import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Avatar, Box, Button, Chip, Collapse, Divider, Drawer, IconButton, List, ListItemButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { currencyVar, userVar } from '../../../apollo/store';
import { Category } from '../../types/category/category';
import { CurrencyRate } from '../../types/product/product';
import { MemberType } from '../../enums/member.enum';
import { saveCurrency } from '../../shop';
import { logOut } from '../../auth';
import { getImageUrl } from '../../utils';
import { supportPhone } from '../../config';

interface MobileMenuProps {
	open: boolean;
	categories: Category[];
	rates: CurrencyRate[];
	onClose: () => void;
}

const links = [
	{ label: 'Home', href: '/' },
	{ label: 'Shop', href: '/shop' },
	{ label: 'Track Order', href: '/track-order' },
	{ label: 'Compare', href: '/compare' },
	{ label: 'Wishlist', href: '/wishlist' },
	{ label: 'Blog', href: '/blog' },
	{ label: 'Customer Support', href: '/cs' },
	{ label: 'FAQs', href: '/cs/faq' },
	{ label: 'About Us', href: '/about' },
];

/** mobile side menu: account, every page, categories and the currency switch **/
const MobileMenu = ({ open, categories, rates, onClose }: MobileMenuProps) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const currency = useReactiveVar(currencyVar);
	const [categoriesOpen, setCategoriesOpen] = useState<boolean>(false);

	/** HANDLERS **/
	const goHandler = async (href: string) => {
		onClose();
		await router.push(href);
	};

	const logoutHandler = async () => {
		onClose();
		logOut();
		await router.push('/');
	};

	return (
		<Drawer anchor="left" open={open} onClose={onClose} PaperProps={{ className: 'mobile-menu' }}>
			<Box className={'menu-head'}>
				{user?._id ? (
					<Box className={'menu-user'} onClick={() => goHandler('/mypage')}>
						<Avatar src={getImageUrl(user.memberImage)} />
						<div>
							<strong>{user.memberFullName}</strong>
							<span>{user.memberEmail}</span>
						</div>
					</Box>
				) : (
					<Button variant="contained" onClick={() => goHandler('/account/join')}>
						Sign in or create account
					</Button>
				)}
				<IconButton onClick={onClose} aria-label="Close menu">
					<CloseRoundedIcon />
				</IconButton>
			</Box>

			<List className={'menu-list'}>
				<ListItemButton onClick={() => setCategoriesOpen(!categoriesOpen)}>
					<span>All Category</span>
					<ExpandMoreRoundedIcon className={categoriesOpen ? 'turned' : ''} />
				</ListItemButton>
				<Collapse in={categoriesOpen}>
					<List className={'sub-list'}>
						{categories.map((category) => (
							<ListItemButton key={category._id} onClick={() => goHandler(`/shop?category=${category._id}`)}>
								{category.categoryName}
							</ListItemButton>
						))}
					</List>
				</Collapse>
				{links.map((link) => (
					<ListItemButton key={link.href} selected={router.pathname === link.href} onClick={() => goHandler(link.href)}>
						{link.label}
					</ListItemButton>
				))}
			</List>

			<Divider />
			{user?._id && (
				<List className={'menu-list'}>
					<ListItemButton onClick={() => goHandler('/mypage')}>My Account</ListItemButton>
					<ListItemButton onClick={() => goHandler('/mypage?category=following')}>Following</ListItemButton>
					{user.memberType === MemberType.SELLER && (
						<ListItemButton onClick={() => goHandler('/_seller')}>Seller Panel</ListItemButton>
					)}
					{user.memberType === MemberType.ADMIN && (
						<ListItemButton onClick={() => goHandler('/_admin')}>Admin Panel</ListItemButton>
					)}
					<ListItemButton onClick={logoutHandler}>Log out</ListItemButton>
				</List>
			)}

			<Box className={'menu-foot'}>
				<span>Currency</span>
				<Box className={'chips'}>
					{rates.map((rate) => (
						<Chip
							key={rate.currencyCode}
							label={rate.currencyCode}
							color={rate.currencyCode === currency.currencyCode ? 'primary' : 'default'}
							onClick={() => saveCurrency(rate)}
						/>
					))}
				</Box>
				<a href={`tel:${supportPhone}`}>{supportPhone}</a>
			</Box>
		</Drawer>
	);
};

export default MobileMenu;
