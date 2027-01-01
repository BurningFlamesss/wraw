import {
	createElement,
	isValidElement,
	type ComponentType,
	type ReactNode,
} from "react";

export type BlockIconValue = ComponentType | ReactNode;

export function BlockIcon({ icon }: { icon: BlockIconValue }) {
	if (
		typeof icon === "function" ||
		(typeof icon === "object" &&
			icon !== null &&
			"$$typeof" in icon &&
			!isValidElement(icon))
	) {
		return createElement(icon as ComponentType);
	}

	return <>{icon}</>;
}
