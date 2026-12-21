import { useMutation } from '@apollo/client';
import { LIKE_TARGET_PRODUCT } from '../../apollo/user/mutation';
import { T } from '../types/common';
import { Message } from '../enums/common.enum';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../sweetAlert';

/** same flow as nestar likePropertyHandler: check login, toggle, refetch the list on the page **/
const useLikeProduct = (refetch?: () => Promise<any> | void) => {
	const [likeTargetProduct] = useMutation(LIKE_TARGET_PRODUCT);

	return async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);

			const result = await likeTargetProduct({ variables: { input: id } });
			if (refetch) await refetch();
			const liked = result?.data?.likeTargetProduct?.meLiked?.[0]?.myFavorite;
			await sweetTopSmallSuccessAlert(liked ? 'Added to wishlist' : 'Removed from wishlist', 800);
		} catch (err: any) {
			console.log('ERROR, likeProductHandler:', err.message);
			sweetMixinErrorAlert(err.message).then();
		}
	};
};

export default useLikeProduct;
