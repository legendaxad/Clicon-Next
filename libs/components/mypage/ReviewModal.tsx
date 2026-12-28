import React, { useEffect, useState } from 'react';
import { Box, Button, Dialog, IconButton, Rating } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useMutation } from '@apollo/client';
import { CREATE_REVIEW, UPDATE_REVIEW } from '../../../apollo/user/mutation';
import { OrderItem } from '../../types/order/order';
import { Review } from '../../types/review/review';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { getErrorMessage } from '../../auth';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';

const ratingWords = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

interface ReviewModalProps {
	orderId: string;
	item: OrderItem | null;
	review?: Review;
	onClose: () => void;
	onSaved: () => void;
}

/** stars and a few words for a delivered product, also edits an earlier rating **/
const ReviewModal = ({ orderId, item, review, onClose, onSaved }: ReviewModalProps) => {
	const { t } = useTranslation('common');
	const [rating, setRating] = useState<number>(5);
	const [content, setContent] = useState<string>('');
	const [saving, setSaving] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [createReview] = useMutation(CREATE_REVIEW);
	const [updateReview] = useMutation(UPDATE_REVIEW);

	/** LIFECYCLES **/
	useEffect(() => {
		setRating(review?.reviewRating ?? 5);
		setContent(review?.reviewContent ?? '');
	}, [item, review]);

	/** HANDLERS **/
	const publishHandler = async () => {
		if (!item || saving) return;
		try {
			if (content.trim().length < 5) throw new Error('Please write at least a few words (5+ characters).');
			setSaving(true);
			if (review) {
				await updateReview({
					variables: { input: { _id: review._id, reviewRating: rating, reviewContent: content.trim() } },
				});
			} else {
				await createReview({
					variables: {
						input: { orderId: orderId, productId: item.productId, reviewRating: rating, reviewContent: content.trim() },
					},
				});
			}
			await sweetTopSmallSuccessAlert(review ? 'Your review was updated' : 'Thank you for your review!', 1500);
			onSaved();
			onClose();
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog open={Boolean(item)} onClose={onClose} PaperProps={{ className: 'mypage-dialog review-dialog' }}>
			<Box className={'dialog-head'}>
				<h3>{review ? t('Edit Your Rating') : t('Leave a Rating')}</h3>
				<IconButton onClick={onClose} aria-label={t('Close')}>
					<CloseRoundedIcon />
				</IconButton>
			</Box>
			{item && (
				<Box className={'dialog-body'}>
					<Box className={'review-product'}>
						<AppImage src={item.itemImage} alt={item.itemTitle} sizes={'80px'} />
						<p>{item.itemTitle}</p>
					</Box>
					<Box className={'field'}>
						<label id={'rating-label'}>{t('Rating')}</label>
						<Box className={'rating-pick'}>
							<Rating
								name={'review-rating'}
								value={rating}
								onChange={(_, value) => setRating(value ?? 1)}
								size="large"
							/>
							<span>{t(ratingWords[rating])}</span>
						</Box>
					</Box>
					<Box className={'field'}>
						<label htmlFor={'review-content'}>{t('Your review')}</label>
						<textarea
							id={'review-content'}
							rows={5}
							placeholder={t('What do you like, what could be better?')}
							value={content}
							maxLength={1000}
							onChange={(e) => setContent(e.target.value)}
						/>
						<span className={'counter'}>{content.length}/1000</span>
					</Box>
					<Button variant="contained" className={'submit'} disabled={saving} onClick={publishHandler}>
						{saving ? t('Publishing...') : review ? t('Update Review') : t('Publish Review')}
					</Button>
				</Box>
			)}
		</Dialog>
	);
};

export default ReviewModal;
