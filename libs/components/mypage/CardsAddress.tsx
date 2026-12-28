import React, { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Box, Button } from '@mui/material';
import { useTranslation } from 'next-i18next/pages';
import { GET_MY_CARDS } from '../../../apollo/user/query';
import { REMOVE_MEMBER_CARD } from '../../../apollo/user/mutation';
import { Member, MemberCard } from '../../types/member/member';
import { AddressType, CardBrand } from '../../enums/member.enum';
import { getErrorMessage } from '../../auth';
import { sweetConfirmAlert, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import AddressBox from './AddressBox';
import AddressModal from './AddressModal';

const brandLabel: { [key in CardBrand]: string } = {
	[CardBrand.VISA]: 'Visa',
	[CardBrand.MASTERCARD]: 'Mastercard',
	[CardBrand.AMEX]: 'American Express',
	[CardBrand.OTHER]: 'Card',
};

/** addresses for the checkout, and the cards the payment provider keeps for this member **/
const CardsAddress = ({ profile, refetchProfile }: { profile: Member; refetchProfile: () => void }) => {
	const { t } = useTranslation('common');
	const [addressType, setAddressType] = useState<AddressType | null>(null);

	/** APOLLO REQUESTS **/
	const { data, loading, error, refetch } = useQuery(GET_MY_CARDS, { fetchPolicy: 'network-only' });
	const [removeMemberCard] = useMutation(REMOVE_MEMBER_CARD);
	const cards: MemberCard[] = data?.getMyCards ?? [];

	/** HANDLERS **/
	const removeHandler = async (card: MemberCard) => {
		try {
			if (!(await sweetConfirmAlert(t('Remove the card ending in {{last4}}?', { last4: card.cardLast4 })))) return;
			await removeMemberCard({ variables: { input: card._id } });
			await refetch();
			await sweetTopSmallSuccessAlert('Card removed', 1000);
		} catch (err: any) {
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	const [firstName, ...rest] = profile.memberFullName.split(' ');

	return (
		<>
			<Box className={'account-head'}>
				<h1>{t('Addresses and cards')}</h1>
			</Box>
			<Box className={'address-row'}>
				<AddressBox
					title={t('Shipping Address')}
					address={profile.memberShippingAddress}
					onEdit={() => setAddressType(AddressType.SHIPPING)}
				/>
				<AddressBox
					title={t('Billing Address')}
					address={profile.memberBillingAddress}
					onEdit={() => setAddressType(AddressType.BILLING)}
				/>
			</Box>
			<Box className={'account-part'}>
				<h2>{t('Saved cards')}</h2>
				{cards.length > 0 ? (
					<ul className={'plain-list'}>
						{cards.map((card) => (
							<li key={card._id}>
								<Box className={'text'}>
									<b>
										{t(brandLabel[card.cardBrand])} **** {card.cardLast4}
									</b>
									<span>
										{[card.cardName, t('valid until {{date}}', { date: card.cardExpiry })].filter(Boolean).join(', ')}
									</span>
								</Box>
								<Button color="error" onClick={() => removeHandler(card)}>
									{t('Remove')}
								</Button>
							</li>
						))}
					</ul>
				) : (
					<p className={'box-empty'}>
						{error
							? t('We could not load your cards. Please try again later.')
							: loading
								? t('Loading...')
								: t(
										'No saved cards. You can save a card on the payment page when you order. Clicon never sees its number.',
									)}
					</p>
				)}
			</Box>
			<AddressModal
				addressType={addressType}
				address={addressType === AddressType.BILLING ? profile.memberBillingAddress : profile.memberShippingAddress}
				fallback={{
					firstName,
					lastName: rest.join(' '),
					email: profile.memberEmail,
					phone: profile.memberPhone ?? '',
				}}
				onClose={() => setAddressType(null)}
				onSaved={refetchProfile}
			/>
		</>
	);
};

export default CardsAddress;
