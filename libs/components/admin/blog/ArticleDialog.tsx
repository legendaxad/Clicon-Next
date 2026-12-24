import React, { useEffect, useState } from 'react';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField } from '@mui/material';
import ImageUploadField from '../../panel/ImageUploadField';
import { BoardArticle } from '../../../types/board-article/board-article';
import { BoardArticleInput } from '../../../types/board-article/board-article.input';
import { BoardArticleCategory } from '../../../enums/board-article.enum';
import { articleCategoryLabels } from '../../../content';
import { useTranslation } from 'next-i18next/pages';

interface ArticleDialogProps {
	open: boolean;
	article: BoardArticle | null;
	onClose: () => void;
	onSave: (input: BoardArticleInput) => Promise<boolean>;
}

const emptyForm = {
	articleCategory: BoardArticleCategory.NEWS,
	articleTitle: '',
	articleSummary: '',
	articleContent: '',
	articleImage: '',
	articleTags: '',
};

/** write a new blog post, or edit one when `article` is given **/
const ArticleDialog = ({ open, article, onClose, onSave }: ArticleDialogProps) => {
	const { t } = useTranslation('common');
	const [form, setForm] = useState(emptyForm);
	const [saving, setSaving] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!open) return;
		if (!article) return setForm(emptyForm);
		setForm({
			articleCategory: article.articleCategory,
			articleTitle: article.articleTitle,
			articleSummary: article.articleSummary,
			articleContent: article.articleContent ?? '',
			articleImage: article.articleImage,
			articleTags: article.articleTags.join(', '),
		});
	}, [open, article]);

	/** HANDLERS **/
	const changeHandler = (key: keyof typeof emptyForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
		setForm({ ...form, [key]: event.target.value });
	};

	const saveHandler = async () => {
		setSaving(true);
		const tags = form.articleTags
			.split(',')
			.map((ele) => ele.trim().toLowerCase())
			.filter(Boolean);
		const done = await onSave({
			articleCategory: form.articleCategory,
			articleTitle: form.articleTitle.trim(),
			articleSummary: form.articleSummary.trim(),
			articleContent: form.articleContent.trim(),
			articleImage: form.articleImage,
			articleTags: Array.from(new Set(tags)).slice(0, 10),
		});
		setSaving(false);
		if (done) onClose();
	};

	const ready =
		form.articleTitle.trim().length >= 3 &&
		form.articleSummary.trim().length >= 10 &&
		form.articleContent.trim().length >= 20 &&
		!!form.articleImage;

	return (
		<Dialog open={open} onClose={onClose} fullWidth maxWidth="md" disablePortal className={'panel-dialog'}>
			<DialogTitle>{article ? t('Edit post') : t('New blog post')}</DialogTitle>
			<DialogContent>
				<Box className={'dialog-form two'}>
					<Box className={'full'}>
						<ImageUploadField
							value={form.articleImage}
							target={'article'}
							label={t('Cover image')}
							wide
							onChange={(path) => setForm({ ...form, articleImage: path })}
						/>
					</Box>
					<TextField
						label={t('Title')}
						value={form.articleTitle}
						onChange={changeHandler('articleTitle')}
						inputProps={{ maxLength: 120 }}
						autoFocus={!article}
					/>
					<TextField
						select
						label={t('Category')}
						value={form.articleCategory}
						onChange={changeHandler('articleCategory')}
					>
						{Object.values(BoardArticleCategory).map((category) => (
							<MenuItem key={category} value={category}>
								{t(articleCategoryLabels[category])}
							</MenuItem>
						))}
					</TextField>
					<TextField
						className={'full'}
						label={t('Summary')}
						value={form.articleSummary}
						onChange={changeHandler('articleSummary')}
						inputProps={{ maxLength: 300 }}
						helperText={`${t('Shown on the blog cards.')} ${form.articleSummary.length}/300`}
						multiline
						minRows={2}
					/>
					<TextField
						className={'full'}
						label={t('Article')}
						value={form.articleContent}
						onChange={changeHandler('articleContent')}
						inputProps={{ maxLength: 20000 }}
						helperText={t(
							'Leave an empty line between paragraphs. The summary shows as a quote after the second paragraph.',
						)}
						multiline
						minRows={10}
					/>
					<TextField
						className={'full'}
						label={t('Tags')}
						value={form.articleTags}
						onChange={changeHandler('articleTags')}
						placeholder={t('gaming, laptop, deals')}
						helperText={t('Separate tags with commas. Up to 10.')}
					/>
				</Box>
			</DialogContent>
			<DialogActions>
				<Button onClick={onClose}>{t('Cancel')}</Button>
				<Button variant="contained" onClick={saveHandler} disabled={!ready || saving}>
					{article ? t('Save changes') : t('Publish')}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

export default ArticleDialog;
