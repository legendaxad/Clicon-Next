import React, { useState } from 'react';
import type { NextPage } from 'next';
import moment from 'moment';
import { useMutation, useQuery } from '@apollo/client';
import { Avatar, Box, Button, Chip, Stack, Tab, Tabs, TablePagination, Typography } from '@mui/material';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { GET_ALL_INQUIRIES_BY_ADMIN } from '../../../apollo/admin/query';
import { UPDATE_INQUIRY_BY_ADMIN } from '../../../apollo/admin/mutation';
import { Inquiry } from '../../../libs/types/inquiry/inquiry';
import { InquiryStatus } from '../../../libs/enums/inquiry.enum';
import { T } from '../../../libs/types/common';
import { sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = ['ALL', InquiryStatus.NEW, InquiryStatus.ANSWERED, InquiryStatus.CLOSED];
const statusColor: Record<string, 'warning' | 'success' | 'default'> = {
	NEW: 'warning',
	ANSWERED: 'success',
	CLOSED: 'default',
};

const AdminSupport: NextPage = ({ initialInquiry, ...props }: any) => {
	const { t } = useTranslation('common');
	const [inquiriesInquiry, setInquiriesInquiry] = useState<T>(initialInquiry);
	const [inquiries, setInquiries] = useState<Inquiry[]>([]);
	const [inquiriesTotal, setInquiriesTotal] = useState<number>(0);
	const [statusTab, setStatusTab] = useState<string>(InquiryStatus.NEW);
	const [selected, setSelected] = useState<Inquiry | null>(null);

	/** APOLLO REQUESTS **/
	const [updateInquiryByAdmin] = useMutation(UPDATE_INQUIRY_BY_ADMIN);

	const { loading, refetch: getAllInquiriesRefetch } = useQuery(GET_ALL_INQUIRIES_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: inquiriesInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			const list: Inquiry[] = data?.getAllInquiriesByAdmin?.list ?? [];
			setInquiries(list);
			setInquiriesTotal(data?.getAllInquiriesByAdmin?.metaCounter[0]?.total ?? 0);
			setSelected((prev) => list.find((ele) => ele._id === prev?._id) ?? list[0] ?? null);
		},
	});

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: string) => {
		setStatusTab(value);
		const search: T = {};
		if (value !== 'ALL') search.inquiryStatus = value;
		setInquiriesInquiry({ ...inquiriesInquiry, page: 1, search });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setInquiriesInquiry({ ...inquiriesInquiry, page: newPage + 1 });
	};

	const updateInquiryHandler = async (inquiry: Inquiry, inquiryStatus: InquiryStatus) => {
		try {
			await updateInquiryByAdmin({ variables: { input: { _id: inquiry._id, inquiryStatus } } });
			await getAllInquiriesRefetch({ input: inquiriesInquiry });
			await sweetTopSmallSuccessAlert(inquiryStatus === InquiryStatus.ANSWERED ? 'Marked as answered' : 'Closed');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	const replyLink = (inquiry: Inquiry) => {
		const subject = encodeURIComponent(`Re: ${inquiry.inquirySubject}`);
		const body = encodeURIComponent(
			`Hi ${inquiry.inquiryName},\n\n\n\n---\nOn ${moment(inquiry.createdAt).format('MMM D, YYYY')} you wrote:\n> ${inquiry.inquiryMessage}`,
		);
		return `mailto:${inquiry.inquiryEmail}?subject=${subject}&body=${body}`;
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Support inbox')}</Typography>
					<span>
						{t(
							'Messages sent from the help center. Reply by email, then mark the message answered. The FAQ text lives in the store code (libs/content.ts).',
						)}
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
				</Box>

				<Box className={`inbox ${loading ? 'loading' : ''}`}>
					<Box className={'inbox-list'}>
						{inquiries.length === 0 && (
							<Box className={'inbox-empty'}>
								<InboxOutlinedIcon />
								<span>{t('Nothing here. Nice work.')}</span>
							</Box>
						)}
						{inquiries.map((inquiry) => (
							<Box
								key={inquiry._id}
								className={`inbox-row ${selected?._id === inquiry._id ? 'active' : ''} ${inquiry.inquiryStatus === InquiryStatus.NEW ? 'unread' : ''}`}
								onClick={() => setSelected(inquiry)}
							>
								<Avatar>{inquiry.inquiryName.charAt(0).toUpperCase()}</Avatar>
								<div className={'row-text'}>
									<Box className={'row-top'}>
										<strong>{inquiry.inquiryName}</strong>
										<span>{moment(inquiry.createdAt).fromNow()}</span>
									</Box>
									<p className={'subject'}>{inquiry.inquirySubject}</p>
									<p className={'preview'}>{inquiry.inquiryMessage}</p>
								</div>
							</Box>
						))}
					</Box>

					<Box className={'inbox-detail'}>
						{selected ? (
							<>
								<Box className={'detail-head'}>
									<div>
										<Typography variant="h6">{selected.inquirySubject}</Typography>
										<span>
											{selected.inquiryName} · {selected.inquiryEmail} · {selected.memberId ? t('Member') : t('Guest')}{' '}
											· {moment(selected.createdAt).format('MMM D, YYYY, h:mm A')}
										</span>
									</div>
									<Chip size="small" label={t(selected.inquiryStatus)} color={statusColor[selected.inquiryStatus]} />
								</Box>
								<p className={'detail-message'}>{selected.inquiryMessage}</p>
								<Box className={'detail-actions'}>
									<Button
										variant="contained"
										startIcon={<MailOutlineRoundedIcon />}
										href={replyLink(selected)}
										onClick={() =>
											selected.inquiryStatus === InquiryStatus.NEW &&
											updateInquiryHandler(selected, InquiryStatus.ANSWERED)
										}
									>
										{t('Reply by email')}
									</Button>
									{selected.inquiryStatus === InquiryStatus.NEW && (
										<Button variant="outlined" onClick={() => updateInquiryHandler(selected, InquiryStatus.ANSWERED)}>
											{t('Mark answered')}
										</Button>
									)}
									{selected.inquiryStatus !== InquiryStatus.CLOSED && (
										<Button color="inherit" onClick={() => updateInquiryHandler(selected, InquiryStatus.CLOSED)}>
											{t('Close')}
										</Button>
									)}
								</Box>
							</>
						) : (
							<Box className={'inbox-empty'}>
								<span>{t('Pick a message to read it.')}</span>
							</Box>
						)}
					</Box>
				</Box>

				<TablePagination
					rowsPerPageOptions={[10]}
					component="div"
					count={inquiriesTotal}
					rowsPerPage={inquiriesInquiry.limit}
					page={inquiriesInquiry.page - 1}
					onPageChange={changePageHandler}
				/>
			</Stack>
		</Stack>
	);
};

AdminSupport.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
		search: { inquiryStatus: InquiryStatus.NEW },
	},
};

export default withAdminLayout(AdminSupport, 'Support inbox');
