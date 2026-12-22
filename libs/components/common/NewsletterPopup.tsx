import React, { useEffect, useState } from 'react';
import { Box, Checkbox, Dialog, FormControlLabel, IconButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useReactiveVar } from '@apollo/client';
import NewsletterForm, { NEWSLETTER_KEY } from './NewsletterForm';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { userVar } from '../../../apollo/store';
import { MemberType } from '../../enums/member.enum';
import { useTranslation } from 'next-i18next';

const SHOW_AFTER = 7000;
const HIDE_DAYS = 3;

/** screen 05: shows once on the home page, then waits a few days after "close" **/
const NewsletterPopup = () => {
	const { t } = useTranslation('common');
	const device = useDeviceDetect();
	const user = useReactiveVar(userVar);
	const [open, setOpen] = useState<boolean>(false);
	const [dontShow, setDontShow] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (device === 'mobile' || user?.memberType === MemberType.ADMIN || user?.memberType === MemberType.SELLER) return;
		const saved = localStorage.getItem(NEWSLETTER_KEY);
		if (saved === 'hidden' || (saved && Number(saved) > Date.now())) return;

		const timer = setTimeout(() => setOpen(true), SHOW_AFTER);
		return () => clearTimeout(timer);
	}, [device, user?.memberType]);

	/** HANDLERS **/
	const closeHandler = () => {
		setOpen(false);
		const saved = localStorage.getItem(NEWSLETTER_KEY);
		if (saved === 'hidden') return;
		if (dontShow) localStorage.setItem(NEWSLETTER_KEY, 'hidden');
		else localStorage.setItem(NEWSLETTER_KEY, String(Date.now() + HIDE_DAYS * 24 * 60 * 60 * 1000));
	};

	return (
		<Dialog open={open} onClose={closeHandler} maxWidth={false} PaperProps={{ className: 'newsletter-popup' }}>
			<IconButton className={'close'} onClick={closeHandler} aria-label={t('Close')}>
				<CloseRoundedIcon />
			</IconButton>
			<Box className={'popup-image'}>
				<img src="/img/banner/headphone.jpg" alt="" />
				<span className={'off-badge'}>{t('5% OFF')}</span>
			</Box>
			<Box className={'popup-content'}>
				<span className={'eyebrow'}>{t('Newsletter')}</span>
				<h3>{t('Subscribe to our newsletter')}</h3>
				<p>{t('Be the first to hear about new arrivals and deals. Subscribe and get 5% off your first order.')}</p>
				<NewsletterForm className={'stacked'} onSubscribed={() => setTimeout(() => setOpen(false), 2500)} />
				<FormControlLabel
					className={'dont-show'}
					control={<Checkbox size="small" checked={dontShow} onChange={(e) => setDontShow(e.target.checked)} />}
					label={t('Do not show this window again')}
				/>
			</Box>
		</Dialog>
	);
};

export default NewsletterPopup;
