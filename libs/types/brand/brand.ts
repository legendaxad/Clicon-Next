import { BrandStatus } from '../../enums/brand.enum';

export interface Brand {
	/** null when products use this brand but nobody added a logo or text for it yet **/
	_id?: string | null;
	brandName: string;
	brandStatus: BrandStatus;
	brandLogo?: string;
	brandDesc?: string;
	brandFeatured: boolean;
	brandOrder: number;
	brandProducts: number;
}
