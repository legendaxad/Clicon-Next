import decodeJWT from 'jwt-decode';
import { initializeApollo, restartWsClient } from '../../apollo/client';
import { userVar } from '../../apollo/store';
import { CustomJwtPayload } from '../types/customJwtPayload';
import { LOGIN, SIGN_UP } from '../../apollo/user/mutation';
import { MemberType } from '../enums/member.enum';

export function getJwtToken(): any {
	if (typeof window !== 'undefined') {
		return localStorage.getItem('accessToken') ?? '';
	}
}

export function setJwtToken(token: string) {
	localStorage.setItem('accessToken', token);
}

/** the message clicon-api sent (Message enum), or a generic one **/
export const getErrorMessage = (err: any): string => {
	return err?.graphQLErrors?.[0]?.message ?? err?.message ?? 'Something went wrong!';
};

/** where to go after sign in: only pages of this website, never an address someone put into the link **/
export const getReferrer = (value: string | string[] | undefined): string | null => {
	const path = Array.isArray(value) ? value[0] : value;
	return path && /^\/(?![/\\])/.test(path) ? path : null;
};

export const logIn = async (email: string, password: string): Promise<void> => {
	try {
		const { jwtToken } = await requestJwtToken({ email, password });

		if (jwtToken) {
			updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
		}
	} catch (err: any) {
		console.warn('login err', err);
		logOut();
		throw new Error(err.message);
	}
};

const requestJwtToken = async ({
	email,
	password,
}: {
	email: string;
	password: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();

	try {
		const result = await apolloClient.mutate({
			mutation: LOGIN,
			variables: { input: { memberEmail: email, memberPassword: password } },
			fetchPolicy: 'network-only',
		});

		console.log('---------- login ----------');
		const { accessToken } = result?.data?.login;

		return { jwtToken: accessToken };
	} catch (err: any) {
		console.log('request token err', err.graphQLErrors);
		throw new Error(getErrorMessage(err));
	}
};

export const signUp = async (
	fullName: string,
	email: string,
	password: string,
	type: string,
	storeName?: string,
): Promise<void> => {
	try {
		const { jwtToken } = await requestSignUpJwtToken({ fullName, email, password, type, storeName });

		if (jwtToken) {
			updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
		}
	} catch (err: any) {
		console.warn('signup err', err);
		logOut();
		throw new Error(err.message);
	}
};

const requestSignUpJwtToken = async ({
	fullName,
	email,
	password,
	type,
	storeName,
}: {
	fullName: string;
	email: string;
	password: string;
	type: string;
	storeName?: string;
}): Promise<{ jwtToken: string }> => {
	const apolloClient = await initializeApollo();

	try {
		const input: any = { memberFullName: fullName, memberEmail: email, memberPassword: password, memberType: type };
		if (type === MemberType.SELLER) input.memberStoreName = storeName;

		const result = await apolloClient.mutate({
			mutation: SIGN_UP,
			variables: { input: input },
			fetchPolicy: 'network-only',
		});

		console.log('---------- signup ----------');
		const { accessToken } = result?.data?.signup;

		return { jwtToken: accessToken };
	} catch (err: any) {
		console.log('request token err', err.graphQLErrors);
		throw new Error(getErrorMessage(err));
	}
};

/** resetPassword and verifyEmail answer with a fresh token, so the member is signed in with it **/
export const acceptJwtToken = (jwtToken: string) => {
	if (!jwtToken) return;
	updateStorage({ jwtToken });
	updateUserInfo(jwtToken);
};

export const updateStorage = ({ jwtToken }: { jwtToken: any }) => {
	setJwtToken(jwtToken);
	window.localStorage.setItem('login', Date.now().toString());
	restartWsClient();
};

export const updateUserInfo = (jwtToken: any) => {
	if (!jwtToken) return false;

	const claims = decodeJWT<CustomJwtPayload>(jwtToken);
	userVar({
		_id: claims._id ?? '',
		memberType: claims.memberType ?? '',
		memberStatus: claims.memberStatus ?? '',
		memberAuthType: claims.memberAuthType ?? '',
		memberEmail: claims.memberEmail ?? '',
		memberFullName: claims.memberFullName ?? '',
		memberPhone: claims.memberPhone ?? '',
		memberImage: claims.memberImage ? `${claims.memberImage}` : '/img/profile/defaultUser.svg',
		memberVerified: claims.memberVerified ?? false,
		memberStoreName: claims.memberStoreName ?? '',
		memberStoreLogo: claims.memberStoreLogo ?? '',
	});
};

export const logOut = () => {
	deleteStorage();
	deleteUserInfo();
	restartWsClient();
};

const deleteStorage = () => {
	localStorage.removeItem('accessToken');
	window.localStorage.setItem('logout', Date.now().toString());
};

const deleteUserInfo = () => {
	userVar({
		_id: '',
		memberType: '',
		memberStatus: '',
		memberAuthType: '',
		memberEmail: '',
		memberFullName: '',
		memberPhone: '',
		memberImage: '',
		memberVerified: false,
		memberStoreName: '',
		memberStoreLogo: '',
	});
};
