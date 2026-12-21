import { CategoryStatus } from '../../enums/category.enum';

export interface Category {
	_id: string;
	categoryName: string;
	categorySlug: string;
	categoryStatus: CategoryStatus;
	categoryImage: string;
	categoryDesc?: string;
	categoryParentId?: string;
	categoryOrder: number;
	categoryProducts: number;
	createdAt: Date;
	updatedAt: Date;
}
