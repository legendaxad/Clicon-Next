import React from 'react';
import Image, { ImageProps } from 'next/image';
import { getImageUrl } from '../../utils';

interface AppImageProps extends Omit<ImageProps, 'src' | 'width' | 'height' | 'alt'> {
	src?: string;
	alt?: string;
	width?: number;
	height?: number;
	fallback?: string;
}

/** next/image for store pictures: smaller webp files, lazy loading and a fixed shape so the page does not jump **/
const AppImage = ({ src, alt = '', width = 480, height = 480, fallback, priority, ...props }: AppImageProps) => {
	const url = getImageUrl(src, fallback);
	return (
		<Image
			src={url}
			alt={alt}
			width={width}
			height={height}
			unoptimized={url.endsWith('.svg')}
			preload={priority}
			fetchPriority={priority ? 'high' : undefined}
			{...props}
		/>
	);
};

export default AppImage;
