import React, { useState } from 'react';
import { IconButton } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { useTranslation } from 'next-i18next/pages';

interface PasswordFieldProps {
	label: string;
	/** shown on the right of the label, like the "Forget Password" link **/
	labelExtra?: React.ReactNode;
	value: string;
	placeholder?: string;
	autoComplete?: string;
	onChange: (value: string) => void;
	onEnter?: () => void;
}

const PasswordField = (props: PasswordFieldProps) => {
	const { t } = useTranslation('common');
	const { label, labelExtra, value, placeholder, autoComplete, onChange, onEnter } = props;
	const [show, setShow] = useState<boolean>(false);

	return (
		<div className={'input-box'}>
			{labelExtra ? (
				<div className={'label-row'}>
					<label>{label}</label>
					{labelExtra}
				</div>
			) : (
				<label>{label}</label>
			)}
			<div className={'password'}>
				<input
					type={show ? 'text' : 'password'}
					value={value}
					placeholder={placeholder}
					autoComplete={autoComplete}
					onChange={(e) => onChange(e.target.value)}
					onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
				/>
				<IconButton
					size="small"
					onClick={() => setShow(!show)}
					aria-label={show ? t('Hide password') : t('Show password')}
				>
					{show ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
				</IconButton>
			</div>
		</div>
	);
};

export default PasswordField;
