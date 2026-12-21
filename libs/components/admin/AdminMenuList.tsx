import React from 'react';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { PanelMenuItem } from '../panel/PanelMenuList';

export const adminMenu: PanelMenuItem[] = [
	{ label: 'Dashboard', href: '/_admin', icon: <DashboardOutlinedIcon />, ready: true },
	{ label: 'Sellers', href: '/_admin/sellers', icon: <StorefrontOutlinedIcon />, ready: true },
	{ label: 'Members', href: '/_admin/members', icon: <PeopleAltOutlinedIcon />, ready: true },
	{ label: 'Products', href: '/_admin/products', icon: <Inventory2OutlinedIcon />, ready: false },
	{ label: 'Orders', href: '/_admin/orders', icon: <ReceiptLongOutlinedIcon />, ready: false },
	{ label: 'Categories', href: '/_admin/categories', icon: <CategoryOutlinedIcon />, ready: false },
	{ label: 'Coupons', href: '/_admin/coupons', icon: <LocalOfferOutlinedIcon />, ready: false },
	{ label: 'Reviews', href: '/_admin/reviews', icon: <StarOutlineRoundedIcon />, ready: false },
	{ label: 'Blog', href: '/_admin/blog', icon: <ArticleOutlinedIcon />, ready: false },
	{ label: 'FAQ & Inquiries', href: '/_admin/cs', icon: <HelpOutlineRoundedIcon />, ready: false },
	{ label: 'Newsletter', href: '/_admin/newsletter', icon: <MailOutlineRoundedIcon />, ready: false },
	{ label: 'Settings', href: '/_admin/settings', icon: <SettingsOutlinedIcon />, ready: false },
];
