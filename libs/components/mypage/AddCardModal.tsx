import React, { useState } from 'react';
import { Box, Button, Dialog, IconButton, TextField } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { useMutation } from '@apollo/client';
import { ADD_MEMBER_CARD } from '../../../apollo/user/mutation';
import { formatCardNumber, formatExpiry } from '../../shop';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { getErrorMessage } from '../../auth';
import { useTranslation } from 'next-i18next/pages';

const emptyCard = { cardName: '', cardNumber: '', cardExpiry: '' };

/** screen 32 "Add New Card": only the last 4 digits, name and expiry are kept **/
const AddCardModal = ({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) => {
	const { t } = useTranslation('common');
	const [card, setCard] = useState(emptyCard);
	const [saving, setSaving] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [addMemberCard] = useMutation(ADD_MEMBER_CARD);

	/** HANDLERS **/
	const closeHandler = () => {
		setCard(emptyCard);
		onClose();
	};

	const saveHandler = async () => {
		if (saving) return;
		try {
			if (!card.cardName.trim() || !card.cardNumber || card.cardExpiry.length !== 5) {
				throw new Error('Please fill in the name, card number and expire date.');
			}
			setSaving(true);
			await addMemberCard({ variables: { input: { ...card, cardName: card.cardName.trim() } } });
			await sweetTopSmallSuccessAlert('Card saved', 1200);
			onSaved();
			closeHandler();
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		} finally {
			setSaving(false);
		}
	};

	return (
		<Dialog open={open} onClose={closeHandler} PaperProps={{ className: 'mypage-dialog card-dialog' }}>
			<Box className={'dialog-head'}>
				<h3>{t('Add New Card')}</h3>
				<IconButton onClick={closeHandler} aria-label={t('Close')}>
					<CloseRoundedIcon />
				</IconButton>
			</Box>
			<Box className={'dialog-body grid'}>
				<Box className={'field'}>
					<label>{t('Name on Card')}</label>
					<TextField
						fullWidth
						size="small"
						value={card.cardName}
						onChange={(e) => setCard({ ...card, cardName: e.target.value })}
						inputProps={{ autoComplete: 'cc-name' }}
					/>
				</Box>
				<Box className={'field'}>
					<label>{t('Card Number')}</label>
					<TextField
						fullWidth
						size="small"
						placeholder="4242 4242 4242 4242"
						value={card.cardNumber}
						onChange={(e) => setCard({ ...card, cardNumber: formatCardNumber(e.target.value) })}
						inputProps={{ inputMode: 'numeric', autoComplete: 'cc-number' }}
					/>
				</Box>
				<Box className={'field'}>
					<label>{t('Expire Date')}</label>
					<TextField
						fullWidth
						size="small"
						placeholder={t('MM/YY')}
						value={card.cardExpiry}
						onChange={(e) => setCard({ ...card, cardExpiry: formatExpiry(e.target.value) })}
						inputProps={{ inputMode: 'numeric', autoComplete: 'cc-exp' }}
					/>
				</Box>
				<p className={'note'}>{t('We never keep the full card number or the CVC, only the last 4 digits.')}</p>
				<Button variant="contained" className={'submit'} disabled={saving} onClick={saveHandler}>
					{saving ? t('Saving...') : t('Add Card')}
				</Button>
			</Box>
		</Dialog>
	);
};

export default AddCardModal;
