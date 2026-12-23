import React, { useState } from 'react';
import { Box, Button } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { useMutation, useReactiveVar } from '@apollo/client';
import { SUBSCRIBE_NEWSLETTER } from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import { getErrorMessage } from '../../auth';
import { saveCoupon } from '../../shop';
import { sweetMixinErrorAlert } from '../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';

export const NEWSLETTER_KEY = 'newsletterPopup';

interface NewsletterFormProps {
	className?: string;
	onSubscribed?: () => void;
}

/** email box + subscribe button, used by the home section (01) and the popup (05) **/
const NewsletterForm = (props: NewsletterFormProps) => {
	const { t } = useTranslation('common');
	const { className, onSubscribed } = props;
	const user = useReactiveVar(userVar);
	const [email, setEmail] = useState<string>(user?.memberEmail ?? '');
	const [coupon, setCoupon] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [subscribeNewsletter] = useMutation(SUBSCRIBE_NEWSLETTER);

	/** HANDLERS **/
	const subscribeHandler = async () => {
		if (!email.trim() || loading) return;
		try {
			setLoading(true);
			const result = await subscribeNewsletter({ variables: { input: { newsletterEmail: email.trim() } } });
			const couponCode = result.data?.subscribeNewsletter?.couponCode ?? '';
			// the welcome coupon goes straight onto the cart
			if (couponCode) saveCoupon(couponCode);
			setCoupon(couponCode || 'OK');
			localStorage.setItem(NEWSLETTER_KEY, 'hidden');
			onSubscribed?.();
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setLoading(false);
		}
	};

	if (coupon) {
		return (
			<Box className={`newsletter-form done ${className ?? ''}`}>
				<CheckCircleRoundedIcon />
				<span>
					{t('You are subscribed!')}
					{coupon !== 'OK' && (
						<>
							{' '}
							{t('Coupon')} <strong>{coupon}</strong> {t('was added to your cart.')}
						</>
					)}
				</span>
			</Box>
		);
	}

	return (
		<Box className={`newsletter-form ${className ?? ''}`}>
			<input
				type="email"
				placeholder={t('Email address')}
				value={email}
				onChange={(e) => setEmail(e.target.value)}
				onKeyDown={(e) => e.key === 'Enter' && subscribeHandler()}
			/>
			<Button
				variant="contained"
				disabled={!email.trim() || loading}
				endIcon={<ArrowForwardRoundedIcon />}
				onClick={subscribeHandler}
			>
				{loading ? t('Wait...') : t('Subscribe')}
			</Button>
		</Box>
	);
};

export default NewsletterForm;
