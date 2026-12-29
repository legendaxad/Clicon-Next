import { useQuery } from '@apollo/client';
import { GET_PRODUCT, GET_PRODUCT_REVIEWS } from '../../../../apollo/user/query';
import { Product } from '../../../types/product/product';
import { Review } from '../../../types/review/review';
import { Direction } from '../../../enums/common.enum';

/** the long text, the facts and the best review of a product, for a story about it **/
const useStory = (product?: Product) => {
	const { data } = useQuery(GET_PRODUCT, { variables: { input: product?._id }, skip: !product });
	const { data: reviewData } = useQuery(GET_PRODUCT_REVIEWS, {
		variables: {
			input: {
				page: 1,
				limit: 3,
				sort: 'reviewRating',
				direction: Direction.DESC,
				search: { productId: product?._id },
			},
		},
		skip: !product,
	});
	const full: Product | undefined = data?.getProduct;
	const review: Review | undefined = reviewData?.getProductReviews?.list?.[0];
	return { text: full?.productDesc ?? '', specs: full?.productSpecs ?? [], review };
};

export default useStory;
