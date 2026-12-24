import React, { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Box, InputAdornment, OutlinedInput, Stack, Tab, Tabs, TablePagination, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { MemberPanelList } from './MemberList';
import { GET_ALL_MEMBERS_BY_ADMIN } from '../../../../apollo/admin/query';
import { UPDATE_MEMBER_BY_ADMIN } from '../../../../apollo/admin/mutation';
import { MembersInquiry } from '../../../types/member/member.input';
import { Member } from '../../../types/member/member';
import { MemberStatus, MemberType } from '../../../enums/member.enum';
import { Direction } from '../../../enums/common.enum';
import { T } from '../../../types/common';
import { sweetConfirmAlert, sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';

const statusTabs = ['ALL', MemberStatus.PENDING, MemberStatus.ACTIVE, MemberStatus.BLOCK];

/** list page used by /_admin/sellers (sellerView) and /_admin/members **/
const MembersPanel = ({ sellerView }: { sellerView: boolean }) => {
	const { t } = useTranslation('common');
	const initialInquiry: MembersInquiry = {
		page: 1,
		limit: 10,
		sort: 'createdAt',
		direction: Direction.DESC,
		search: sellerView ? { memberType: MemberType.SELLER } : {},
	};
	const [membersInquiry, setMembersInquiry] = useState<MembersInquiry>(initialInquiry);
	const [members, setMembers] = useState<Member[]>([]);
	const [membersTotal, setMembersTotal] = useState<number>(0);
	const [statusTab, setStatusTab] = useState<string>('ALL');
	const [searchText, setSearchText] = useState<string>('');

	/** APOLLO REQUESTS **/
	const [updateMemberByAdmin] = useMutation(UPDATE_MEMBER_BY_ADMIN);

	const { loading, refetch: getAllMembersRefetch } = useQuery(GET_ALL_MEMBERS_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: membersInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setMembers(data?.getAllMembersByAdmin?.list ?? []);
			setMembersTotal(data?.getAllMembersByAdmin?.metaCounter[0]?.total ?? 0);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		const timer = setTimeout(() => {
			setMembersInquiry((prev) => {
				const search: T = { ...prev.search };
				if (searchText.trim()) search.text = searchText.trim();
				else delete search.text;
				return { ...prev, page: 1, search };
			});
		}, 400);
		return () => clearTimeout(timer);
	}, [searchText]);

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: string) => {
		setStatusTab(value);
		const search: T = { ...membersInquiry.search };
		if (value === 'ALL') delete search.memberStatus;
		else search.memberStatus = value;
		setMembersInquiry({ ...membersInquiry, page: 1, search });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setMembersInquiry({ ...membersInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setMembersInquiry({ ...membersInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const updateMemberHandler = async (memberId: string, memberStatus?: MemberStatus, memberType?: MemberType) => {
		try {
			if (memberType === MemberType.ADMIN) {
				const confirmed = await sweetConfirmAlert('Give this member full super admin access?');
				if (!confirmed) return;
			}
			const input: T = { _id: memberId };
			if (memberStatus) input.memberStatus = memberStatus;
			if (memberType) input.memberType = memberType;

			await updateMemberByAdmin({ variables: { input } });
			await getAllMembersRefetch({ input: membersInquiry });
			await sweetTopSmallSuccessAlert(memberStatus === MemberStatus.ACTIVE ? 'Seller approved' : 'Member updated');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{sellerView ? t('Sellers') : t('Members')}</Typography>
					<span>
						{sellerView
							? t('Approve new sellers before they can list products, and block stores that break the rules.')
							: t('Every buyer, seller and admin account on Clicon.')}
					</span>
				</div>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs value={statusTab} onChange={tabChangeHandler} textColor="primary" indicatorColor="primary">
						{statusTabs.map((tab) => (
							<Tab key={tab} value={tab} label={t(tab)} />
						))}
					</Tabs>
					<OutlinedInput
						size="small"
						value={searchText}
						placeholder={sellerView ? t('Search name, email or store') : t('Search name or email')}
						onChange={(e) => setSearchText(e.target.value)}
						startAdornment={
							<InputAdornment position="start">
								<SearchRoundedIcon />
							</InputAdornment>
						}
						className={'panel-search-input'}
					/>
				</Box>

				<Box className={loading ? 'loading' : ''}>
					<MemberPanelList members={members} sellerView={sellerView} updateMemberHandler={updateMemberHandler} />
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40, 60]}
					component="div"
					count={membersTotal}
					rowsPerPage={membersInquiry.limit}
					page={membersInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>
		</Stack>
	);
};

export default MembersPanel;
