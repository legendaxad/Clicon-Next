import React from 'react';

interface CodeFieldProps {
	value: string;
	onChange: (value: string) => void;
	onEnter?: () => void;
	resendSeconds: number;
	onResend: () => void;
}

/** the 6 digit code from the email, with the "Resend Code" link (screens 18, 20) **/
const CodeField = (props: CodeFieldProps) => {
	const { value, onChange, onEnter, resendSeconds, onResend } = props;

	return (
		<div className={'input-box'}>
			<div className={'label-row'}>
				<label>Verification Code</label>
				{resendSeconds > 0 ? (
					<span className={'resend wait'}>Resend Code in {resendSeconds}s</span>
				) : (
					<a className={'resend'} onClick={onResend}>
						Resend Code
					</a>
				)}
			</div>
			<input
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
