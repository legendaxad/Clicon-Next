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
						<TableCell>{sellerView ? 'Seller' : 'Member'}</TableCell>
						{sellerView && <TableCell>Store</TableCell>}
						<TableCell>Role</TableCell>
						<TableCell>Status</TableCell>
						<TableCell>{sellerView ? 'Products' : 'Orders'}</TableCell>
						<TableCell>Joined</TableCell>
						<TableCell align="right">Action</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{members.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} align="center" className={'empty'}>
								No data found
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
							<TableCell>{member.memberType}</TableCell>
							<TableCell>
								<Chip
									size="small"
									label={member.memberStatus}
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
					<MenuItem onClick={() => actionHandler(MemberStatus.ACTIVE)}>Approve seller</MenuItem>
				)}
				{target?.memberStatus === MemberStatus.BLOCK && (
					<MenuItem onClick={() => actionHandler(MemberStatus.ACTIVE)}>Unblock</MenuItem>
				)}
				{target?.memberStatus !== MemberStatus.BLOCK && target?.memberType !== MemberType.ADMIN && (
					<MenuItem onClick={() => actionHandler(MemberStatus.BLOCK)}>Block</MenuItem>
				)}
				{target?.memberType === MemberType.USER && (
					<MenuItem onClick={() => actionHandler(undefined, MemberType.ADMIN)}>Make admin</MenuItem>
				)}
			</Menu>
		</TableContainer>
	);
};
