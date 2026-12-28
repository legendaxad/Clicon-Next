import React from 'react';
import { Box, Stack } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';

interface AuthLayoutProps {
	title: string;
	text?: React.ReactNode;
	children: React.ReactNode;
	onSubmit?: () => void;
}

/** sign in, sign up, password and email code: the form on the left, one quiet picture on the right **/
const AuthLayout = ({ title, text, children, onSubmit }: AuthLayoutProps) => {
	const { t } = useTranslation('common');

	const submitHandler = (e: React.FormEvent) => {
		e.preventDefault();
		onSubmit?.();
	};

	return (
		<Stack className={'join-page'}>
			<Box className={'container'}>
				<form className={'auth-body'} onSubmit={submitHandler} noValidate>
					<Box className={'auth-head'}>
						<h1>{title}</h1>
						{text && <p>{text}</p>}
					</Box>
					{children}
				</form>
				<Box className={'auth-side'} aria-hidden>
					<p>{t('Beyond shopping.')}</p>
					<AppImage src={'/img/hero/controller.webp'} alt={''} width={1000} height={1000} sizes={'600px'} />
				</Box>
			</Box>
		</Stack>
	);
};

export default AuthLayout;
