import { useEffect, useState } from 'react';
import { useMutation, useQuery, useReactiveVar, useSubscription } from '@apollo/client';
import { GET_STORE_FOLLOW } from '../../apollo/user/query';
import { SUBSCRIBE, UNSUBSCRIBE } from '../../apollo/user/mutation';
import { STORE_FOLLOWERS_CHANGED } from '../../apollo/user/subscription';
import { userVar } from '../../apollo/store';
import { Message } from '../enums/common.enum';
import { T } from '../types/common';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../sweetAlert';

/** follow state of a store: current count (live), whether I follow it, and the toggle **/
const useStoreFollow = (storeId: string, initialFollowers: number = 0) => {
	const user = useReactiveVar(userVar);
	const [followers, setFollowers] = useState<number>(initialFollowers);
	const [followed, setFollowed] = useState<boolean>(false);
	const [busy, setBusy] = useState<boolean>(false);
	const isMine = !!user?._id && user._id === storeId;

	/** APOLLO REQUESTS **/
	const [subscribe] = useMutation(SUBSCRIBE);
	const [unsubscribe] = useMutation(UNSUBSCRIBE);

	const { data } = useQuery(GET_STORE_FOLLOW, {
		fetchPolicy: 'cache-and-network',
		variables: { input: storeId },
		skip: !storeId,
	});

	useSubscription(STORE_FOLLOWERS_CHANGED, {
		variables: { input: storeId },
		skip: !storeId,
		onData: ({ data: event }: T) => {
			const store = event?.data?.storeFollowersChanged;
			if (store) setFollowers(store.memberFollowers);
		},
	});

	/** LIFECYCLES **/
	useEffect(() => {
		const store = data?.getMember;
		if (!store) return;
		setFollowers(store.memberFollowers);
		setFollowed(!!store.meFollowed?.[0]?.myFollowing);
	}, [data, user?._id]);

	useEffect(() => {
		if (!user?._id) setFollowed(false);
	}, [user?._id]);

	/** HANDLERS **/
	const toggleFollowHandler = async () => {
		try {
			if (!storeId || busy) return;
			if (!user?._id) throw new Error(Message.NOT_AUTHENTICATED);
			setBusy(true);

			const result = followed
				? (await unsubscribe({ variables: { input: storeId } })).data?.unsubscribe
				: (await subscribe({ variables: { input: storeId } })).data?.subscribe;
			setFollowers(result.memberFollowers);
			setFollowed(!!result.meFollowed?.[0]?.myFollowing);
			await sweetTopSmallSuccessAlert(followed ? 'Unfollowed' : 'Following', 800);
		} catch (err: any) {
			console.log('ERROR, toggleFollowHandler:', err.message);
			sweetMixinErrorAlert(err.message).then();
		} finally {
			setBusy(false);
		}
	};

	return { followers, followed, busy, isMine, toggleFollowHandler };
};

export default useStoreFollow;
