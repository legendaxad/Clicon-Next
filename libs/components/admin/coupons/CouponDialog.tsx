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
import { useTranslation } from 'next-i18next/pages';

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
	const { t } = useTranslation('common');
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
			<DialogTitle>{coupon ? t('Edit {{code}}', { code: coupon.couponCode }) : t('New coupon')}</DialogTitle>
			<DialogContent>
				<Box className={'dialog-form two'}>
					<TextField
						label={t('Code')}
						value={form.couponCode}
						onChange={changeHandler('couponCode')}
						disabled={!!coupon}
						inputProps={{ maxLength: 30 }}
						helperText={t('Letters, numbers, - and _')}
						autoFocus={!coupon}
					/>
					<TextField
						select
						label={t('Discount type')}
						value={form.couponType}
						onChange={changeHandler('couponType')}
						disabled={!!coupon}
					>
						<MenuItem value={CouponType.PERCENT}>{t('Percent off')}</MenuItem>
						<MenuItem value={CouponType.FIXED}>{t('Fixed amount off')}</MenuItem>
					</TextField>
					<TextField
						label={t('Discount')}
						type="number"
						value={form.couponValue}
						onChange={changeHandler('couponValue')}
						error={valueError}
						helperText={valueError ? t('Keep percent coupons at 90% or less.') : ' '}
						InputProps={{
							[form.couponType === CouponType.PERCENT ? 'endAdornment' : 'startAdornment']: (
								<InputAdornment position={form.couponType === CouponType.PERCENT ? 'end' : 'start'}>
									{form.couponType === CouponType.PERCENT ? '%' : '$'}
								</InputAdornment>
							),
						}}
					/>
					<TextField
						label={t('Minimum order')}
						type="number"
						value={form.couponMinAmount}
						onChange={changeHandler('couponMinAmount')}
						helperText={t('Leave empty for no minimum.')}
						InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
					/>
					<TextField
						label={t('Usage limit')}
						type="number"
						value={form.couponMaxUses}
						onChange={changeHandler('couponMaxUses')}
						helperText={t('Leave empty for no limit.')}
					/>
					<TextField
						label={t('Expires on')}
						type="date"
						value={form.couponExpiresAt}
						onChange={changeHandler('couponExpiresAt')}
						InputLabelProps={{ shrink: true }}
						inputProps={{ min: moment().format('YYYY-MM-DD') }}
						helperText={t('Leave empty to never expire.')}
					/>
					<TextField
						className={'full'}
						label={t('Note for buyers')}
						value={form.couponDesc}
						onChange={changeHandler('couponDesc')}
						inputProps={{ maxLength: 200 }}
						placeholder={t('Shown under the coupon box at checkout')}
					/>
				</Box>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose}>{t('Cancel')}</Button>
				<Button variant="contained" onClick={saveHandler} disabled={!ready || saving}>
					{coupon ? t('Save changes') : t('Create coupon')}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default CouponDialog;
