import React, { useState } from 'react';
import type { NextPage } from 'next';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import {
	Box,
	Button,
	Chip,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TablePagination,
	TableRow,
	Typography,
} from '@mui/material';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { GET_ALL_NEWSLETTERS_BY_ADMIN } from '../../../apollo/admin/query';
import { Newsletter } from '../../../libs/types/newsletter/newsletter';
import { OrdinaryInquiry } from '../../../libs/types/product/product.input';
import { T } from '../../../libs/types/common';
import { sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';

const AdminNewsletter: NextPage = ({ initialInquiry, ...props }: any) => {
	const [newslettersInquiry, setNewslettersInquiry] = useState<OrdinaryInquiry>(initialInquiry);
	const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
	const [newslettersTotal, setNewslettersTotal] = useState<number>(0);

	/** APOLLO REQUESTS **/
	const { loading } = useQuery(GET_ALL_NEWSLETTERS_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: newslettersInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setNewsletters(data?.getAllNewslettersByAdmin?.list ?? []);
			setNewslettersTotal(data?.getAllNewslettersByAdmin?.metaCounter[0]?.total ?? 0);
		},
	});

	/** HANDLERS **/
	const changePageHandler = (event: unknown, newPage: number) => {
		setNewslettersInquiry({ ...newslettersInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setNewslettersInquiry({ ...newslettersInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const copyEmailsHandler = async () => {
		await navigator.clipboard?.writeText(newsletters.map((ele) => ele.newsletterEmail).join(', '));
		await sweetTopSmallSuccessAlert(`${newsletters.length} emails copied`);
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">Newsletter</Typography>
					<span>
						{newslettersTotal} people get the Clicon newsletter. Each one got a one-time welcome coupon when they
						joined.
					</span>
				</div>
				<Box className={'head-actions'}>
					<Button
						variant="outlined"
						startIcon={<ContentCopyRoundedIcon />}
						onClick={copyEmailsHandler}
						disabled={!newsletters.length}
					>
						Copy emails on this page
					</Button>
				</Box>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={loading ? 'loading' : ''}>
					<TableContainer className={'panel-table'}>
						<Table>
							<TableHead>
								<TableRow>
									<TableCell>Email</TableCell>
									<TableCell>Account</TableCell>
									<TableCell>Welcome coupon</TableCell>
									<TableCell>Joined</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{newsletters.length === 0 && (
									<TableRow>
										<TableCell colSpan={4} className={'empty'}>
											No subscribers yet.
										</TableCell>
									</TableRow>
								)}
								{newsletters.map((newsletter) => (
									<TableRow key={newsletter._id} hover>
										<TableCell>
											<strong>{newsletter.newsletterEmail}</strong>
										</TableCell>
										<TableCell>
											<Chip
												size="small"
												variant="outlined"
												label={newsletter.memberId ? 'Member' : 'Guest'}
												color={newsletter.memberId ? 'primary' : 'default'}
											/>
										</TableCell>
										<TableCell>{newsletter.couponCode ?? <span className={'muted'}>-</span>}</TableCell>
										<TableCell>{moment(newsletter.createdAt).format('MMM D, YYYY')}</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</TableContainer>
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40]}
					component="div"
					count={newslettersTotal}
					rowsPerPage={newslettersInquiry.limit}
					page={newslettersInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>
		</Stack>
	);
};

AdminNewsletter.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
	},
};

export default withAdminLayout(AdminNewsletter, 'Newsletter');
