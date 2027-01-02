import React from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Chip, Popover } from '@mui/material';
import { currencyVar, storeThemeVar } from '../../../apollo/store';
import { CurrencyRate } from '../../types/product/product';
import { languages } from '../../config';
import { saveCurrency } from '../../shop';
import { changeLanguage, changeStoreTheme } from '../../utils';

interface PreferencesMenuProps {
	anchorEl: HTMLElement | null;
	rates: CurrencyRate[];
	onClose: () => void;
}

/** language, currency and light or dark behind one button of the header **/
const PreferencesMenu = ({ anchorEl, rates, onClose }: PreferencesMenuProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const currency = useReactiveVar(currencyVar);
	const storeTheme = useReactiveVar(storeThemeVar);

	const groups = [
		{
			title: 'Language',
			choices: languages.map((ele) => ({
				key: ele.code,
				label: ele.name,
				chosen: ele.code === router.locale,
				pick: () => {
					onClose();
					changeLanguage(router, ele.code);
				},
			})),
		},
		{
			title: 'Currency',
			choices: rates.map((ele) => ({
				key: ele.currencyCode,
				label: ele.currencyCode,
				chosen: ele.currencyCode === currency.currencyCode,
				pick: () => saveCurrency(ele),
			})),
		},
		{
			title: 'Appearance',
			choices: [
				{
					key: 'light',
					label: t('Light mode'),
					chosen: storeTheme.mode !== 'dark',
					pick: () => changeStoreTheme('light'),
				},
				{
					key: 'dark',
					label: t('Dark mode'),
					chosen: storeTheme.mode === 'dark',
					pick: () => changeStoreTheme('dark'),
				},
			],
		},
	];

	return (
		<Popover
			anchorEl={anchorEl}
			open={Boolean(anchorEl)}
			onClose={onClose}
			anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			PaperProps={{ className: 'preferences-menu', 'aria-label': t('Language and currency') as string }}
		>
			{groups.map((group) => (
				<Box key={group.title} role={'group'} aria-label={t(group.title) as string}>
					<span>{t(group.title)}</span>
					<Box className={'chips'}>
						{group.choices.map((ele) => (
							<Chip
								key={ele.key}
								label={ele.label}
								color={ele.chosen ? 'primary' : 'default'}
								aria-pressed={ele.chosen}
								onClick={ele.pick}
							/>
						))}
					</Box>
				</Box>
			))}
		</Popover>
	);
};

export default PreferencesMenu;
