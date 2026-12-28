import { ProductLabel, ProductOptionGroup, ProductStatus } from '../../enums/product.enum';
import { Member } from '../member/member';
import { Category } from '../category/category';
import { MeLiked, TotalCounter } from '../common';

export interface ProductOption {
	optionGroup: ProductOptionGroup;
	optionValue: string;
	optionHex?: string;
	optionPriceDelta: number;
	optionStock: number;
}

export interface ProductSpec {
	specName: string;
	specValue: string;
}

export interface Product {
	_id: string;
	productStatus: ProductStatus;
	productTitle: string;
	productSlug: string;
	productSku: string;
	productBrand: string;
	productCategoryId: string;
	productPrice: number;
	productSalePrice?: number | null;
	productStock: number;
	productImages: string[];
	productDesc?: string;
	productSpecs: ProductSpec[];
	productOptions: ProductOption[];
	productTags: string[];
	productLabel?: ProductLabel | null;
	productDealEndsAt?: Date;
	productViews: number;
	productLikes: number;
	productSold: number;
	productReviews: number;
	productRating: number;
	productRank: number;
	memberId: string;
	deletedAt?: Date;
	createdAt: Date;
	updatedAt: Date;
	/** from aggregation **/
	memberData?: Member;
	categoryData?: Category;
	meLiked?: MeLiked[];
}

export interface Products {
	list: Product[];
	metaCounter: TotalCounter[];
}

export interface SearchSuggestion {
	_id: string;
	productTitle: string;
	productBrand: string;
	productImage?: string;
	productPrice: number;
	productSalePrice?: number | null;
}

export interface CurrencyRate {
	currencyCode: string;
	currencySymbol: string;
	currencyRate: number;
}

export interface FacetCount {
	key: string;
	name?: string;
	count: number;
}

export interface ProductFacets {
	categories: FacetCount[];
	brands: FacetCount[];
	tags: FacetCount[];
	/** key 4 = "4 stars and up" **/
	ratings: FacetCount[];
	minPrice: number;
	maxPrice: number;
	inStock: number;
	onSale: number;
}
