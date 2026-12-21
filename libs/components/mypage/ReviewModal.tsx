import React, { useEffect, useState } from 'react';
import { Box, Button, Dialog, IconButton, Rating } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useMutation } from '@apollo/client';
import { CREATE_REVIEW, UPDATE_REVIEW } from '../../../apollo/user/mutation';
import { OrderItem } from '../../types/order/order';
import { Review } from '../../types/review/review';
import { getImageUrl } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { getErrorMessage } from '../../auth';

const ratingWords = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

interface ReviewModalProps {
	orderId: string;
	item: OrderItem | null;
	review?: Review;
	onClose: () => void;
	onSaved: () => void;
}

/** screen 30 "Leave a Rating" (also edits an earlier rating) **/
const ReviewModal = ({ orderId, item, review, onClose, onSaved }: ReviewModalProps) => {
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
				<h3>{review ? 'Edit Your Rating' : 'Leave a Rating'}</h3>
				<IconButton onClick={onClose} aria-label="Close">
					<CloseRoundedIcon />
				</IconButton>
			</Box>
			{item && (
				<Box className={'dialog-body'}>
					<Box className={'review-product'}>
						<img src={getImageUrl(item.itemImage)} alt={item.itemTitle} />
						<p>{item.itemTitle}</p>
					</Box>
					<Box className={'field'}>
						<label>Rating</label>
						<Box className={'rating-pick'}>
							<Rating value={rating} onChange={(_, value) => setRating(value ?? 1)} size="large" />
							<span>
								{rating} Star Rating · {ratingWords[rating]}
							</span>
						</Box>
					</Box>
					<Box className={'field'}>
						<label>Feedback</label>
						<textarea
							rows={5}
							placeholder="Write down your feedback about our product & services"
							value={content}
							maxLength={1000}
							onChange={(e) => setContent(e.target.value)}
						/>
						<span className={'counter'}>{content.length}/1000</span>
					</Box>
					<Button variant="contained" className={'submit'} disabled={saving} onClick={publishHandler}>
						{saving ? 'Publishing...' : review ? 'Update Review' : 'Publish Review'}
					</Button>
				</Box>
			)}
		</Dialog>
	);
};

export default ReviewModal;
