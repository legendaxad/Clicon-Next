import React from 'react';
import { useRouter } from 'next/router';
import { Chip, List, ListItemButton, ListItemIcon, ListItemText, Tooltip } from '@mui/material';

export interface PanelMenuItem {
	label: string;
	href: string;
	icon: React.ReactNode;
	ready: boolean;
}

const PanelMenuList = ({ items, collapsed }: { items: PanelMenuItem[]; collapsed: boolean }) => {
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
						{!collapsed && <ListItemText primary={item.label} />}
						{!collapsed && !item.ready && <Chip label="Soon" size="small" className={'soon'} />}
					</ListItemButton>
				);

				return collapsed ? (
					<Tooltip key={item.href} title={item.label} placement="right">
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
