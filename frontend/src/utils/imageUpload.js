export function resizeImageToBase64(file, maxSize = 800) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = (event) => {
			const image = new Image();
			image.onload = () => {
				const canvas = document.createElement("canvas");
				let { width, height } = image;

				if (width > maxSize || height > maxSize) {
					if (width > height) {
						height = Math.round((height * maxSize) / width);
						width = maxSize;
					} else {
						width = Math.round((width * maxSize) / height);
						height = maxSize;
					}
				}

				canvas.width = width;
				canvas.height = height;
				canvas.getContext("2d").drawImage(image, 0, 0, width, height);
				resolve(canvas.toDataURL("image/jpeg", 0.8));
			};
			image.onerror = reject;
			image.src = event.target.result;
		};
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}
