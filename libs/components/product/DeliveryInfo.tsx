import React from 'react';
import Link from 'next/link';
import moment from 'moment';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import { GET_CART_SUMMARY } from '../../../apollo/user/query';
import { ShippingOption } from '../../types/order/order';
import { ShippingMethod } from '../../enums/order.enum';
import { useMoney } from '../common/PriceTag';

interface DeliveryInfoProps {
	productId: string;
	itemOptions: { optionGroup: string; optionValue: string }[];
}

/** what this product costs to ship when bought alone, and when it would arrive. Same numbers as the checkout **/
const DeliveryInfo = ({ productId, itemOptions }: DeliveryInfoProps) => {
	const { t } = useTranslation('common');
	const money = useMoney();

	/** APOLLO REQUESTS **/
	const { data, previousData } = useQuery(GET_CART_SUMMARY, {
		variables: { input: { items: [{ productId, itemQuantity: 1, itemOptions }] } },
	});
	const options: ShippingOption[] = (data ?? previousData)?.getCartSummary?.shippingOptions ?? [];

	return (
		<Box className={'delivery-info'}>
			{options.map((ele) => (
				<p key={ele.shippingMethod}>
					{ele.shippingMethod === ShippingMethod.EXPRESS ? <BoltOutlinedIcon /> : <LocalShippingOutlinedIcon />}
					<span>
						<b>
							{ele.shippingMethod === ShippingMethod.EXPRESS ? t('Express delivery') : t('Standard delivery')},{' '}
							{ele.shippingFee ? money(ele.shippingFee) : t('free')}
						</b>
						{t('Order today, get it by {{date}}', { date: moment(ele.expectedAt).format('ddd, D MMM') })}
						{!!ele.shippingFreeFrom && !!ele.shippingFee && (
							<>. {t('Free from {{price}}', { price: money(ele.shippingFreeFrom) })}</>
						)}
					</span>
				</p>
			))}
			<p>
				<ReplayRoundedIcon />
				<span>
					<b>{t('30 days to send it back')}</b>
					<Link href={'/cs/faq?topic=returns'}>{t('How returns work')}</Link>
				</span>
			</p>
		</Box>
	);
};

export default DeliveryInfo;
