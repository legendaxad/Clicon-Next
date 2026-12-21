import { useSubscription } from '@apollo/client';
import { PRODUCT_STOCK_CHANGED } from '../../../apollo/user/subscription';

/** renders nothing: calls onChange when someone else buys (or the seller restocks) this product **/
const LiveStockWatch = ({ productId, onChange }: { productId: string; onChange: () => void }) => {
	useSubscription(PRODUCT_STOCK_CHANGED, {
		variables: { input: productId },
		onData: () => onChange(),
	});
	return null;
};

export default LiveStockWatch;
