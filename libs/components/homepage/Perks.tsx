import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next/pages';
import { Box } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import { FREE_SHIPPING_FROM } from '../../config';
import { useMoney } from '../common/PriceTag';

/** delivery, returns, payment and help under the first screen. The same facts as in the FAQ, change them together **/
const Perks = () => {
	const { t } = useTranslation('common');
	const money = useMoney();

	const perks = [
		{
			Icon: LocalShippingOutlinedIcon,
			title: t('Free delivery from {{amount}}', { amount: money(FREE_SHIPPING_FROM) }),
			text: t('With you in about 5 days'),
			link: '/cs/faq?topic=shipping',
		},
		{
			Icon: ReplayRoundedIcon,
			title: t('30 days to send it back'),
			text: t('For most items'),
			link: '/cs/faq?topic=returns',
		},
		{
			Icon: PaymentsOutlinedIcon,
			title: t('Pay when it arrives'),
			text: t('Cash on delivery'),
			link: '/cs/faq?topic=payment',
		},
		{ Icon: SupportAgentRoundedIcon, title: t('Help when you need it'), text: t('Write to our support'), link: '/cs' },
	];

	return (
		<Box className={'container perks'} component={'ul'}>
			{perks.map(({ Icon, title, text, link }) => (
				<li key={link}>
					<Link href={link}>
						<Icon />
						<span>
							<b>{title}</b>
							{text}
						</span>
					</Link>
				</li>
			))}
		</Box>
	);
};

export default Perks;
