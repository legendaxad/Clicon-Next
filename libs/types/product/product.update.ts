import { ProductStatus } from '../../enums/product.enum';
import { ProductInput } from './product.input';

export interface ProductUpdate extends Partial<ProductInput> {
	_id: string;
	productStatus?: ProductStatus;
}
