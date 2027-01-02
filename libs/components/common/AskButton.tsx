import React from 'react';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { Tooltip } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { assistantVar } from '../../../apollo/store';

/** the assistant in the corner of every store page, it stays while the page scrolls. Phones have it in the bottom bar **/
const AskButton = () => {
	const { t } = useTranslation('common');

	return (
		<Tooltip title={t('Ask AI')} placement={'left'}>
			<button
				type="button"
				className={'ask-float'}
				aria-label={t('Ask AI') as string}
				onClick={() => assistantVar({ open: true })}
			>
				<AutoAwesomeRoundedIcon />
				<span>{t('AI')}</span>
			</button>
		</Tooltip>
	);
};

export default AskButton;
