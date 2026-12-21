import React from 'react';
import { Box, IconButton, Tooltip } from '@mui/material';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { MemberCard } from '../../types/member/member';
import { CardBrand } from '../../enums/member.enum';

const brandLabel: Record<string, string> = {
	[CardBrand.VISA]: 'VISA',
	[CardBrand.MASTERCARD]: 'Mastercard',
	[CardBrand.AMEX]: 'AMEX',
	[CardBrand.OTHER]: 'CARD',
};

/** the colored card pictures of screens 27 and 31 **/
const PaymentCard = ({ card, onRemove }: { card: MemberCard; onRemove?: (card: MemberCard) => void }) => {
	const masked =
		card.cardBrand === CardBrand.AMEX ? `**** ****** *${card.cardLast4}` : `**** **** **** ${card.cardLast4}`;

	return (
		<Box className={`payment-card ${card.cardBrand.toLowerCase()}`}>
			<Box className={'card-top'}>
				<strong>{brandLabel[card.cardBrand]}</strong>
				{onRemove && (
					<Tooltip title="Remove card">
						<IconButton size="small" onClick={() => onRemove(card)}>
							<DeleteOutlineRoundedIcon />
						</IconButton>
					</Tooltip>
				)}
			</Box>
			<span className={'chip'} />
			<p className={'number'}>{masked}</p>
			<Box className={'card-bottom'}>
				<Box>
					<span>Card holder</span>
					<p>{card.cardName}</p>
				</Box>
				<Box>
					<span>Expires</span>
					<p>{card.cardExpiry}</p>
				</Box>
			</Box>
		</Box>
	);
};

export default PaymentCard;
