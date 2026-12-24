import Swal from 'sweetalert2';
import 'animate.css';
import { i18n } from 'next-i18next/pages';
import { Messages } from './config';

const primaryColor = '#FA8232';
const grayColor = '#ADB7BC';

/** alerts live outside React, so they use the shared i18n instance; unknown text (like a server message) stays as it is **/
const tr = (msg: string): string => (msg && i18n ? i18n.t(msg, { ns: 'common' }) : msg);
const buttons = () => ({ confirmButtonText: tr('OK'), cancelButtonText: tr('Cancel') });

export const sweetErrorHandling = async (err: any) => {
	await Swal.fire({
		icon: 'error',
		text: tr(err.message),
		showConfirmButton: false,
	});
};

export const sweetTopSuccessAlert = async (msg: string, duration: number = 2000) => {
	await Swal.fire({
		position: 'center',
		icon: 'success',
		title: tr(msg),
		showConfirmButton: false,
		timer: duration,
	});
};

export const sweetConfirmAlert = (msg: string) => {
	return new Promise(async (resolve) => {
		await Swal.fire({
			icon: 'question',
			text: tr(msg),
			showClass: {
				popup: 'animate__bounceIn',
			},
			showCancelButton: true,
			showConfirmButton: true,
			confirmButtonColor: primaryColor,
			cancelButtonColor: grayColor,
			...buttons(),
		}).then((response) => {
			if (response?.isConfirmed) resolve(true);
			else resolve(false);
		});
	});
};

export const sweetLoginConfirmAlert = (msg: string) => {
	return new Promise(async (resolve) => {
		await Swal.fire({
			text: tr(msg),
			showCancelButton: true,
			showConfirmButton: true,
			color: '#191C1F',
			confirmButtonColor: primaryColor,
			cancelButtonColor: grayColor,
			cancelButtonText: tr('Cancel'),
			confirmButtonText: tr('Sign In'),
		}).then((response) => {
			if (response?.isConfirmed) resolve(true);
			else resolve(false);
		});
	});
};

export const sweetErrorAlert = async (msg: string, duration: number = 3000) => {
	await Swal.fire({
		icon: 'error',
		title: tr(msg),
		showConfirmButton: false,
		timer: duration,
	});
};

export const sweetMixinErrorAlert = async (msg: string, duration: number = 3000) => {
	await Swal.fire({
		icon: 'error',
		title: tr(msg),
		showConfirmButton: false,
		timer: duration,
	});
};

export const sweetMixinSuccessAlert = async (msg: string, duration: number = 2000) => {
	await Swal.fire({
		icon: 'success',
		title: tr(msg),
		showConfirmButton: false,
		timer: duration,
	});
};

export const sweetBasicAlert = async (text: string) => {
	Swal.fire({ text: tr(text), confirmButtonColor: primaryColor, confirmButtonText: tr('OK') });
};

export const sweetErrorHandlingForAdmin = async (err: any) => {
	const errorMessage = err.message ?? Messages.error1;
	await Swal.fire({
		icon: 'error',
		text: tr(errorMessage),
		showConfirmButton: false,
	});
};

export const sweetTopSmallSuccessAlert = async (
	msg: string,
	duration: number = 2000,
	enable_forward: boolean = false,
) => {
	const Toast = Swal.mixin({
		toast: true,
		position: 'top-end',
		showConfirmButton: false,
		timer: duration,
		timerProgressBar: true,
	});

	Toast.fire({
		icon: 'success',
		title: tr(msg),
	}).then(() => {
		if (enable_forward) {
			window.location.reload();
		}
	});
};
