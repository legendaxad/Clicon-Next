import React from 'react';
import { cutouts } from '../../../cutouts';
import AppImage from '../../common/AppImage';

interface CutoutProps {
	sku: string;
	/** the product's own photo, for products without a cut-out **/
	photo?: string;
	alt?: string;
	sizes: string;
	priority?: boolean;
	className?: string;
	draggable?: boolean;
}

/** a product without its white background, ready for any color **/
const Cutout = ({ sku, photo, alt = '', priority, ...props }: CutoutProps) => {
	const cutout = cutouts[sku];
	return (
		<AppImage
			src={cutout ? `/img/designs/cut/${cutout.file}.webp` : photo}
			alt={alt}
			width={cutout?.width ?? 1200}
			height={cutout?.height ?? 1200}
			priority={priority}
			{...props}
		/>
	);
};

export default Cutout;
