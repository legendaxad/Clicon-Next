import React from 'react';
import moment from 'moment';
import {
	Box,
	Chip,
	IconButton,
	LinearProgress,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Tooltip,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PauseCircleOutlineRoundedIcon from '@mui/icons-material/PauseCircleOutlineRounded';
import PlayCircleOutlineRoundedIcon from '@mui/icons-material/PlayCircleOutlineRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import { Coupon } from '../../../types/coupon/coupon';
import { CouponStatus, CouponType } from '../../../enums/coupon.enum';
import { formatMoney } from '../../panel/charts/chartUtils';
import { useTranslation } from 'next-i18next/pages';

interface CouponListProps {
	coupons: Coupon[];
	editCouponHandler: (coupon: Coupon) => void;
	updateStatusHandler: (coupon: Coupon, couponStatus: CouponStatus) => void;
	copyCodeHandler: (code: string) => void;
}

export const couponValueLabel = (coupon: Coupon, t: (key: string) => string = (key) => key) =>
	coupon.couponType === CouponType.PERCENT
		? `${coupon.couponValue}% ${t('off')}`
		: `${formatMoney(coupon.couponValue)} ${t('off')}`;

export const CouponList = ({ coupons, editCouponHandler, updateStatusHandler, copyCodeHandler }: CouponListProps) => {
	const { t } = useTranslation('common');
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Code')}</TableCell>
						<TableCell>{t('Discount')}</TableCell>
						<TableCell>{t('Minimum order')}</TableCell>
						<TableCell>{t('Used')}</TableCell>
						<TableCell>{t('Expires')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
						<TableCell align="right">{t('Actions')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{coupons.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} className={'empty'}>
								{t('No coupons here.')}
							</TableCell>
						</TableRow>
					)}
					{coupons.map((coupon) => {
						const expired = !!coupon.couponExpiresAt && moment(coupon.couponExpiresAt).isBefore(moment());
						const usedUp = !!coupon.couponMaxUses && coupon.couponUsed >= coupon.couponMaxUses;
						return (
							<TableRow key={coupon._id} hover>
								<TableCell>
									<Box className={'coupon-cell'}>
										<strong>{coupon.couponCode}</strong>
										<span>{coupon.couponDesc ?? (coupon.memberId ? t('Newsletter gift') : '')}</span>
									</Box>
								</TableCell>
								<TableCell>
									<strong>{couponValueLabel(coupon, t)}</strong>
								</TableCell>
								<TableCell>{coupon.couponMinAmount ? formatMoney(coupon.couponMinAmount) : t('None')}</TableCell>
								<TableCell>
									<Box className={'usage-cell'}>
										<span>
											{coupon.couponUsed}
											{coupon.couponMaxUses ? ` ${t('of')} ${coupon.couponMaxUses}` : t(' times')}
										</span>
										{!!coupon.couponMaxUses && (
											<LinearProgress
												variant="determinate"
												value={Math.min(100, (coupon.couponUsed / coupon.couponMaxUses) * 100)}
											/>
										)}
									</Box>
								</TableCell>
								<TableCell>
									{coupon.couponExpiresAt ? (
										<span className={expired ? 'danger-text' : ''}>
											{moment(coupon.couponExpiresAt).format('MMM D, YYYY')}
										</span>
									) : (
										<span className={'muted'}>{t('Never')}</span>
									)}
								</TableCell>
								<TableCell>
									{expired || usedUp ? (
										<Chip size="small" variant="outlined" label={expired ? t('EXPIRED') : t('USED UP')} />
									) : (
										<Chip
											size="small"
											variant="outlined"
											label={t(coupon.couponStatus)}
											color={coupon.couponStatus === CouponStatus.ACTIVE ? 'success' : 'warning'}
										/>
									)}
								</TableCell>
								<TableCell align="right">
									<Box className={'row-actions'}>
										<Tooltip title={t('Copy code')}>
											<IconButton onClick={() => copyCodeHandler(coupon.couponCode)}>
												<ContentCopyRoundedIcon />
											</IconButton>
										</Tooltip>
										<Tooltip title={t('Edit')}>
											<IconButton onClick={() => editCouponHandler(coupon)}>
												<EditOutlinedIcon />
											</IconButton>
										</Tooltip>
										{coupon.couponStatus === CouponStatus.ACTIVE ? (
											<Tooltip title={t('Pause')}>
												<IconButton onClick={() => updateStatusHandler(coupon, CouponStatus.PAUSE)}>
													<PauseCircleOutlineRoundedIcon />
												</IconButton>
											</Tooltip>
										) : (
											<Tooltip title={t('Turn back on')}>
												<IconButton onClick={() => updateStatusHandler(coupon, CouponStatus.ACTIVE)}>
													<PlayCircleOutlineRoundedIcon />
												</IconButton>
											</Tooltip>
										)}
									</Box>
								</TableCell>
							</TableRow>
						);
					})}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
