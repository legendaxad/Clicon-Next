import { useEffect, useState } from 'react';
import { MOBILE_MAX_WIDTH } from '../config';

type Device = 'desktop' | 'mobile';

/** phones always get the mobile tree, other screens get it once the window is narrower than the desktop layout **/
export const phoneAgent = /iPhone|iPod|Android.+Mobile|webOS|BlackBerry|IEMobile|Opera Mini/i;

/** remembered between pages, so only the very first page starts without knowing the device **/
let known: Device | undefined;

/** true once the browser told us; the server and the first render do not know it yet **/
export const isDeviceKnown = () => known !== undefined;

const useDeviceDetect = (): Device => {
	const [device, setDevice] = useState<Device>(() => known ?? 'desktop');

	useEffect(() => {
		const isPhone = phoneAgent.test(navigator.userAgent);
		const query = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
		const changeHandler = () => {
			known = isPhone || query.matches ? 'mobile' : 'desktop';
			setDevice(known);
		};
		changeHandler();
		query.addEventListener('change', changeHandler);
		return () => query.removeEventListener('change', changeHandler);
	}, []);

	return device;
};

export default useDeviceDetect;
