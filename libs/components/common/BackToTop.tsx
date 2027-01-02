import React, { useEffect, useState } from 'react';
import { IconButton } from '@mui/material';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { useTranslation } from 'next-i18next/pages';

const BackToTop = () => {
	const { t } = useTranslation('common');
	const [show, setShow] = useState<boolean>(false);
	const [wayUp, setWayUp] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		let last = window.scrollY;
		let timer: ReturnType<typeof setTimeout>;
		const scrollHandler = () => {
			setShow(window.scrollY > 600);
			// it covers a bit of the page, so it only shows for a moment while the buyer scrolls back up
			setWayUp(window.scrollY < last);
			last = window.scrollY;
			clearTimeout(timer);
			timer = setTimeout(() => setWayUp(false), 2000);
		};
		window.addEventListener('scroll', scrollHandler, { passive: true });
		return () => {
			clearTimeout(timer);
			window.removeEventListener('scroll', scrollHandler);
		};
	}, []);

	return (
		<IconButton
			className={`back-to-top ${show ? 'show' : ''} ${wayUp ? 'way-up' : ''}`}
			aria-label={t('Back to top')}
			onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
		>
			<KeyboardArrowUpRoundedIcon />
		</IconButton>
	);
};

export default BackToTop;
