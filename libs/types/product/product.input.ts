import { ProductLabel, ProductOptionGroup, ProductStatus } from '../../enums/product.enum';
import { Direction } from '../../enums/common.enum';

export interface ProductOptionInput {
	optionGroup: ProductOptionGroup;
	optionValue: string;
	optionHex?: string;
	optionPriceDelta?: number;
	optionStock?: number;
}

export interface ProductSpecInput {
	specName: string;
	specValue: string;
}

export interface ProductInput {
	productTitle: string;
	productSku: string;
	productBrand: string;
	productCategoryId: string;
	productPrice: number;
	productSalePrice?: number;
	productStock: number;
	productImages: string[];
	productDesc?: string;
	productSpecs?: ProductSpecInput[];
	productOptions?: ProductOptionInput[];
	productTags?: string[];
	productLabel?: ProductLabel | null;
	productDealEndsAt?: Date | string | null;
}

export interface PricesRange {
	start: number;
	end: number;
}

export interface PISearch {
	categoryId?: string;
	memberId?: string;
	/** exact products, used by the home hero **/
	skuList?: string[];
	brandList?: string[];
	tagList?: string[];
	labelList?: ProductLabel[];
	pricesRange?: PricesRange;
	minRating?: number;
	onSale?: boolean;
	inStock?: boolean;
	text?: string;
}

export interface ProductsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: PISearch;
}

interface SPISearch {
	productStatus?: ProductStatus;
	text?: string;
	lowStock?: boolean;
}

export interface SellerProductsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: SPISearch;
}

export interface OrdinaryInquiry {
	page: number;
	limit: number;
}

export interface AllProductsInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: {
		productStatus?: ProductStatus;
		memberId?: string;
		categoryId?: string;
		text?: string;
	};
}
