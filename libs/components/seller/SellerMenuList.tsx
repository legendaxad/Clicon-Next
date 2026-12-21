import React from 'react';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import AddBoxOutlinedIcon from '@mui/icons-material/AddBoxOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import { PanelMenuItem } from '../panel/PanelMenuList';

export const sellerMenu: PanelMenuItem[] = [
	{ label: 'Dashboard', href: '/_seller', icon: <DashboardOutlinedIcon />, ready: true },
	{ label: 'My Products', href: '/_seller/products', icon: <Inventory2OutlinedIcon />, ready: true },
	{ label: 'Add Product', href: '/_seller/products/create', icon: <AddBoxOutlinedIcon />, ready: true },
	{ label: 'Orders', href: '/_seller/orders', icon: <ReceiptLongOutlinedIcon />, ready: false },
	{ label: 'Reviews', href: '/_seller/reviews', icon: <StarOutlineRoundedIcon />, ready: false },
	{ label: 'Customers', href: '/_seller/customers', icon: <PeopleAltOutlinedIcon />, ready: false },
	{ label: 'Store Settings', href: '/_seller/store', icon: <StorefrontOutlinedIcon />, ready: true },
];
