import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { Box } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { REMOVE_MEMBER_CARD } from '../../../apollo/user/mutation';
import { Member, MemberCard } from '../../types/member/member';
import { AddressType } from '../../enums/member.enum';
import { T } from '../../types/common';
import { sweetConfirmAlert, sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import PaymentCard from './PaymentCard';
import AddressBox from './AddressBox';
import AddressModal from './AddressModal';
import AddCardModal from './AddCardModal';
import { useTranslation } from 'next-i18next/pages';

/** screens 31 (cards and address) and 32 (add card) **/
const CardsAddress = ({ profile, refetchProfile }: { profile: Member; refetchProfile: () => void }) => {
	const { t } = useTranslation('common');
	const [addressType, setAddressType] = useState<AddressType | null>(null);
	const [addCard, setAddCard] = useState<boolean>(false);
	const cards = profile.memberCards ?? [];

	/** APOLLO REQUESTS **/
	const [removeMemberCard] = useMutation(REMOVE_MEMBER_CARD);

	/** HANDLERS **/
	const removeHandler = async (card: MemberCard) => {
		try {
			if (!(await sweetConfirmAlert(t('Remove the card ending in {{last4}}?', { last4: card.cardLast4 })))) return;
			await removeMemberCard({ variables: { input: card._id } });
			refetchProfile();
			await sweetTopSmallSuccessAlert('Card removed', 1000);
		} catch (err: any) {
			await sweetErrorHandling(err?.graphQLErrors?.[0] ?? err);
		}
	};

	const [firstName, ...rest] = profile.memberFullName.split(' ');
	const fallback: T = {
		firstName,
		lastName: rest.join(' '),
		email: profile.memberEmail,
		phone: profile.memberPhone ?? '',
	};

	return (
		<Box className={'cards-address'}>
			<Box className={'mypage-box'}>
				<Box className={'box-title row'}>
					<h4>{t('Payment Option')}</h4>
					{cards.length < 5 && (
						<a onClick={() => setAddCard(true)}>
							{t('Add Card')} <ArrowForwardRoundedIcon />
						</a>
					)}
				</Box>
				<Box className={'cards-row wrap'}>
					{cards.map((card) => (
						<PaymentCard key={card._id} card={card} onRemove={removeHandler} />
					))}
					{cards.length < 5 && (
						<button className={'add-card-tile'} onClick={() => setAddCard(true)}>
							<AddRoundedIcon />
							<span>{t('Add a card')}</span>
						</button>
					)}
				</Box>
			</Box>

			<Box className={'address-row'}>
				<AddressBox
					title={t('Billing Address')}
					address={profile.memberBillingAddress}
					onEdit={() => setAddressType(AddressType.BILLING)}
				/>
				<AddressBox
					title={t('Shipping Address')}
					address={profile.memberShippingAddress}
					onEdit={() => setAddressType(AddressType.SHIPPING)}
				/>
			</Box>

			<AddressModal
				addressType={addressType}
				address={addressType === AddressType.BILLING ? profile.memberBillingAddress : profile.memberShippingAddress}
				fallback={fallback}
				onClose={() => setAddressType(null)}
				onSaved={refetchProfile}
			/>
			<AddCardModal open={addCard} onClose={() => setAddCard(false)} onSaved={refetchProfile} />
		</Box>
	);
};

export default CardsAddress;
