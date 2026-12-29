import { useEffect, useRef, useState } from 'react';

/** true once the element came near the screen, then it stays true **/
const useSeen = <T extends HTMLElement>(rootMargin = '0px 0px -12% 0px') => {
	const ref = useRef<T>(null);
	const [seen, setSeen] = useState<boolean>(false);

	useEffect(() => {
		const element = ref.current;
		if (!element) return;
		if (typeof IntersectionObserver === 'undefined') {
			setSeen(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((ele) => ele.isIntersecting)) return;
				setSeen(true);
				observer.disconnect();
			},
			{ rootMargin },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [rootMargin]);

	return { ref, seen };
};

export default useSeen;
