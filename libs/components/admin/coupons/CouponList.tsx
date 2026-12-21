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

interface CouponListProps {
	coupons: Coupon[];
	editCouponHandler: (coupon: Coupon) => void;
	updateStatusHandler: (coupon: Coupon, couponStatus: CouponStatus) => void;
	copyCodeHandler: (code: string) => void;
}

export const couponValueLabel = (coupon: Coupon) =>
	coupon.couponType === CouponType.PERCENT ? `${coupon.couponValue}% off` : `${formatMoney(coupon.couponValue)} off`;

export const CouponList = ({ coupons, editCouponHandler, updateStatusHandler, copyCodeHandler }: CouponListProps) => {
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>Code</TableCell>
						<TableCell>Discount</TableCell>
						<TableCell>Minimum order</TableCell>
						<TableCell>Used</TableCell>
						<TableCell>Expires</TableCell>
						<TableCell>Status</TableCell>
						<TableCell align="right">Actions</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{coupons.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} className={'empty'}>
								No coupons here.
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
										<span>{coupon.couponDesc ?? (coupon.memberId ? 'Newsletter gift' : '')}</span>
									</Box>
								</TableCell>
								<TableCell>
									<strong>{couponValueLabel(coupon)}</strong>
								</TableCell>
								<TableCell>{coupon.couponMinAmount ? formatMoney(coupon.couponMinAmount) : 'None'}</TableCell>
								<TableCell>
									<Box className={'usage-cell'}>
										<span>
											{coupon.couponUsed}
											{coupon.couponMaxUses ? ` of ${coupon.couponMaxUses}` : ' times'}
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
										<span className={'muted'}>Never</span>
									)}
								</TableCell>
								<TableCell>
									{expired || usedUp ? (
										<Chip size="small" variant="outlined" label={expired ? 'EXPIRED' : 'USED UP'} />
									) : (
										<Chip
											size="small"
											variant="outlined"
											label={coupon.couponStatus}
											color={coupon.couponStatus === CouponStatus.ACTIVE ? 'success' : 'warning'}
										/>
									)}
								</TableCell>
								<TableCell align="right">
									<Box className={'row-actions'}>
										<Tooltip title="Copy code">
											<IconButton onClick={() => copyCodeHandler(coupon.couponCode)}>
												<ContentCopyRoundedIcon />
											</IconButton>
										</Tooltip>
										<Tooltip title="Edit">
											<IconButton onClick={() => editCouponHandler(coupon)}>
												<EditOutlinedIcon />
											</IconButton>
										</Tooltip>
										{coupon.couponStatus === CouponStatus.ACTIVE ? (
											<Tooltip title="Pause">
												<IconButton onClick={() => updateStatusHandler(coupon, CouponStatus.PAUSE)}>
													<PauseCircleOutlineRoundedIcon />
												</IconButton>
											</Tooltip>
										) : (
											<Tooltip title="Turn back on">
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
