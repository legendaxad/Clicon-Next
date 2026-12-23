import React from 'react';
import { useRouter } from 'next/router';
import { Chip, List, ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';

export interface PanelMenuItem {
	label: string;
	href: string;
	icon: React.ReactNode;
	ready: boolean;
}

const PanelMenuList = ({ items, collapsed }: { items: PanelMenuItem[]; collapsed: boolean }) => {
	const { t } = useTranslation('common');
	const router = useRouter();

	return (
		<List className={'panel-menu'}>
			{items.map((item: PanelMenuItem) => {
				const active = router.pathname === item.href;
				const button = (
					<ListItemButton
						key={item.href}
						className={`panel-menu-item ${active ? 'active' : ''}`}
						disabled={!item.ready}
						onClick={() => router.push(item.href)}
					>
						<ListItemIcon className={'panel-menu-icon'}>{item.icon}</ListItemIcon>
						{!collapsed && <ListItemText primary={t(item.label)} />}
						{!collapsed && !item.ready && <Chip label={t('Soon')} size="small" className={'soon'} />}
					</ListItemButton>
				);

				return collapsed ? (
					<Tooltip key={item.href} title={t(item.label)} placement="right">
						<span>{button}</span>
					</Tooltip>
				) : (
					button
				);
			})}
		</List>
	);
};

export default PanelMenuList;
