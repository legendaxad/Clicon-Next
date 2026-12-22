import { useEffect, useState } from 'react';
import { MOBILE_MAX_WIDTH } from '../config';

/** phones always get the mobile tree, other screens get it once the window is narrower than the desktop layout **/
const phoneAgent = /iPhone|iPod|Android.+Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i;

const useDeviceDetect = (): string => {
	const [device, setDevice] = useState('desktop');

	useEffect(() => {
		const isPhone = phoneAgent.test(navigator.userAgent);
		const query = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
		const changeHandler = () => setDevice(isPhone || query.matches ? 'mobile' : 'desktop');
		changeHandler();
		query.addEventListener('change', changeHandler);
		return () => query.removeEventListener('change', changeHandler);
	}, []);

	return device;
};

export default useDeviceDetect;
