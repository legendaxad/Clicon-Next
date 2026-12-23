import React, { useEffect, useState } from 'react';
import { IconButton } from '@mui/material';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';
import { useTranslation } from 'next-i18next/pages';

const BackToTop = () => {
	const { t } = useTranslation('common');
	const [show, setShow] = useState<boolean>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		const scrollHandler = () => setShow(window.scrollY > 600);
		window.addEventListener('scroll', scrollHandler, { passive: true });
		return () => window.removeEventListener('scroll', scrollHandler);
	}, []);

	return (
		<IconButton
			className={`back-to-top ${show ? 'show' : ''}`}
			aria-label={t('Back to top')}
			onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
		>
			<KeyboardArrowUpRoundedIcon />
		</IconButton>
	);
};

export default BackToTop;
