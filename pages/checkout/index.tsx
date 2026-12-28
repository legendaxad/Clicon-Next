import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import moment from 'moment';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, Checkbox, FormControlLabel, Radio, Stack, Switch, TextField } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import { useTranslation } from 'next-i18next/pages';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_MY_PROFILE, GET_PAYMENT_OPTIONS } from '../../apollo/user/query';
import { CREATE_ORDER, UPDATE_MEMBER_ADDRESS } from '../../apollo/user/mutation';
import { userVar } from '../../apollo/store';
import { OrderAddress, OrderGroup, PaymentOption } from '../../libs/types/order/order';
import { PaymentMethod, ShippingMethod } from '../../libs/enums/order.enum';
import { AddressType } from '../../libs/enums/member.enum';
import { Member } from '../../libs/types/member/member';
import { T } from '../../libs/types/common';
import { cartItemKey, clearCart, setPendingOrder, toCartItems } from '../../libs/shop';
import { getErrorMessage } from '../../libs/auth';
import { sweetMixinErrorAlert } from '../../libs/sweetAlert';
import useCartSummary from '../../libs/hooks/useCartSummary';
import AppImage from '../../libs/components/common/AppImage';
import EmptyState from '../../libs/components/common/EmptyState';
import { useMoney } from '../../libs/components/common/PriceTag';
import CartTotals from '../../libs/components/cart/CartTotals';
import CouponBox from '../../libs/components/cart/CouponBox';
import PaymentOptions, { paymentLabel } from '../../libs/components/order/PaymentOptions';
import AddressFields, {
	cleanAddress,
	emptyAddress,
	isAddressComplete,
} from '../../libs/components/order/AddressFields';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const steps = ['Address', 'Delivery', 'Payment'];
const NEW_ADDRESS = 'NEW';

/** checkout in three steps. The server calculates every amount; card payments happen on the provider's page **/
const Checkout: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const money = useMoney();
	const user = useReactiveVar(userVar);
	const [step, setStep] = useState<number>(0);
	const [address, setAddress] = useState<OrderAddress>(emptyAddress);
	const [addressKey, setAddressKey] = useState<string>(NEW_ADDRESS);
	const [addressChecked, setAddressChecked] = useState<boolean>(false);
	const [saveAddress, setSaveAddress] = useState<boolean>(true);
	const [shippingMethod, setShippingMethod] = useState<ShippingMethod>(ShippingMethod.STANDARD);
	const [usePoints, setUsePoints] = useState<boolean>(false);
	const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
	const [orderNote, setOrderNote] = useState<string>('');
	const [placing, setPlacing] = useState<boolean>(false);
	const stepsRef = useRef<HTMLDivElement>(null);
	const { cart, couponCode, couponMessage, setCouponMessage, summary, loading, error, refetch, hasProblem } =
		useCartSummary({ skip: !user?._id, shippingMethod, usePoints });

	/** APOLLO REQUESTS **/
	const [createOrder] = useMutation(CREATE_ORDER);
	const [updateMemberAddress] = useMutation(UPDATE_MEMBER_ADDRESS);
	const { data: profileData } = useQuery(GET_MY_PROFILE, { fetchPolicy: 'network-only', skip: !user?._id });
	const profile: Member | undefined = profileData?.getMyProfile;
	const { data: paymentData } = useQuery(GET_PAYMENT_OPTIONS, { fetchPolicy: 'network-only' });
	const paymentOptions: PaymentOption[] = useMemo(() => paymentData?.getPaymentOptions ?? [], [paymentData]);
	const savedAddresses = [
		{ key: AddressType.SHIPPING as string, label: 'Delivery address', value: profile?.memberShippingAddress },
		{ key: AddressType.BILLING as string, label: 'Billing address', value: profile?.memberBillingAddress },
	].filter((ele) => !!ele.value);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!profile) return;
		const saved = profile.memberShippingAddress
			? { key: AddressType.SHIPPING, value: profile.memberShippingAddress }
			: { key: AddressType.BILLING, value: profile.memberBillingAddress };
		if (saved.value) {
			setAddressKey(saved.key);
			setAddress(plainAddress(saved.value));
			return;
		}
		const [firstName, ...rest] = (profile.memberFullName ?? '').split(' ');
		setAddress((prev) => ({
			...prev,
			firstName: firstName ?? '',
			lastName: rest.join(' '),
			email: profile.memberEmail ?? '',
			phone: profile.memberPhone ?? '',
		}));
	}, [profile]);

	useEffect(() => {
		const first = paymentOptions.find((ele) => ele.paymentAvailable && ele.paymentMethod === PaymentMethod.CARD);
		const other = paymentOptions.find((ele) => ele.paymentAvailable);
		if (!paymentMethod && other) setPaymentMethod((first ?? other).paymentMethod);
	}, [paymentOptions, paymentMethod]);

	/** HANDLERS **/
	const goHandler = (next: number) => {
		setStep(next);
		stepsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	};

	const pickAddressHandler = (key: string, value?: OrderAddress | null) => {
		setAddressKey(key);
		setAddressChecked(false);
		setAddress(
			value ? plainAddress(value) : { ...emptyAddress, email: user.memberEmail ?? '', phone: user.memberPhone ?? '' },
		);
	};

	const addressHandler = () => {
		setAddressChecked(true);
		if (isAddressComplete(address)) goHandler(1);
	};

	const placeOrderHandler = async () => {
		if (!paymentMethod || placing) return;
		if (!isAddressComplete(address)) {
			setAddressChecked(true);
			goHandler(0);
			return;
		}
		try {
			setPlacing(true);
			const orderAddress = cleanAddress(address);
			const result = await createOrder({
				variables: {
					input: {
						items: toCartItems(cart),
						couponCode: couponCode || undefined,
						shippingMethod,
						usePoints: usePoints || undefined,
						paymentMethod,
						orderAddress,
						orderNote: orderNote.trim() || undefined,
					},
				},
			});
			const group: OrderGroup = result?.data?.createOrder;
			if (addressKey === NEW_ADDRESS && saveAddress) {
				// the order is already placed, so an address that can't be saved is no reason to stop
				await updateMemberAddress({
					variables: { input: { addressType: AddressType.SHIPPING, address: orderAddress } },
				}).catch(() => null);
			}
			if (group.paymentUrl) {
				// the cart stays until the payment is confirmed, so nothing is lost when the buyer turns back
				setPendingOrder(group.orderGroupCode);
				window.location.assign(group.paymentUrl);
				return;
			}
			clearCart();
			await router.push(`/checkout/success?order=${group.orderGroupCode}`);
		} catch (err: any) {
			setPlacing(false);
			refetch().catch(() => null);
			await sweetMixinErrorAlert(getErrorMessage(err));
		}
	};

	if (!user?._id || (cart.length === 0 && !placing)) {
		return (
			<Stack className={'checkout-page'}>
				<Box className={'container'}>
					{!user?._id ? (
						<EmptyState
							icon={<LockOutlinedIcon />}
							title={t('Sign in to check out')}
							text={t('Your cart is saved. Sign in or create an account and you will come right back here.') as string}
						>
							<Link href={'/account/join?referrer=/checkout'}>
								<Button variant="contained" component={'span'}>
									{t('Sign In')}
								</Button>
							</Link>
						</EmptyState>
					) : (
						<EmptyState icon={<ShoppingBagOutlinedIcon />} title={t('Your cart is empty')}>
							<Link href={'/shop'}>
								<Button variant="contained" component={'span'}>
									{t('Start shopping')}
								</Button>
							</Link>
						</EmptyState>
					)}
				</Box>
			</Stack>
		);
	}

	const chosenShipping = summary?.shippingOptions.find((ele) => ele.shippingMethod === shippingMethod);
	const shippingLabel = (method: ShippingMethod) =>
		method === ShippingMethod.EXPRESS ? t('Express delivery') : t('Standard delivery');
	const doneText = [
		`${address.firstName} ${address.lastName}, ${address.address}, ${address.city}, ${address.country}`,
		chosenShipping ? `${shippingLabel(shippingMethod)}, ${moment(chosenShipping.expectedAt).format('ddd, D MMM')}` : '',
		'',
	];

	return (
		<Stack className={'checkout-page'}>
			<Box className={'container page-title'}>
				<h1>{t('Checkout')}</h1>
			</Box>
			<Box className={'container cart-columns'}>
				<Box className={'checkout-steps'} ref={stepsRef}>
					{steps.map((label, index) => (
						<Box
							key={label}
							className={`step ${index === step ? 'open' : ''} ${index < step ? 'done' : ''}`}
							component={'section'}
							aria-current={index === step ? 'step' : undefined}
						>
							<Box className={'step-head'}>
								<span className={'number'}>{index < step ? <CheckRoundedIcon /> : index + 1}</span>
								<Box className={'text'}>
									<h2>{t(label)}</h2>
									{index < step && <p>{doneText[index]}</p>}
								</Box>
								{index < step && (
									<button type="button" onClick={() => goHandler(index)}>
										{t('Change')}
									</button>
								)}
							</Box>

							{index === step && index === 0 && (
								<Box className={'step-body'}>
									{savedAddresses.length > 0 && (
										<Box className={'choice-list'} role={'radiogroup'} aria-label={t('Address') as string}>
											{savedAddresses.map((ele) => (
												<label key={ele.key} className={`choice ${addressKey === ele.key ? 'active' : ''}`}>
													<Radio
														checked={addressKey === ele.key}
														onChange={() => pickAddressHandler(ele.key, ele.value)}
													/>
													<span className={'text'}>
														<b>
															{ele.value?.firstName} {ele.value?.lastName}
														</b>
														<em>
															{t(ele.label)}: {ele.value?.address}, {ele.value?.city}, {ele.value?.country}
														</em>
													</span>
												</label>
											))}
											<label className={`choice ${addressKey === NEW_ADDRESS ? 'active' : ''}`}>
												<Radio checked={addressKey === NEW_ADDRESS} onChange={() => pickAddressHandler(NEW_ADDRESS)} />
												<span className={'text'}>
													<b>{t('Send it somewhere else')}</b>
												</span>
											</label>
										</Box>
									)}
									{(addressKey === NEW_ADDRESS || (addressChecked && !isAddressComplete(address))) && (
										<>
											<AddressFields address={address} onChange={setAddress} checked={addressChecked} />
											<FormControlLabel
												control={<Checkbox checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />}
												label={t('Save this address to my account')}
											/>
										</>
									)}
									<Button variant="contained" className={'big-btn'} onClick={addressHandler}>
										{t('Continue to delivery')}
									</Button>
								</Box>
							)}

							{index === step && index === 1 && (
								<Box className={'step-body'}>
									<Box className={'choice-list'} role={'radiogroup'} aria-label={t('Delivery') as string}>
										{(summary?.shippingOptions ?? []).map((ele) => (
											<label
												key={ele.shippingMethod}
												className={`choice ${shippingMethod === ele.shippingMethod ? 'active' : ''}`}
											>
												<Radio
													checked={shippingMethod === ele.shippingMethod}
													onChange={() => setShippingMethod(ele.shippingMethod)}
												/>
												<span className={'text'}>
													<b>{shippingLabel(ele.shippingMethod)}</b>
													<em>{t('Arrives by {{date}}', { date: moment(ele.expectedAt).format('dddd, D MMMM') })}</em>
												</span>
												<strong>{ele.shippingFee ? money(ele.shippingFee) : t('Free')}</strong>
											</label>
										))}
									</Box>
									<Box className={'field'}>
										<label htmlFor={'order-note'}>
											{t('Order Notes')} <span className={'optional'}>{t('(Optional)')}</span>
										</label>
										<TextField
											fullWidth
											multiline
											minRows={2}
											id={'order-note'}
											placeholder={t('For the courier, like a door code') as string}
											value={orderNote}
											onChange={(e) => setOrderNote(e.target.value.slice(0, 500))}
										/>
									</Box>
									<Button variant="contained" className={'big-btn'} disabled={!summary} onClick={() => goHandler(2)}>
										{t('Continue to payment')}
									</Button>
								</Box>
							)}

							{index === step && index === 2 && (
								<Box className={'step-body'}>
									<PaymentOptions options={paymentOptions} value={paymentMethod} onChange={setPaymentMethod} />
									{!!summary?.pointsUsable && (
										<label className={'points-line'}>
											<span className={'text'}>
												<b>{t('Use {{n}} points', { n: summary.pointsUsable })}</b>
												<em>{t('100 points are worth {{amount}}', { amount: money(1) })}</em>
											</span>
											<Switch checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />
										</label>
									)}
									<Button
										variant="contained"
										className={'big-btn'}
										disabled={placing || loading || !summary || hasProblem || !!error || !paymentMethod}
										onClick={placeOrderHandler}
									>
										{placing
											? t('One moment')
											: paymentMethod === PaymentMethod.CARD
												? t('Pay {{amount}} by card', { amount: money(summary?.total ?? 0) })
												: t('Place order for {{amount}}', { amount: money(summary?.total ?? 0) })}
									</Button>
									{paymentMethod && (
										<p className={'choice-note'}>
											{paymentMethod === PaymentMethod.CARD
												? t('Your order counts as placed once the payment is confirmed.')
												: t('Payment: {{method}}', { method: t(paymentLabel(paymentMethod)) })}
										</p>
									)}
								</Box>
							)}
						</Box>
					))}
				</Box>

				<Box className={'cart-side'} component={'aside'}>
					<h2>{t('Your order')}</h2>
					<Box className={'summary-items'}>
						{(summary?.lines ?? []).map((line) => (
							<Box key={cartItemKey(line)} className={`summary-item ${line.available ? '' : 'problem'}`}>
								<span className={'photo'}>
									<AppImage src={line.itemImage} alt={''} sizes={'64px'} />
								</span>
								<Box className={'info'}>
									<p>{line.itemTitle}</p>
									<span>
										{[...line.itemOptions.map((ele) => ele.optionValue), `x ${line.itemQuantity}`].join(' / ')}
									</span>
									{line.problem && <span className={'problem-text'}>{t(line.problem)}</span>}
								</Box>
								<strong>{money(line.itemPrice * line.itemQuantity)}</strong>
							</Box>
						))}
					</Box>
					<CouponBox
						couponCode={couponCode}
						discount={summary?.discount}
						message={couponMessage}
						setMessage={setCouponMessage}
					/>
					{error ? (
						<p className={'problem-text'}>
							{t('We could not check the prices.')}{' '}
							<button type="button" onClick={() => refetch()}>
								{t('Try again')}
							</button>
						</p>
					) : (
						<CartTotals summary={summary} loading={loading} />
					)}
					{hasProblem && (
						<p className={'problem-text'}>
							{t('Some items changed.')} <Link href={'/cart'}>{t('Check your cart')}</Link>
						</p>
					)}
				</Box>
			</Box>
		</Stack>
	);
};

const plainAddress = (value: OrderAddress): OrderAddress => {
	const { __typename, ...rest } = value as T;
	return { ...emptyAddress, ...rest };
};

export default withLayoutBasic(Checkout);
