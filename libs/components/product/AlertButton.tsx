import React from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Button } from '@mui/material';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import NotificationsActiveRoundedIcon from '@mui/icons-material/NotificationsActiveRounded';
import { CREATE_ALERT, REMOVE_ALERT } from '../../../apollo/user/mutation';
import { GET_MY_ALERTS } from '../../../apollo/user/query';
import { userVar } from '../../../apollo/store';
import { AlertType } from '../../enums/notification.enum';
import { Alert } from '../../types/notification/notification';
import { getErrorMessage } from '../../auth';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

interface AlertButtonProps {
	productId: string;
	alertType: AlertType;
	big?: boolean;
}

/** "tell me when the price drops" and "tell me when it is back". A second click takes the alert back **/
const AlertButton = ({ productId, alertType, big = false }: AlertButtonProps) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_MY_ALERTS, { skip: !user?._id });
	const [createAlert, { loading: creating }] = useMutation(CREATE_ALERT, { refetchQueries: [GET_MY_ALERTS] });
	const [removeAlert, { loading: removing }] = useMutation(REMOVE_ALERT, { refetchQueries: [GET_MY_ALERTS] });
	const alert: Alert | undefined = (data?.getMyAlerts ?? []).find(
		(ele: Alert) => ele.productId === productId && ele.alertType === alertType,
	);

	/** HANDLERS **/
	const alertHandler = async () => {
		if (!user?._id) {
			await router.push(`/account/join?referrer=${encodeURIComponent(router.asPath)}`);
			return;
		}
		try {
			if (alert) await removeAlert({ variables: { input: alert._id } });
			else {
				await createAlert({ variables: { input: { productId, alertType } } });
				await sweetTopSmallSuccessAlert('We will tell you under the bell and by email', 1600);
			}
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	const labels: { [key in AlertType]: [string, string] } = {
		[AlertType.PRICE_DROP]: ['Tell me when the price drops', 'Price alert is on'],
		[AlertType.RESTOCK]: ['Tell me when it is back', 'We will tell you when it is back'],
	};

	return (
		<Button
			variant={big && !alert ? 'contained' : big ? 'outlined' : 'text'}
			className={`alert-btn ${big ? 'big' : ''}`}
			aria-pressed={!!alert}
			disabled={creating || removing}
			startIcon={alert ? <NotificationsActiveRoundedIcon /> : <NotificationsNoneRoundedIcon />}
			onClick={alertHandler}
		>
			{t(labels[alertType][alert ? 1 : 0])}
		</Button>
	);
};

export default AlertButton;
