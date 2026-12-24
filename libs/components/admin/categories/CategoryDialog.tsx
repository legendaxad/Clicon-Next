import React, { useEffect, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import ImageUploadField from '../../panel/ImageUploadField';
import { Category } from '../../../types/category/category';
import { useTranslation } from 'next-i18next/pages';

export interface CategoryForm {
	categoryName: string;
	categoryDesc: string;
	categoryImage: string;
	categoryOrder: number;
}

interface CategoryDialogProps {
	open: boolean;
	category: Category | null;
	nextOrder: number;
	onClose: () => void;
	onSave: (form: CategoryForm) => Promise<boolean>;
}

/** add a new category, or edit one when `category` is given **/
const CategoryDialog = ({ open, category, nextOrder, onClose, onSave }: CategoryDialogProps) => {
	const { t } = useTranslation('common');
	const [form, setForm] = useState<CategoryForm>({
		categoryName: '',
		categoryDesc: '',
		categoryImage: '',
		categoryOrder: 0,
	});
	const [saving, setSaving] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!open) return;
		setForm({
			categoryName: category?.categoryName ?? '',
			categoryDesc: category?.categoryDesc ?? '',
			categoryImage: category?.categoryImage ?? '',
			categoryOrder: category?.categoryOrder ?? nextOrder,
		});
	}, [open, category, nextOrder]);

	/** HANDLERS **/
	const saveHandler = async () => {
		setSaving(true);
		const done = await onSave({
			...form,
			categoryName: form.categoryName.trim(),
			categoryDesc: form.categoryDesc.trim(),
		});
		setSaving(false);
		if (done) onClose();
	};

	const ready = form.categoryName.trim().length >= 2 && !!form.categoryImage;

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" disablePortal className={'panel-dialog'}>
			<DialogTitle>{category ? t('Edit category') : t('New category')}</DialogTitle>
			<DialogContent>
				<Box className={'dialog-form'}>
					<ImageUploadField
						value={form.categoryImage}
						target={'category'}
						label={t('Category image')}
						onChange={(path) => setForm({ ...form, categoryImage: path })}
					/>
					<TextField
						label={t('Name')}
						value={form.categoryName}
						onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
						inputProps={{ maxLength: 40 }}
						helperText={category ? t('Changing the name also changes the link in the store.') : ' '}
						autoFocus
					/>
					<TextField
						label={t('Short description')}
						value={form.categoryDesc}
						onChange={(e) => setForm({ ...form, categoryDesc: e.target.value })}
						inputProps={{ maxLength: 200 }}
						multiline
						minRows={2}
					/>
					<TextField
						label={t('Position in menus')}
						type="number"
						value={form.categoryOrder}
						onChange={(e) => setForm({ ...form, categoryOrder: Math.max(0, parseInt(e.target.value || '0', 10)) })}
						helperText={t('Lower numbers come first.')}
					/>
				</Box>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose}>{t('Cancel')}</Button>
				<Button variant="contained" onClick={saveHandler} disabled={!ready || saving}>
					{category ? t('Save changes') : t('Add category')}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default CategoryDialog;
