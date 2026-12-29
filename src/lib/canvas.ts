export const adjustScreen = (
	zoom: number,
	coordinate: number,
	offset: number,
) => {
	return zoom * coordinate + offset;
};
