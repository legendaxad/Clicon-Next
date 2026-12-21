import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, Checkbox, FormControlLabel, MenuItem, Stack, TextField } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { GET_CART_SUMMARY } from '../../apollo/user/query';
import { CREATE_ORDER } from '../../apollo/user/mutation';
import { cartVar, couponVar, userVar } from '../../apollo/store';
import { CartSummary, OrderAddress } from '../../libs/types/order/order';
import { CardInput } from '../../libs/types/order/order.input';
import { PaymentMethod } from '../../libs/enums/order.enum';
import { T } from '../../libs/types/common';
import { getImageUrl } from '../../libs/utils';
import { clearCart, toCartItems } from '../../libs/shop';
import { sweetErrorHandling, sweetMixinErrorAlert } from '../../libs/sweetAlert';
import { useMoney } from '../../libs/components/common/PriceTag';
import CartTotals from '../../libs/components/cart/CartTotals';
import PaymentOptions from '../../libs/components/order/PaymentOptions';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const countries = ['United States', 'South Korea', 'Uzbekistan', 'United Kingdom', 'Germany', 'Japan', 'Canada'];

const emptyAddress: OrderAddress = {
	firstName: '',
	lastName: '',
	companyName: '',
	address: '',
	country: 'United States',
	region: '',
	city: '',
	zipCode: '',
	email: '',
	phone: '',
};

/** 4242 4242 4242 4242 => "4242 4242 4242 4242" while typing **/
const formatCardNumber = (value: string) =>
	value
		.replace(/\D/g, '')
		.slice(0, 19)
		.replace(/(.{4})/g, '$1 ')
		.trim();
const formatExpiry = (value: string) => {
	const digits = value.replace(/\D/g, '').slice(0, 4);
	return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

/** screen 14 Checkout **/
const Checkout: NextPage = () => {
	const router = useRouter();
	const money = useMoney();
	const user = useReactiveVar(userVar);
	const cart = useReactiveVar(cartVar);
	const couponCode = useReactiveVar(couponVar);
	const [summary, setSummary] = useState<CartSummary | undefined>(undefined);
	const [address, setAddress] = useState<OrderAddress>(emptyAddress);
	const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CARD);
	const [card, setCard] = useState<CardInput>({ cardName: '', cardNumber: '', cardExpiry: '', cardCvc: '' });
	const [orderNote, setOrderNote] = useState<string>('');
	const [saveAddress, setSaveAddress] = useState<boolean>(true);
	const [placing, setPlacing] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [createOrder] = useMutation(CREATE_ORDER);
	const { loading, refetch: getCartSummaryRefetch } = useQuery(GET_CART_SUMMARY, {
		fetchPolicy: 'network-only',
		variables: { input: { items: toCartItems(cart), couponCode: couponCode || undefined } },
		skip: cart.length === 0,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setSummary(data?.getCartSummary),
	});

	/** LIFECYCLES **/
	useEffect(() => {
		// a saved address from the last order, otherwise the profile
		const saved = localStorage.getItem('checkoutAddress');
		if (saved) {
			setAddress({ ...emptyAddress, ...JSON.parse(saved) });
			return;
		}
		if (!user?._id) return;
		const [firstName, ...rest] = (user.memberFullName ?? '').split(' ');
		setAddress((prev) => ({
			...prev,
			firstName: firstName ?? '',
			lastName: rest.join(' '),
			email: user.memberEmail ?? '',
			phone: user.memberPhone ?? '',
		}));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [user?._id]);

	/** HANDLERS **/
	const addressHandler = (key: keyof OrderAddress, value: string) => setAddress({ ...address, [key]: value });

	const placeOrderHandler = async () => {
		const required: (keyof OrderAddress)[] = ['firstName', 'lastName', 'address', 'country', 'city', 'email', 'phone'];
		const missing = required.find((key) => !String(address[key] ?? '').trim());
		if (missing) {
			await sweetMixinErrorAlert('Please fill in all billing fields marked with *');
			return;
		}
		if (
			paymentMethod === PaymentMethod.CARD &&
			(!card.cardName || !card.cardNumber || !card.cardExpiry || !card.cardCvc)
		) {
			await sweetMixinErrorAlert('Please enter your card details');
			return;
		}

		try {
			setPlacing(true);
			const cleanAddress: T = { ...address };
			Object.keys(cleanAddress).forEach((key) => {
				cleanAddress[key] = String(cleanAddress[key] ?? '').trim();
				if (!cleanAddress[key]) delete cleanAddress[key];
			});
			const result = await createOrder({
				variables: {
					input: {
						items: toCartItems(cart),
						couponCode: couponCode || undefined,
						paymentMethod: paymentMethod,
						card: paymentMethod === PaymentMethod.CARD ? card : undefined,
						orderAddress: cleanAddress,
						orderNote: orderNote.trim() || undefined,
					},
				},
			});
			const groupCode = result?.data?.createOrder?.orderGroupCode;
			if (saveAddress) localStorage.setItem('checkoutAddress', JSON.stringify(address));
			else localStorage.removeItem('checkoutAddress');
			clearCart();
			await router.push(`/checkout/success?group=${groupCode}`);
		} catch (err: any) {
			setPlacing(false);
			await getCartSummaryRefetch();
			await sweetErrorHandling(err?.graphQLErrors?.[0] ?? err);
		}
	};

	if (!user?._id) {
		return (
			<Stack className={'cart-page'}>
				<Stack className={'container'}>
					<Box className={'panel-box empty-box'}>
						<LockOutlinedIcon className={'big-icon'} />
						<h3>Sign in to check out</h3>
						<p>Your cart is saved. Sign in or create an account and you will come right back here.</p>
						<Link href={'/account/join?referrer=/checkout'}>
							<Button variant="contained" endIcon={<ArrowForwardRoundedIcon />}>
								SIGN IN
							</Button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	if (cart.length === 0) {
		return (
			<Stack className={'cart-page'}>
				<Stack className={'container'}>
					<Box className={'panel-box empty-box'}>
						<img src="/img/icons/empty.svg" alt="" />
						<h3>Nothing to check out</h3>
						<p>Your cart is empty.</p>
						<Link href={'/shop'}>
							<Button variant="contained">GO TO SHOP</Button>
						</Link>
					</Box>
				</Stack>
			</Stack>
		);
	}

	const field = (key: keyof OrderAddress, label: string, required: boolean = true, props: T = {}) => (
		<Box className={'field'} {...(props.box ?? {})}>
			<label>
				{label} {!required && <span className={'optional'}>(Optional)</span>}
			</label>
			<TextField
				fullWidth
				size="small"
				value={address[key] ?? ''}
				onChange={(e) => addressHandler(key, e.target.value)}
				inputProps={{ 'aria-label': label }}
				{...(props.input ?? {})}
			/>
		</Box>
	);

	return (
		<Stack className={'checkout-page'}>
			<Stack className={'container'}>
				<Stack className={'checkout-main'}>
					<Box className={'section'}>
						<h3>Billing Information</h3>
						<Box className={'grid'}>
							<Box className={'field-row name'}>
								{field('firstName', 'First name')}
								{field('lastName', 'Last name')}
								{field('companyName', 'Company Name', false)}
							</Box>
							{field('address', 'Address')}
							<Box className={'field-row four'}>
								<Box className={'field'}>
									<label>Country</label>
									<TextField
										select
										fullWidth
										size="small"
										value={address.country}
										onChange={(e) => addressHandler('country', e.target.value)}
									>
										{countries.map((country) => (
											<MenuItem key={country} value={country}>
												{country}
											</MenuItem>
										))}
									</TextField>
								</Box>
								{field('region', 'Region/State', false)}
								{field('city', 'City')}
								{field('zipCode', 'Zip Code', false)}
							</Box>
							<Box className={'field-row two'}>
								{field('email', 'Email', true, { input: { type: 'email' } })}
								{field('phone', 'Phone Number')}
							</Box>
							<FormControlLabel
								control={<Checkbox checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />}
								label="Save this address for my next order"
							/>
						</Box>
					</Box>

					<Box className={'section boxed'}>
						<h3>Payment Option</h3>
						<PaymentOptions value={paymentMethod} onChange={setPaymentMethod} />
						{paymentMethod === PaymentMethod.CARD && (
							<Box className={'card-fields'}>
								<Box className={'field'}>
									<label>Name on Card</label>
									<TextField
										fullWidth
										size="small"
										value={card.cardName}
										onChange={(e) => setCard({ ...card, cardName: e.target.value })}
									/>
								</Box>
								<Box className={'field'}>
									<label>Card Number</label>
									<TextField
										fullWidth
										size="small"
										placeholder="4242 4242 4242 4242"
										value={card.cardNumber}
										onChange={(e) => setCard({ ...card, cardNumber: formatCardNumber(e.target.value) })}
										inputProps={{ inputMode: 'numeric', autoComplete: 'cc-number' }}
									/>
								</Box>
								<Box className={'field-row two'}>
									<Box className={'field'}>
										<label>Expire Date</label>
										<TextField
											fullWidth
											size="small"
											placeholder="MM/YY"
											value={card.cardExpiry}
											onChange={(e) => setCard({ ...card, cardExpiry: formatExpiry(e.target.value) })}
											inputProps={{ inputMode: 'numeric', autoComplete: 'cc-exp' }}
										/>
									</Box>
									<Box className={'field'}>
										<label>CVC</label>
										<TextField
											fullWidth
											size="small"
											value={card.cardCvc}
											onChange={(e) => setCard({ ...card, cardCvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
											inputProps={{ inputMode: 'numeric', autoComplete: 'cc-csc' }}
										/>
									</Box>
								</Box>
								<p className={'test-note'}>
									This store uses a simulated payment. Use 4242 4242 4242 4242 with any future date. 4000 0000 0000 0002
									is always declined.
								</p>
							</Box>
						)}
						{paymentMethod !== PaymentMethod.CARD && paymentMethod !== PaymentMethod.CASH && (
							<p className={'test-note'}>Simulated payment: the order is marked as paid right away.</p>
						)}
					</Box>

					<Box className={'section'}>
						<h3>Additional Information</h3>
						<Box className={'field'}>
							<label>
								Order Notes <span className={'optional'}>(Optional)</span>
							</label>
							<TextField
								fullWidth
								multiline
								minRows={4}
								placeholder="Notes about your order, e.g. special notes for delivery"
								value={orderNote}
								onChange={(e) => setOrderNote(e.target.value.slice(0, 500))}
							/>
						</Box>
					</Box>
				</Stack>

				<Box className={'panel-box side-box checkout-side'}>
					<h3>Order Summary</h3>
					<Box className={'summary-items'}>
						{(summary?.lines ?? []).map((line, index) => (
							<Box key={index} className={`summary-item ${line.available ? '' : 'problem'}`}>
								<img src={getImageUrl(line.itemImage)} alt={line.itemTitle} />
								<Box className={'info'}>
									<p>{line.itemTitle}</p>
									<span>
										{line.itemQuantity} x <strong>{money(line.itemPrice)}</strong>
									</span>
									{line.problem && <span className={'problem-text'}>{line.problem}</span>}
								</Box>
							</Box>
						))}
					</Box>
					<CartTotals summary={summary}>
						<Button
							variant="contained"
							fullWidth
							className={'proceed-btn'}
							endIcon={<ArrowForwardRoundedIcon />}
							disabled={placing || loading || !summary || summary.lines.some((ele) => !ele.available)}
							onClick={placeOrderHandler}
						>
							{placing ? 'PLACING ORDER...' : 'PLACE ORDER'}
						</Button>
						{summary?.lines.some((ele) => !ele.available) && (
							<p className={'problem-text'}>
								Some items changed. <Link href={'/cart'}>Check your cart</Link>.
							</p>
						)}
					</CartTotals>
				</Box>
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(Checkout);
