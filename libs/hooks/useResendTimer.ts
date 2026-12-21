import { useCallback, useEffect, useState } from 'react';
import { CODE_RESEND_SECONDS } from '../config';

/** counts down the seconds until "Resend Code" can be pressed again **/
const useResendTimer = (startSeconds: number = 0) => {
	const [seconds, setSeconds] = useState<number>(startSeconds);

	useEffect(() => {
		if (seconds <= 0) return;
		const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
		return () => clearTimeout(timer);
	}, [seconds]);

	const restart = useCallback(() => setSeconds(CODE_RESEND_SECONDS), []);

	return { seconds, canResend: seconds <= 0, restart };
};

export default useResendTimer;
