import React from 'react';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import { PanelMenuItem } from '../panel/PanelMenuList';

export const adminMenu: PanelMenuItem[] = [
	{ label: 'Dashboard', href: '/_admin', icon: <DashboardOutlinedIcon />, ready: true },
	{ label: 'Sellers', href: '/_admin/sellers', icon: <StorefrontOutlinedIcon />, ready: true },
	{ label: 'Members', href: '/_admin/members', icon: <PeopleAltOutlinedIcon />, ready: true },
	{ label: 'Products', href: '/_admin/products', icon: <Inventory2OutlinedIcon />, ready: true },
	{ label: 'Orders', href: '/_admin/orders', icon: <ReceiptLongOutlinedIcon />, ready: true },
	{ label: 'Categories', href: '/_admin/categories', icon: <CategoryOutlinedIcon />, ready: true },
	{ label: 'Brands', href: '/_admin/brands', icon: <SellOutlinedIcon />, ready: true },
	{ label: 'Coupons', href: '/_admin/coupons', icon: <LocalOfferOutlinedIcon />, ready: true },
	{ label: 'Reviews', href: '/_admin/reviews', icon: <StarOutlineRoundedIcon />, ready: true },
	{ label: 'Blog', href: '/_admin/blog', icon: <ArticleOutlinedIcon />, ready: true },
	{ label: 'Support inbox', href: '/_admin/cs', icon: <HelpOutlineRoundedIcon />, ready: true },
	{ label: 'Newsletter', href: '/_admin/newsletter', icon: <MailOutlineRoundedIcon />, ready: true },
];
