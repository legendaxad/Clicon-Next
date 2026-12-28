import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import {
	Alert,
	Autocomplete,
	Box,
	Button,
	CircularProgress,
	IconButton,
	InputAdornment,
	MenuItem,
	Stack,
	TextField,
	Tooltip,
	Typography,
} from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { GET_BRANDS, GET_CATEGORIES, GET_PRODUCT_FACETS, GET_SELLER_PRODUCT } from '../../../../apollo/user/query';
import { CREATE_PRODUCT, IMAGES_UPLOADER, UPDATE_PRODUCT } from '../../../../apollo/user/mutation';
import { userVar } from '../../../../apollo/store';
import { Category } from '../../../types/category/category';
import { Brand } from '../../../types/brand/brand';
import { FacetCount } from '../../../types/product/product';
import { ProductInput, ProductOptionInput, ProductSpecInput } from '../../../types/product/product.input';
import { ProductLabel, ProductOptionGroup } from '../../../enums/product.enum';
import { MemberStatus } from '../../../enums/member.enum';
import { getImageUrl } from '../../../utils';
import { Messages } from '../../../config';
import { sweetErrorHandling, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';

const MAX_IMAGES = 10;
const validTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp'];

const emptyForm: ProductInput = {
	productTitle: '',
	productSku: '',
	productBrand: '',
	productCategoryId: '',
	productPrice: 0,
	productSalePrice: 0,
	productStock: 0,
	productImages: [],
	productDesc: '',
	productSpecs: [],
	productOptions: [],
	productTags: [],
	productLabel: null,
	productDealEndsAt: '',
};

/** datetime-local wants "YYYY-MM-DDTHH:mm" in local time **/
const toLocalInput = (value?: string | Date | null) => {
	if (!value) return '';
	const date = new Date(value);
	const offset = date.getTimezoneOffset() * 60000;
	return new Date(date.getTime() - offset).toISOString().slice(0, 16);
};

/** create and edit screen for /_seller/products/create and /_seller/products/edit?id= **/
const ProductEditor = ({ productId }: { productId?: string }) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [form, setForm] = useState<ProductInput>(emptyForm);
	const [dragging, setDragging] = useState<boolean>(false);
	const fileRef = useRef<HTMLInputElement>(null);
	const isEdit = !!productId;
	const pending = user?.memberStatus === MemberStatus.PENDING;

	/** APOLLO REQUESTS **/
	const { data: getCategoriesData } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = getCategoriesData?.getCategories ?? [];
	// names and tags the shop already uses, so one brand doesn't end up under two spellings
	const { data: brandsData } = useQuery(GET_BRANDS, { fetchPolicy: 'cache-first' });
	const { data: facetsData } = useQuery(GET_PRODUCT_FACETS, { fetchPolicy: 'cache-first', variables: { input: {} } });
	const { loading: productLoading, data: getSellerProductData } = useQuery(GET_SELLER_PRODUCT, {
		fetchPolicy: 'network-only',
		variables: { input: productId },
		skip: !productId,
	});
	const [createProduct, { loading: creating }] = useMutation(CREATE_PRODUCT);
	const [updateProduct, { loading: updating }] = useMutation(UPDATE_PRODUCT);
	const [imagesUploader, { loading: uploading }] = useMutation(IMAGES_UPLOADER);

	/** LIFECYCLES **/
	useEffect(() => {
		const product = getSellerProductData?.getSellerProduct;
		if (!product) return;
		setForm({
			productTitle: product.productTitle,
			productSku: product.productSku,
			productBrand: product.productBrand,
			productCategoryId: product.productCategoryId,
			productPrice: product.productPrice,
			productSalePrice: product.productSalePrice ?? 0,
			productStock: product.productStock,
			productImages: product.productImages,
			productDesc: product.productDesc ?? '',
			productSpecs: product.productSpecs.map(({ specName, specValue }: ProductSpecInput) => ({ specName, specValue })),
			productOptions: product.productOptions.map(({ __typename, ...rest }: any) => rest),
			productTags: product.productTags,
			productLabel: product.productLabel ?? null,
			productDealEndsAt: toLocalInput(product.productDealEndsAt),
		});
	}, [getSellerProductData]);

	/** HANDLERS **/
	const changeHandler = (name: keyof ProductInput, value: any) => {
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const uploadImagesHandler = async (fileList: FileList | null) => {
		try {
			const files = Array.from(fileList ?? []).filter((file) => validTypes.includes(file.type));
			if (!files.length) throw new Error(Messages.error5);
			const room = MAX_IMAGES - form.productImages.length;
			if (room < 1) throw new Error(t('You can add up to {{n}} images', { n: MAX_IMAGES }));

			const result = await imagesUploader({ variables: { files: files.slice(0, room), target: 'product' } });
			changeHandler('productImages', [...form.productImages, ...(result.data?.imagesUploader ?? [])]);
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	};

	const removeImageHandler = (index: number) => {
		changeHandler(
			'productImages',
			form.productImages.filter((ele, i) => i !== index),
		);
	};

	const makeCoverHandler = (index: number) => {
		const images = [...form.productImages];
		const [cover] = images.splice(index, 1);
		changeHandler('productImages', [cover, ...images]);
	};

	const optionChangeHandler = (index: number, name: keyof ProductOptionInput, value: any) => {
		const options = [...(form.productOptions ?? [])];
		options[index] = { ...options[index], [name]: value };
		changeHandler('productOptions', options);
	};

	const specChangeHandler = (index: number, name: keyof ProductSpecInput, value: string) => {
		const specs = [...(form.productSpecs ?? [])];
		specs[index] = { ...specs[index], [name]: value };
		changeHandler('productSpecs', specs);
	};

	const buildInput = (): ProductInput => {
		const input: ProductInput = {
			productTitle: form.productTitle.trim(),
			productSku: form.productSku.trim(),
			productBrand: form.productBrand.trim(),
			productCategoryId: form.productCategoryId,
			productPrice: Number(form.productPrice),
			productStock: parseInt(String(form.productStock), 10) || 0,
			productImages: form.productImages,
			productSpecs: (form.productSpecs ?? []).filter((ele) => ele.specName.trim() && ele.specValue.trim()),
			productOptions: (form.productOptions ?? [])
				.filter((ele) => ele.optionValue.trim())
				.map((ele) => ({
					optionGroup: ele.optionGroup,
					optionValue: ele.optionValue.trim(),
					optionHex: ele.optionGroup === ProductOptionGroup.COLOR ? ele.optionHex || '#E4E7E9' : undefined,
					optionPriceDelta: Number(ele.optionPriceDelta) || 0,
					optionStock: parseInt(String(ele.optionStock), 10) || 0,
				})),
			productTags: form.productTags,
			productLabel: form.productLabel || null,
		};
		if (form.productDesc?.trim()) input.productDesc = form.productDesc.trim();
		if (Number(form.productSalePrice) > 0) input.productSalePrice = Number(form.productSalePrice);
		if (form.productDealEndsAt) input.productDealEndsAt = new Date(form.productDealEndsAt as string).toISOString();
		return input;
	};

	const saveHandler = async () => {
		try {
			const input = buildInput();
			if (!input.productTitle || !input.productSku || !input.productBrand || !input.productCategoryId) {
				throw new Error('Title, SKU, brand and category are required');
			}
			if (!input.productImages.length) throw new Error('Add at least one image');
			if (input.productPrice <= 0) throw new Error('Price must be more than 0');

			if (isEdit) {
				const update: any = { ...input, _id: productId };
				// 0 tells the API to remove the sale price
				if (!input.productSalePrice) update.productSalePrice = 0;
				if (!update.productLabel) delete update.productLabel;
				await updateProduct({ variables: { input: update } });
				await sweetTopSmallSuccessAlert('Product saved');
			} else {
				if (!input.productLabel) delete input.productLabel;
				await createProduct({ variables: { input } });
				await sweetTopSmallSuccessAlert('Product is live in the store');
			}
			await router.push('/_seller/products');
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		}
	};

	if (isEdit && productLoading) {
		return (
			<Stack className={'panel-page center'}>
				<CircularProgress />
			</Stack>
		);
	}

	return (
		<Stack className={'panel-page product-editor'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{isEdit ? t('Edit product') : t('Add product')}</Typography>
					<span>{t('Prices are in USD. Buyers can switch the currency in the store.')}</span>
				</div>
				<Box className={'head-actions'}>
					<Button variant="outlined" onClick={() => router.push('/_seller/products')}>
						{t('Cancel')}
					</Button>
					<Button variant="contained" onClick={saveHandler} disabled={creating || updating || uploading || pending}>
						{isEdit ? t('Save changes') : t('Publish product')}
					</Button>
				</Box>
			</Box>

			{pending && (
				<Alert severity="warning" className={'panel-alert'}>
					{t(
						'Your store is waiting for super admin approval. You can prepare a product, but publishing is locked until then.',
					)}
				</Alert>
			)}

			<Box className={'editor-grid'}>
				<Stack className={'editor-main'}>
					<Stack className={'panel-card'}>
						<h3 className={'card-title'}>{t('Basic information')}</h3>
						<Box className={'form-grid'}>
							<TextField
								label={t('Product title')}
								value={form.productTitle}
								onChange={(e) => changeHandler('productTitle', e.target.value)}
								className={'full'}
								inputProps={{ maxLength: 150 }}
							/>
							<TextField
								label={t('SKU')}
								value={form.productSku}
								onChange={(e) => changeHandler('productSku', e.target.value)}
							/>
							<Autocomplete
								freeSolo
								options={(brandsData?.getBrands ?? []).map((ele: Brand) => ele.brandName)}
								value={form.productBrand}
								onInputChange={(e, value) => changeHandler('productBrand', value)}
								renderInput={(params) => <TextField {...params} label={t('Brand')} />}
							/>
							<TextField
								select
								label={t('Category')}
								value={form.productCategoryId}
								onChange={(e) => changeHandler('productCategoryId', e.target.value)}
							>
								{categories.map((category) => (
									<MenuItem key={category._id} value={category._id}>
										{t(category.categoryName)}
									</MenuItem>
								))}
							</TextField>
							<TextField
								select
								label={t('Label')}
								value={form.productLabel ?? ''}
								onChange={(e) => changeHandler('productLabel', e.target.value || null)}
							>
								<MenuItem value="">{t('None')}</MenuItem>
								{Object.values(ProductLabel).map((label) => (
									<MenuItem key={label} value={label}>
										{t(label.replace('_', ' '))}
									</MenuItem>
								))}
							</TextField>
							<Autocomplete
								multiple
								freeSolo
								options={(facetsData?.getProductFacets?.tags ?? []).map((ele: FacetCount) => ele.key)}
								value={form.productTags ?? []}
								onChange={(e, value) => changeHandler('productTags', (value as string[]).slice(0, 15))}
								renderInput={(params) => (
									<TextField {...params} label={t('Tags')} placeholder={t('Type and press Enter')} />
								)}
								className={'full'}
							/>
							<TextField
								label={t('Description')}
								value={form.productDesc}
								onChange={(e) => changeHandler('productDesc', e.target.value)}
								className={'full'}
								multiline
								minRows={5}
								inputProps={{ maxLength: 5000 }}
							/>
						</Box>
					</Stack>

					<Stack className={'panel-card'}>
						<h3 className={'card-title'}>{t('Images')}</h3>
						<span className={'card-hint'}>
							{t('The first image is the cover. Up to')} {MAX_IMAGES} {t('images, PNG, JPG or WEBP.')}
						</span>
						<Box
							className={`drop-zone ${dragging ? 'dragging' : ''}`}
							onDragOver={(e) => {
								e.preventDefault();
								setDragging(true);
							}}
							onDragLeave={() => setDragging(false)}
							onDrop={(e) => {
								e.preventDefault();
								setDragging(false);
								uploadImagesHandler(e.dataTransfer.files);
							}}
							onClick={() => fileRef.current?.click()}
						>
							{uploading ? <CircularProgress size={28} /> : <CloudUploadOutlinedIcon />}
							<p>{t('Drag images here or click to browse')}</p>
							<input
								ref={fileRef}
								type="file"
								hidden
								multiple
								accept="image/png, image/jpeg, image/jpg, image/webp"
								onChange={(e) => {
									uploadImagesHandler(e.target.files);
									e.target.value = '';
								}}
							/>
						</Box>
						<Box className={'image-list'}>
							{form.productImages.map((image, index) => (
								<Box key={image} className={`image-item ${index === 0 ? 'cover' : ''}`}>
									<img src={getImageUrl(image)} alt="" />
									<Box className={'image-actions'}>
										<Tooltip title={index === 0 ? t('Cover image') : t('Make cover')}>
											<IconButton size="small" onClick={() => makeCoverHandler(index)}>
												{index === 0 ? <StarRoundedIcon /> : <StarOutlineRoundedIcon />}
											</IconButton>
										</Tooltip>
										<Tooltip title={t('Remove')}>
											<IconButton size="small" onClick={() => removeImageHandler(index)}>
												<DeleteOutlineRoundedIcon />
											</IconButton>
										</Tooltip>
									</Box>
								</Box>
							))}
						</Box>
					</Stack>

					<Stack className={'panel-card'}>
						<Box className={'card-title-row'}>
							<div>
								<h3 className={'card-title'}>{t('Variants')}</h3>
								<span className={'card-hint'}>
									{t('Colour, size, memory or storage. Each choice adds its price change and has its own stock.')}
								</span>
							</div>
							<Button
								startIcon={<AddRoundedIcon />}
								onClick={() =>
									changeHandler('productOptions', [
										...(form.productOptions ?? []),
										{
											optionGroup: ProductOptionGroup.COLOR,
											optionValue: '',
											optionHex: '#191C1F',
											optionPriceDelta: 0,
											optionStock: 0,
										},
									])
								}
							>
								{t('Add variant')}
							</Button>
						</Box>
						{(form.productOptions ?? []).map((option, index) => (
							<Box key={index} className={'row-grid variant'}>
								<TextField
									select
									size="small"
									label={t('Type')}
									value={option.optionGroup}
									onChange={(e) => optionChangeHandler(index, 'optionGroup', e.target.value)}
								>
									{Object.values(ProductOptionGroup).map((group) => (
										<MenuItem key={group} value={group}>
											{group}
										</MenuItem>
									))}
								</TextField>
								<TextField
									size="small"
									label={t('Value')}
									placeholder={t('Black, 256GB, 55 inch')}
									value={option.optionValue}
									onChange={(e) => optionChangeHandler(index, 'optionValue', e.target.value)}
								/>
								{option.optionGroup === ProductOptionGroup.COLOR ? (
									<TextField
										size="small"
										label={t('Colour')}
										type="color"
										value={option.optionHex ?? '#191C1F'}
										onChange={(e) => optionChangeHandler(index, 'optionHex', e.target.value)}
									/>
								) : (
									<span />
								)}
								<TextField
									size="small"
									label={t('Price change')}
									type="number"
									value={option.optionPriceDelta}
									onChange={(e) => optionChangeHandler(index, 'optionPriceDelta', e.target.value)}
									InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
								/>
								<TextField
									size="small"
									label={t('Stock')}
									type="number"
									value={option.optionStock}
									onChange={(e) => optionChangeHandler(index, 'optionStock', e.target.value)}
								/>
								<IconButton
									onClick={() =>
										changeHandler(
											'productOptions',
											(form.productOptions ?? []).filter((ele, i) => i !== index),
										)
									}
								>
									<CloseRoundedIcon />
								</IconButton>
							</Box>
						))}
					</Stack>

					<Stack className={'panel-card'}>
						<Box className={'card-title-row'}>
							<h3 className={'card-title'}>{t('Specification')}</h3>
							<Button
								startIcon={<AddRoundedIcon />}
								onClick={() =>
									changeHandler('productSpecs', [...(form.productSpecs ?? []), { specName: '', specValue: '' }])
								}
							>
								{t('Add row')}
							</Button>
						</Box>
						{(form.productSpecs ?? []).map((spec, index) => (
							<Box key={index} className={'row-grid spec'}>
								<TextField
									size="small"
									label={t('Name')}
									placeholder={t('Display')}
									value={spec.specName}
									onChange={(e) => specChangeHandler(index, 'specName', e.target.value)}
								/>
								<TextField
									size="small"
									label={t('Value')}
									placeholder={t('6.1 inch OLED')}
									value={spec.specValue}
									onChange={(e) => specChangeHandler(index, 'specValue', e.target.value)}
								/>
								<IconButton
									onClick={() =>
										changeHandler(
											'productSpecs',
											(form.productSpecs ?? []).filter((ele, i) => i !== index),
										)
									}
								>
									<CloseRoundedIcon />
								</IconButton>
							</Box>
						))}
					</Stack>
				</Stack>

				<Stack className={'editor-side'}>
					<Stack className={'panel-card'}>
						<h3 className={'card-title'}>{t('Price and stock')}</h3>
						<TextField
							label={t('Regular price')}
							type="number"
							value={form.productPrice}
							onChange={(e) => changeHandler('productPrice', e.target.value)}
							InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
						/>
						<TextField
							label={t('Sale price')}
							type="number"
							value={form.productSalePrice}
							helperText={t('Leave 0 for no sale. Must be lower than the regular price.')}
							onChange={(e) => changeHandler('productSalePrice', e.target.value)}
							InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
						/>
						<TextField
							label={t('Stock')}
							type="number"
							value={form.productStock}
							onChange={(e) => changeHandler('productStock', e.target.value)}
						/>
						<TextField
							label={t('Deal ends at')}
							type="datetime-local"
							value={form.productDealEndsAt ?? ''}
							helperText={t('Shows the countdown in Best Deals.')}
							onChange={(e) => changeHandler('productDealEndsAt', e.target.value)}
							InputLabelProps={{ shrink: true }}
						/>
					</Stack>
					<Stack className={'panel-card preview-card'}>
						<h3 className={'card-title'}>{t('Preview')}</h3>
						<img src={getImageUrl(form.productImages[0], '/img/icons/empty.svg')} alt="" />
						<strong>{form.productTitle || t('Product title')}</strong>
						<Box className={'price-cell'}>
							{Number(form.productSalePrice) > 0 ? (
								<>
									<strong>${Number(form.productSalePrice).toLocaleString('en-US')}</strong>
									<del>${Number(form.productPrice).toLocaleString('en-US')}</del>
								</>
							) : (
								<strong>${Number(form.productPrice).toLocaleString('en-US')}</strong>
							)}
						</Box>
					</Stack>
				</Stack>
			</Box>
		</Stack>
	);
};

export default ProductEditor;
