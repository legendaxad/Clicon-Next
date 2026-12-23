import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useReactiveVar } from '@apollo/client';
import {
	AppBar,
	Avatar,
	Box,
	Divider,
	Drawer,
	IconButton,
	Menu,
	MenuItem,
	Stack,
	Toolbar,
	Tooltip,
} from '@mui/material';
import MenuOpenRoundedIcon from '@mui/icons-material/MenuOpenRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import PanelMenuList, { PanelMenuItem } from './PanelMenuList';
import { themeVar, userVar } from '../../../apollo/store';
import { logOut } from '../../auth';
import { getImageUrl } from '../../utils';
import { useTranslation } from 'next-i18next/pages';
import { MOBILE_MAX_WIDTH } from '../../config';

const drawerWidth = 272;
const collapsedWidth = 80;

interface PanelFrameProps {
	title: string;
	roleLabel: string;
	menu: PanelMenuItem[];
	children: React.ReactNode;
}

/** shared frame of the super admin (/_admin) and seller (/_seller) panels **/
const PanelFrame = ({ title, roleLabel, menu, children }: PanelFrameProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const theme = useReactiveVar(themeVar);
	const [collapsed, setCollapsed] = useState<boolean>(false);
	const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
	const width = collapsed ? collapsedWidth : drawerWidth;

	/** LIFECYCLES **/
	useEffect(() => {
		// on tablets and small windows the menu shows icons only, so the tables keep their room
		const query = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
		const changeHandler = () => setCollapsed(query.matches || localStorage.getItem('panelCollapsed') === 'true');
		changeHandler();
		query.addEventListener('change', changeHandler);
		return () => query.removeEventListener('change', changeHandler);
	}, []);

	/** HANDLERS **/
	const toggleCollapseHandler = () => {
		localStorage.setItem('panelCollapsed', String(!collapsed));
		setCollapsed(!collapsed);
	};

	const toggleThemeHandler = () => {
		const mode = theme.mode === 'dark' ? 'light' : 'dark';
		localStorage.setItem('panelTheme', mode);
		themeVar({ mode });
	};

	const logoutHandler = async () => {
		setAnchorElUser(null);
		logOut();
		await router.push('/');
	};

	return (
		<>
			<Head>
				<title>{`${t(title)} | Clicon ${t(roleLabel)}`}</title>
			</Head>
			<Box id={'pc-wrap'} className={`panel ${theme.mode}`} sx={{ display: 'flex' }}>
				<Drawer
					variant="permanent"
					className={'panel-drawer'}
					sx={{
						width: width,
						flexShrink: 0,
						'& .MuiDrawer-paper': { width: width, boxSizing: 'border-box', transition: 'width 0.2s ease' },
					}}
				>
					<Box className={`panel-logo ${collapsed ? 'collapsed' : ''}`} onClick={() => router.push('/')}>
						<img src="/img/logo/favicon.svg" alt="Clicon" />
						{!collapsed && (
							<div>
								<strong>{t('CLICON')}</strong>
								<span>{t(roleLabel)}</span>
							</div>
						)}
					</Box>
					<Divider />
					<PanelMenuList items={menu} collapsed={collapsed} />
				</Drawer>

				<Box component={'main'} className={'panel-main'} sx={{ flexGrow: 1, minWidth: 0 }}>
					<AppBar position="sticky" elevation={0} className={'panel-appbar'} color="inherit">
						<Toolbar className={'panel-toolbar'}>
							<IconButton onClick={toggleCollapseHandler}>
								{collapsed ? <MenuRoundedIcon /> : <MenuOpenRoundedIcon />}
							</IconButton>
							<Box className={'panel-search'}>
								<SearchRoundedIcon />
								<input type="text" placeholder={t('Search...')} />
							</Box>
							<Stack direction="row" alignItems="center" gap={1} sx={{ marginLeft: 'auto' }}>
								<Tooltip title={t('Go to store')}>
									<IconButton onClick={() => router.push('/')}>
										<StorefrontOutlinedIcon />
									</IconButton>
								</Tooltip>
								<Tooltip title={theme.mode === 'dark' ? t('Light mode') : t('Dark mode')}>
									<IconButton onClick={toggleThemeHandler}>
										{theme.mode === 'dark' ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
									</IconButton>
								</Tooltip>
								<IconButton>
									<NotificationsNoneRoundedIcon />
								</IconButton>
								<IconButton onClick={(e) => setAnchorElUser(e.currentTarget)} sx={{ p: 0.5 }}>
									<Avatar src={getImageUrl(user?.memberImage)} sx={{ width: 36, height: 36 }} />
								</IconButton>
								<Menu
									anchorEl={anchorElUser}
									open={Boolean(anchorElUser)}
									onClose={() => setAnchorElUser(null)}
									anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
									transformOrigin={{ vertical: 'top', horizontal: 'right' }}
								>
									<Box className={'user-menu-head'}>
										<strong>{user?.memberFullName}</strong>
										<span>{user?.memberEmail}</span>
									</Box>
									<Divider />
									<MenuItem onClick={logoutHandler}>{t('Log out')}</MenuItem>
								</Menu>
							</Stack>
						</Toolbar>
					</AppBar>
					<Box className={'panel-content'}>{children}</Box>
				</Box>
			</Box>
		</>
	);
};

export default PanelFrame;
