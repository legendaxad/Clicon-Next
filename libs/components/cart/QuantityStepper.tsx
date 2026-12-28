import React from 'react';
import { useTranslation } from 'next-i18next/pages';
import { Box, IconButton } from '@mui/material';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';

interface QuantityStepperProps {
	value: number;
	max: number;
	onChange: (value: number) => void;
	disabled?: boolean;
}

/** - 1 + for the cart, the cart drawer and the product page **/
const QuantityStepper = ({ value, max, onChange, disabled = false }: QuantityStepperProps) => {
	const { t } = useTranslation('common');
	return (
		<Box className={'quantity-stepper'} role={'group'} aria-label={t('Quantity') as string}>
			<IconButton
				aria-label={t('One less') as string}
				disabled={disabled || value <= 1}
				onClick={() => onChange(value - 1)}
			>
				<RemoveRoundedIcon />
			</IconButton>
			<span aria-live={'polite'}>{value}</span>
			<IconButton
				aria-label={t('One more') as string}
				disabled={disabled || value >= max}
				onClick={() => onChange(value + 1)}
			>
				<AddRoundedIcon />
			</IconButton>
		</Box>
	);
};

export default QuantityStepper;
