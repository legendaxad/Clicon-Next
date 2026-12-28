import React, { useEffect, useState } from 'react';
import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControlLabel,
	Switch,
	TextField,
} from '@mui/material';
import ImageUploadField from '../../panel/ImageUploadField';
import { Brand } from '../../../types/brand/brand';
import { useTranslation } from 'next-i18next/pages';

export interface BrandForm {
	brandName: string;
	brandLogo: string;
	brandDesc: string;
	brandFeatured: boolean;
	brandOrder: number;
}

interface BrandDialogProps {
	open: boolean;
	brand: Brand | null;
	nextOrder: number;
	onClose: () => void;
	onSave: (form: BrandForm) => Promise<boolean>;
}

/** add a new brand, or edit one when `brand` is given **/
const BrandDialog = ({ open, brand, nextOrder, onClose, onSave }: BrandDialogProps) => {
	const { t } = useTranslation('common');
	const [form, setForm] = useState<BrandForm>({
		brandName: '',
		brandLogo: '',
		brandDesc: '',
		brandFeatured: false,
		brandOrder: 0,
	});
	const [saving, setSaving] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!open) return;
		setForm({
			brandName: brand?.brandName ?? '',
			brandLogo: brand?.brandLogo ?? '',
			brandDesc: brand?.brandDesc ?? '',
			brandFeatured: brand?.brandFeatured ?? false,
			brandOrder: brand?._id ? brand.brandOrder : nextOrder,
		});
	}, [open, brand, nextOrder]);

	/** HANDLERS **/
	const saveHandler = async () => {
		setSaving(true);
		const done = await onSave({ ...form, brandName: form.brandName.trim(), brandDesc: form.brandDesc.trim() });
		setSaving(false);
		if (done) onClose();
	};

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" disablePortal className={'panel-dialog'}>
			<DialogTitle>{brand ? t('Edit brand') : t('New brand')}</DialogTitle>
			<DialogContent>
				<Box className={'dialog-form'}>
					<ImageUploadField
						value={form.brandLogo}
						target={'brand'}
						label={t('Brand logo')}
						onChange={(path) => setForm({ ...form, brandLogo: path })}
					/>
					<TextField
						label={t('Name')}
						value={form.brandName}
						onChange={(e) => setForm({ ...form, brandName: e.target.value })}
						inputProps={{ maxLength: 40 }}
						disabled={!!brand && !brand._id}
						helperText={
							!brand
								? t('Write it exactly as sellers do on their products.')
								: brand._id
									? t('A new name is also written to its products.')
									: t('This name comes from the products.')
						}
						autoFocus={!brand}
					/>
					<TextField
						label={t('Short description')}
						value={form.brandDesc}
						onChange={(e) => setForm({ ...form, brandDesc: e.target.value })}
						inputProps={{ maxLength: 300 }}
						multiline
						minRows={2}
					/>
					<TextField
						label={t('Position in lists')}
						type="number"
						value={form.brandOrder}
						onChange={(e) => setForm({ ...form, brandOrder: Math.max(0, parseInt(e.target.value || '0', 10)) })}
						helperText={t('Lower numbers come first.')}
					/>
					<FormControlLabel
						control={
							<Switch
								checked={form.brandFeatured}
								onChange={(e) => setForm({ ...form, brandFeatured: e.target.checked })}
							/>
						}
						label={t('Show it before the other brands')}
					/>
				</Box>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose}>{t('Cancel')}</Button>
				<Button variant="contained" onClick={saveHandler} disabled={!form.brandName.trim() || saving}>
					{brand ? t('Save changes') : t('Add brand')}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default BrandDialog;
