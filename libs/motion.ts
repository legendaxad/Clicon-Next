/** small motion helpers for the store: fly to cart and reduced motion check **/

export const prefersReducedMotion = (): boolean => {
	if (typeof window === 'undefined') return true;
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/** clones the product image and flies it into the header cart icon, returns false when it could not fly **/
export const flyToCart = (source?: Element | null): boolean => {
	if (typeof window === 'undefined' || !source || prefersReducedMotion()) return false;
	const image: HTMLImageElement | null =
		source.tagName === 'IMG' ? (source as HTMLImageElement) : source.querySelector('img');
	const target = document.querySelector('.main-bar .cart-badge') as HTMLElement | null;
	if (!image || !target || !image.animate) return false;

	const from = image.getBoundingClientRect();
	const to = target.getBoundingClientRect();
	if (!from.width || !to.width) return false;

	const size = Math.min(from.width, from.height, 160);
	const clone = image.cloneNode(true) as HTMLImageElement;
	clone.className = 'fly-to-cart';
	Object.assign(clone.style, {
		left: `${from.left + from.width / 2 - size / 2}px`,
		top: `${from.top + from.height / 2 - size / 2}px`,
		width: `${size}px`,
		height: `${size}px`,
	});
	document.body.appendChild(clone);

	const dx = to.left + to.width / 2 - (from.left + from.width / 2);
	const dy = to.top + to.height / 2 - (from.top + from.height / 2);
	const animation = clone.animate(
		[
			{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
			{ transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 80}px) scale(0.6)`, opacity: 0.9, offset: 0.55 },
			{ transform: `translate(${dx}px, ${dy}px) scale(0.12)`, opacity: 0.3 },
		],
		{ duration: 750, easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
	);
	animation.onfinish = () => {
		clone.remove();
		target.classList.remove('bump');
		void target.offsetWidth; // restart the bump animation
		target.classList.add('bump');
	};
	return true;
};
