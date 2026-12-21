import React, { useEffect, useState } from 'react';
import moment from 'moment';
import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	InputAdornment,
	MenuItem,
	TextField,
} from '@mui/material';
import { Coupon } from '../../../types/coupon/coupon';
import { CouponType } from '../../../enums/coupon.enum';

export interface CouponForm {
	couponCode: string;
	couponType: CouponType;
	couponValue: string;
	couponMinAmount: string;
	couponMaxUses: string;
	couponDesc: string;
	couponExpiresAt: string;
}

interface CouponDialogProps {
	open: boolean;
	coupon: Coupon | null;
	onClose: () => void;
	onSave: (form: CouponForm) => Promise<boolean>;
}

const emptyForm: CouponForm = {
	couponCode: '',
	couponType: CouponType.PERCENT,
	couponValue: '',
	couponMinAmount: '',
	couponMaxUses: '',
	couponDesc: '',
	couponExpiresAt: '',
};

/** create a coupon, or edit the numbers of one (the code and the type stay fixed once buyers may have used it) **/
const CouponDialog = ({ open, coupon, onClose, onSave }: CouponDialogProps) => {
	const [form, setForm] = useState<CouponForm>(emptyForm);
	const [saving, setSaving] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!open) return;
		if (!coupon) return setForm(emptyForm);
		setForm({
			couponCode: coupon.couponCode,
			couponType: coupon.couponType,
			couponValue: String(coupon.couponValue),
			couponMinAmount: coupon.couponMinAmount ? String(coupon.couponMinAmount) : '',
			couponMaxUses: coupon.couponMaxUses ? String(coupon.couponMaxUses) : '',
			couponDesc: coupon.couponDesc ?? '',
			couponExpiresAt: coupon.couponExpiresAt ? moment(coupon.couponExpiresAt).format('YYYY-MM-DD') : '',
		});
	}, [open, coupon]);

	/** HANDLERS **/
	const changeHandler = (key: keyof CouponForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
		const value =
			key === 'couponCode' ? event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') : event.target.value;
		setForm({ ...form, [key]: value });
	};

	const saveHandler = async () => {
		setSaving(true);
		const done = await onSave(form);
		setSaving(false);
		if (done) onClose();
	};

	const value = Number(form.couponValue);
	const valueError = form.couponType === CouponType.PERCENT && value > 90;
	const ready = form.couponCode.length >= 3 && value >= 1 && !valueError;

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" disablePortal className={'panel-dialog'}>
			<DialogTitle>{coupon ? `Edit ${coupon.couponCode}` : 'New coupon'}</DialogTitle>
			<DialogContent>
				<Box className={'dialog-form two'}>
					<TextField
						label="Code"
						value={form.couponCode}
						onChange={changeHandler('couponCode')}
						disabled={!!coupon}
						inputProps={{ maxLength: 30 }}
						helperText="Letters, numbers, - and _"
						autoFocus={!coupon}
					/>
					<TextField
						select
						label="Discount type"
						value={form.couponType}
						onChange={changeHandler('couponType')}
						disabled={!!coupon}
					>
						<MenuItem value={CouponType.PERCENT}>Percent off</MenuItem>
						<MenuItem value={CouponType.FIXED}>Fixed amount off</MenuItem>
					</TextField>
					<TextField
						label="Discount"
						type="number"
						value={form.couponValue}
						onChange={changeHandler('couponValue')}
						error={valueError}
						helperText={valueError ? 'Keep percent coupons at 90% or less.' : ' '}
						InputProps={{
							[form.couponType === CouponType.PERCENT ? 'endAdornment' : 'startAdornment']: (
								<InputAdornment position={form.couponType === CouponType.PERCENT ? 'end' : 'start'}>
									{form.couponType === CouponType.PERCENT ? '%' : '$'}
								</InputAdornment>
							),
						}}
					/>
					<TextField
						label="Minimum order"
						type="number"
						value={form.couponMinAmount}
						onChange={changeHandler('couponMinAmount')}
						helperText="Leave empty for no minimum."
						InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
					/>
					<TextField
						label="Usage limit"
						type="number"
						value={form.couponMaxUses}
						onChange={changeHandler('couponMaxUses')}
						helperText="Leave empty for no limit."
					/>
					<TextField
						label="Expires on"
						type="date"
						value={form.couponExpiresAt}
						onChange={changeHandler('couponExpiresAt')}
						InputLabelProps={{ shrink: true }}
						inputProps={{ min: moment().format('YYYY-MM-DD') }}
						helperText="Leave empty to never expire."
					/>
					<TextField
						className={'full'}
						label="Note for buyers"
						value={form.couponDesc}
						onChange={changeHandler('couponDesc')}
						inputProps={{ maxLength: 200 }}
						placeholder="Shown under the coupon box at checkout"
					/>
				</Box>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose}>Cancel</Button>
				<Button variant="contained" onClick={saveHandler} disabled={!ready || saving}>
					{coupon ? 'Save changes' : 'Create coupon'}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default CouponDialog;
