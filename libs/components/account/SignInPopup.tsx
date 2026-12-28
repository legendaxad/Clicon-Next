import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Button, Popover } from '@mui/material';
import PasswordField from './PasswordField';
import { logIn } from '../../auth';
import { userVar } from '../../../apollo/store';
import { MemberType } from '../../enums/member.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';

interface SignInPopupProps {
	anchorEl: HTMLElement | null;
	onClose: () => void;
}

/** the header sign in dropdown for guests **/
const SignInPopup = (props: SignInPopupProps) => {
	const { t } = useTranslation('common');
	const { anchorEl, onClose } = props;
	const router = useRouter();
	const [email, setEmail] = useState<string>('');
	const [password, setPassword] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);

	/** HANDLERS **/
	const loginHandler = async () => {
		if (!email || !password || loading) return;
		try {
			setLoading(true);
			await logIn(email, password);
			onClose();
			setPassword('');
			const user = userVar();
			await sweetTopSmallSuccessAlert(t('Welcome back, {{name}}!', { name: user.memberFullName.split(' ')[0] }), 1500);
			// panels have their own home, buyers stay on the page they were reading
			if (user.memberType === MemberType.ADMIN) await router.push('/_admin');
			else if (user.memberType === MemberType.SELLER) await router.push('/_seller');
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		} finally {
			setLoading(false);
		}
	};

	const goTo = async (href: string) => {
		onClose();
		await router.push(href);
	};

	return (
		<Popover
			open={Boolean(anchorEl)}
			anchorEl={anchorEl}
			onClose={onClose}
			anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
			transformOrigin={{ vertical: 'top', horizontal: 'right' }}
			slotProps={{ paper: { className: 'sign-in-popup' } }}
		>
			<form
				className={'auth-body'}
				onSubmit={(e) => {
					e.preventDefault();
					loginHandler().then();
				}}
			>
				<h4>{t('Sign in to your account')}</h4>
				<div className={'input-box'}>
					<label htmlFor={'popup-email'}>{t('Email')}</label>
					<input
						id={'popup-email'}
						type="email"
						autoComplete="email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
					/>
				</div>
				<PasswordField
					label={t('Password')}
					labelExtra={
						<Link href={'/account/forgot-password'} onClick={onClose}>
							{t('Forgot password')}
						</Link>
					}
					autoComplete={'current-password'}
					value={password}
					onChange={setPassword}
				/>
				<Button type="submit" variant="contained" className={'submit'} disabled={!email || !password || loading}>
					{loading ? t('One moment') : t('Sign In')}
				</Button>
				<Button className={'create'} onClick={() => goTo('/account/join?tab=signup')}>
					{t('Create an account')}
				</Button>
			</form>
		</Popover>
	);
};

export default SignInPopup;
