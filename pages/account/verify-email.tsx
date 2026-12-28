import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Button } from '@mui/material';
import { useMutation, useReactiveVar } from '@apollo/client';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import useResendTimer from '../../libs/hooks/useResendTimer';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import AuthLayout from '../../libs/components/account/AuthLayout';
import CodeField from '../../libs/components/account/CodeField';
import { SEND_VERIFY_EMAIL, VERIFY_EMAIL } from '../../apollo/user/mutation';
import { userVar } from '../../apollo/store';
import { sweetMixinErrorAlert, sweetMixinSuccessAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { acceptJwtToken, getErrorMessage, getJwtToken, getReferrer } from '../../libs/auth';
import { Messages } from '../../libs/config';
import { MemberType } from '../../libs/enums/member.enum';
import { useTranslation } from 'next-i18next/pages';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const VerifyEmail: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [code, setCode] = useState<string>('');
	const [loading, setLoading] = useState<boolean>(false);
	const { seconds, restart } = useResendTimer();

	/** APOLLO REQUESTS **/
	const [sendVerifyEmail] = useMutation(SEND_VERIFY_EMAIL);
	const [verifyEmail] = useMutation(VERIFY_EMAIL);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		if (!getJwtToken()) router.replace('/account/join?referrer=/account/verify-email').then();
		// signup already sent the first code
		if (router.query.sent) restart();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [router.isReady, router.query.sent]);

	/** HANDLERS **/
	const nextPage = (): string => {
		const referrer = getReferrer(router.query.referrer);
		if (referrer) return referrer;
		if (user.memberType === MemberType.SELLER) return '/_seller';
		return '/';
	};

	const resendHandler = async () => {
		try {
			await sendVerifyEmail();
			restart();
			await sweetTopSmallSuccessAlert('We sent a new code', 1500);
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	const verifyHandler = async () => {
		if (loading) return;
		try {
			if (code.length !== 6) throw new Error(Messages.error8);
			setLoading(true);
			const result = await verifyEmail({ variables: { input: { code: code } } });
			acceptJwtToken(result.data?.verifyEmail?.accessToken);
			await sweetMixinSuccessAlert('Your email is verified. Thank you!');
			await router.push(nextPage());
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setLoading(false);
		}
	};

	if (user.memberVerified) {
		return (
			<AuthLayout
				title={t('Your email is confirmed')}
				text={user.memberEmail}
				onSubmit={() => router.push(nextPage()).then()}
			>
				<Button type="submit" variant="contained" className={'submit'}>
					{t('Continue')}
				</Button>
			</AuthLayout>
		);
	}

	return (
		<AuthLayout
			title={t('Confirm your email')}
			text={t('We sent a 6 digit code to {{email}}.', { email: user.memberEmail || t('your email') })}
			onSubmit={verifyHandler}
		>
			<CodeField value={code} onChange={setCode} resendSeconds={seconds} onResend={resendHandler} />
			<Button type="submit" variant="contained" className={'submit'} disabled={code.length !== 6 || loading}>
				{loading ? t('Checking...') : t('Confirm')}
			</Button>
			<p className={'auth-links'}>
				<Link href={nextPage()}>{t('Skip for now')}</Link>
			</p>
		</AuthLayout>
	);
};

export default withLayoutBasic(VerifyEmail);
