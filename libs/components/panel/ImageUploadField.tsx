import React from 'react';
import { useMutation } from '@apollo/client';
import { Box, Button, CircularProgress } from '@mui/material';
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import { IMAGE_UPLOADER } from '../../../apollo/user/mutation';
import { getImageUrl } from '../../utils';
import { Messages } from '../../config';
import { sweetErrorHandlingForAdmin } from '../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';

interface ImageUploadFieldProps {
	value: string;
	target: 'category' | 'article' | 'brand';
	label: string;
	wide?: boolean;
	onChange: (path: string) => void;
}

/** one image picker for panel forms: uploads right away and hands back the saved path **/
const ImageUploadField = ({ value, target, label, wide, onChange }: ImageUploadFieldProps) => {
	const { t } = useTranslation('common');
	/** APOLLO REQUESTS **/
	const [imageUploader, { loading: uploading }] = useMutation(IMAGE_UPLOADER);

	/** HANDLERS **/
	const uploadHandler = async (event: React.ChangeEvent<HTMLInputElement>) => {
		try {
			const file = event.target.files?.[0];
			event.target.value = '';
			if (!file) return;
			if (!['image/png', 'image/jpg', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error(Messages.error5);

			const result = await imageUploader({ variables: { file, target } });
			onChange(result.data.imageUploader);
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	return (
		<Box className={`image-upload-field ${wide ? 'wide' : ''}`}>
			<Box className={'image-preview'}>
				{value ? <img src={getImageUrl(value)} alt={label} /> : <AddPhotoAlternateOutlinedIcon />}
				{uploading && (
					<Box className={'uploading'}>
						<CircularProgress size={24} />
					</Box>
				)}
			</Box>
			<div>
				<strong>{label}</strong>
				<span>{t('PNG, JPG or WEBP.')}</span>
				<Button component="label" variant="outlined" size="small" disabled={uploading}>
					{value ? t('Change image') : t('Upload image')}
					<input hidden type="file" accept="image/png, image/jpeg, image/webp" onChange={uploadHandler} />
				</Button>
			</div>
		</Box>
	);
};

export default ImageUploadField;
