import React, { useState } from 'react';
import type { NextPage } from 'next';
import moment from 'moment';
import { useMutation, useQuery } from '@apollo/client';
import { Box, Button, Stack, Tab, Tabs, TablePagination, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { CouponList } from '../../../libs/components/admin/coupons/CouponList';
import CouponDialog, { CouponForm } from '../../../libs/components/admin/coupons/CouponDialog';
import { GET_ALL_COUPONS_BY_ADMIN } from '../../../apollo/admin/query';
import { CREATE_COUPON_BY_ADMIN, UPDATE_COUPON_BY_ADMIN } from '../../../apollo/admin/mutation';
import { Coupon, CouponsInquiry } from '../../../libs/types/coupon/coupon';
import { CouponStatus } from '../../../libs/enums/coupon.enum';
import { T } from '../../../libs/types/common';
import { sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = ['ALL', CouponStatus.ACTIVE, CouponStatus.PAUSE];

const AdminCoupons: NextPage = ({ initialInquiry, ...props }: any) => {
	const { t } = useTranslation('common');
	const [couponsInquiry, setCouponsInquiry] = useState<CouponsInquiry>(initialInquiry);
	const [coupons, setCoupons] = useState<Coupon[]>([]);
	const [couponsTotal, setCouponsTotal] = useState<number>(0);
	const [statusTab, setStatusTab] = useState<string>('ALL');
	const [dialogOpen, setDialogOpen] = useState<boolean>(false);
	const [editing, setEditing] = useState<Coupon | null>(null);

	/** APOLLO REQUESTS **/
	const [createCouponByAdmin] = useMutation(CREATE_COUPON_BY_ADMIN);
	const [updateCouponByAdmin] = useMutation(UPDATE_COUPON_BY_ADMIN);

	const { loading, refetch: getAllCouponsRefetch } = useQuery(GET_ALL_COUPONS_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: couponsInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setCoupons(data?.getAllCouponsByAdmin?.list ?? []);
			setCouponsTotal(data?.getAllCouponsByAdmin?.metaCounter[0]?.total ?? 0);
		},
	});

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: string) => {
		setStatusTab(value);
		const search: T = {};
		if (value !== 'ALL') search.couponStatus = value;
		setCouponsInquiry({ ...couponsInquiry, page: 1, search });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setCouponsInquiry({ ...couponsInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setCouponsInquiry({ ...couponsInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const openDialogHandler = (coupon: Coupon | null) => {
		setEditing(coupon);
		setDialogOpen(true);
	};

	const saveCouponHandler = async (form: CouponForm): Promise<boolean> => {
		try {
			const data: T = { couponValue: Number(form.couponValue) };
			if (form.couponMinAmount) data.couponMinAmount = Number(form.couponMinAmount);
			if (form.couponMaxUses) data.couponMaxUses = parseInt(form.couponMaxUses, 10);
			if (form.couponDesc.trim()) data.couponDesc = form.couponDesc.trim();
			if (form.couponExpiresAt) data.couponExpiresAt = moment(form.couponExpiresAt).endOf('day').toISOString();

			if (editing) {
				await updateCouponByAdmin({ variables: { input: { _id: editing._id, ...data } } });
			} else {
				await createCouponByAdmin({
					variables: { input: { couponCode: form.couponCode, couponType: form.couponType, ...data } },
				});
			}
			await getAllCouponsRefetch({ input: couponsInquiry });
			await sweetTopSmallSuccessAlert(
				editing ? 'Coupon saved' : t('Coupon {{code}} is live', { code: form.couponCode }),
			);
			return true;
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
			return false;
		}
	};

	const updateStatusHandler = async (coupon: Coupon, couponStatus: CouponStatus) => {
		try {
			await updateCouponByAdmin({ variables: { input: { _id: coupon._id, couponStatus } } });
			await getAllCouponsRefetch({ input: couponsInquiry });
			await sweetTopSmallSuccessAlert(couponStatus === CouponStatus.PAUSE ? 'Coupon paused' : 'Coupon is on again');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	const copyCodeHandler = async (code: string) => {
		await navigator.clipboard?.writeText(code);
		await sweetTopSmallSuccessAlert(t('{{code}} copied', { code }));
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Coupons')}</Typography>
					<span>{t('Discount codes buyers type at checkout. A paused coupon stops working right away.')}</span>
				</div>
				<Box className={'head-actions'}>
					<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openDialogHandler(null)}>
						{t('New coupon')}
					</Button>
				</Box>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs value={statusTab} onChange={tabChangeHandler} textColor="primary" indicatorColor="primary">
						{statusTabs.map((tab) => (
							<Tab key={tab} value={tab} label={tab === CouponStatus.PAUSE ? t('PAUSED') : t(tab)} />
						))}
					</Tabs>
				</Box>

				<Box className={loading ? 'loading' : ''}>
					<CouponList
						coupons={coupons}
						editCouponHandler={openDialogHandler}
						updateStatusHandler={updateStatusHandler}
						copyCodeHandler={copyCodeHandler}
					/>
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40]}
					component="div"
					count={couponsTotal}
					rowsPerPage={couponsInquiry.limit}
					page={couponsInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>

			<CouponDialog
				open={dialogOpen}
				coupon={editing}
				onClose={() => setDialogOpen(false)}
				onSave={saveCouponHandler}
			/>
		</Stack>
	);
};

AdminCoupons.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
		search: {},
	},
};

export default withAdminLayout(AdminCoupons, 'Coupons');
