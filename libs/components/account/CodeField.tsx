import React from 'react';
import { useTranslation } from 'next-i18next/pages';

interface CodeFieldProps {
	value: string;
	onChange: (value: string) => void;
	onEnter?: () => void;
	resendSeconds: number;
	onResend: () => void;
}

/** the 6 digit code from the email, with the "Resend Code" link **/
const CodeField = (props: CodeFieldProps) => {
	const { t } = useTranslation('common');
	const { value, onChange, onEnter, resendSeconds, onResend } = props;

	return (
		<div className={'input-box'}>
			<div className={'label-row'}>
				<label htmlFor={'verify-code'}>{t('Verification Code')}</label>
				{resendSeconds > 0 ? (
					<span className={'resend wait'}>{t('Resend Code in {{n}} s', { n: resendSeconds })}</span>
				) : (
					<button type="button" className={'resend'} onClick={onResend}>
						{t('Resend Code')}
					</button>
				)}
			</div>
			<input
				id={'verify-code'}
				className={'code-input'}
				type="text"
				inputMode="numeric"
				autoComplete="one-time-code"
				maxLength={6}
				placeholder={'• • • • • •'}
				value={value}
				onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
				onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
			/>
		</div>
	);
};

export default CodeField;
