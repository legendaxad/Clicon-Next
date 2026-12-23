import React, { useState } from 'react';
import moment from 'moment';
import {
	Avatar,
	Box,
	Chip,
	IconButton,
	Menu,
	MenuItem,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
} from '@mui/material';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import { Member } from '../../../types/member/member';
import { MemberStatus, MemberType } from '../../../enums/member.enum';
import { getImageUrl } from '../../../utils';
import { useTranslation } from 'next-i18next/pages';

interface MemberPanelListProps {
	members: Member[];
	sellerView?: boolean;
	updateMemberHandler: (memberId: string, memberStatus?: MemberStatus, memberType?: MemberType) => void;
}

const statusColor: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
	ACTIVE: 'success',
	PENDING: 'warning',
	BLOCK: 'error',
	DELETE: 'default',
};

export const MemberPanelList = ({ members, sellerView, updateMemberHandler }: MemberPanelListProps) => {
	const { t } = useTranslation('common');
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [target, setTarget] = useState<Member | null>(null);

	/** HANDLERS **/
	const openMenuHandler = (event: React.MouseEvent<HTMLElement>, member: Member) => {
		setAnchorEl(event.currentTarget);
		setTarget(member);
	};

	const closeMenuHandler = () => {
		setAnchorEl(null);
		setTarget(null);
	};

	const actionHandler = (memberStatus?: MemberStatus, memberType?: MemberType) => {
		if (target) updateMemberHandler(target._id, memberStatus, memberType);
		closeMenuHandler();
	};

	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{sellerView ? t('Seller') : t('Member')}</TableCell>
						{sellerView && <TableCell>{t('Store')}</TableCell>}
						<TableCell>{t('Role')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
						<TableCell>{sellerView ? t('Products') : t('Orders')}</TableCell>
						<TableCell>{t('Joined')}</TableCell>
						<TableCell align="right">{t('Action')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{members.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} align="center" className={'empty'}>
								{t('No data found')}
							</TableCell>
						</TableRow>
					)}
					{members.map((member: Member) => (
						<TableRow key={member._id} hover>
							<TableCell>
								<Box className={'member-cell'}>
									<Avatar src={getImageUrl(member.memberImage)} />
									<div>
										<strong>{member.memberFullName}</strong>
										<span>{member.memberEmail}</span>
									</div>
								</Box>
							</TableCell>
							{sellerView && <TableCell>{member.memberStoreName ?? '-'}</TableCell>}
							<TableCell>{t(member.memberType)}</TableCell>
							<TableCell>
								<Chip
									size="small"
									label={t(member.memberStatus)}
									color={statusColor[member.memberStatus]}
									variant="outlined"
								/>
							</TableCell>
							<TableCell>{sellerView ? member.memberProducts : member.memberOrders}</TableCell>
							<TableCell>{moment(member.createdAt).format('MMM D, YYYY')}</TableCell>
							<TableCell align="right">
								<IconButton onClick={(e) => openMenuHandler(e, member)}>
									<MoreVertRoundedIcon />
								</IconButton>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>

			<Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={closeMenuHandler}>
				{target?.memberStatus === MemberStatus.PENDING && (
					<MenuItem onClick={() => actionHandler(MemberStatus.ACTIVE)}>{t('Approve seller')}</MenuItem>
				)}
				{target?.memberStatus === MemberStatus.BLOCK && (
					<MenuItem onClick={() => actionHandler(MemberStatus.ACTIVE)}>{t('Unblock')}</MenuItem>
				)}
				{target?.memberStatus !== MemberStatus.BLOCK && target?.memberType !== MemberType.ADMIN && (
					<MenuItem onClick={() => actionHandler(MemberStatus.BLOCK)}>{t('Block')}</MenuItem>
				)}
				{target?.memberType === MemberType.USER && (
					<MenuItem onClick={() => actionHandler(undefined, MemberType.ADMIN)}>{t('Make admin')}</MenuItem>
				)}
			</Menu>
		</TableContainer>
	);
};
