import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import StarRatingInput from "./StarRatingInput";
import { useAuth } from "../../context/useAuth";
import { resizeImageToBase64 } from "../../utils/imageUpload";

/**
 * Review submission form with star rating, comment, and photo upload.
 *
 * Props:
 * - onSubmit: ({ rating, comment, photos }) => void
 * - type: "food" | "restaurant" (for labels)
 */
function ReviewForm({ onSubmit, type = "food" }) {
	const { isAuthenticated } = useAuth();
	const [rating, setRating] = useState(0);
	const [comment, setComment] = useState("");
	const [photos, setPhotos] = useState([]);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [success, setSuccess] = useState(false);
	const [error, setError] = useState("");
	const fileInputRef = useRef(null);

	const handlePhotoAdd = async (e) => {
		const files = Array.from(e.target.files || []);
		if (files.length === 0) return;

		const remaining = 3 - photos.length;
		const toProcess = files.slice(0, remaining);

		try {
			const processed = await Promise.all(
				toProcess.map((file) => resizeImageToBase64(file, 800))
			);
			setPhotos((prev) => [...prev, ...processed]);
		} catch {
			setError("Failed to process one or more images.");
		}

		// Reset file input
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	const removePhoto = (index) => {
		setPhotos((prev) => prev.filter((_, i) => i !== index));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");

		if (rating === 0) {
			setError("Please select a star rating.");
			return;
		}

		setIsSubmitting(true);
		try {
			await onSubmit({ rating, comment: comment.trim(), photos });
			setRating(0);
			setComment("");
			setPhotos([]);
			setSuccess(true);
			setTimeout(() => setSuccess(false), 3000);
		} catch {
			setError("Failed to submit review.");
		} finally {
			setIsSubmitting(false);
		}
	};

	if (!isAuthenticated) {
		return (
			<div className="rounded-2xl border border-slate-200 bg-linear-to-br from-slate-50 to-white p-6 text-center">
				<div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-teal-50">
					<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f766e" strokeWidth="2">
						<path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
					</svg>
				</div>
				<p className="text-sm font-semibold text-slate-700">Log in to leave a review</p>
				<p className="mt-1 text-xs text-slate-500">Share your experience with others</p>
				<Link
					to="/login"
					className="mt-3 inline-block rounded-full bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800"
				>
					Log in
				</Link>
			</div>
		);
	}

	return (
		<form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
			<h4 className="text-base font-bold text-slate-800">Write a Review</h4>
			<p className="mt-1 text-xs text-slate-500">
				Rate this {type} and share your experience
			</p>

			{/* Star Rating */}
			<div className="mt-4">
				<label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
					Your Rating *
				</label>
				<StarRatingInput value={rating} onChange={setRating} size={28} />
			</div>

			{/* Comment */}
			<div className="mt-4">
				<label htmlFor="review-comment" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
					Your Review
				</label>
				<textarea
					id="review-comment"
					value={comment}
					onChange={(e) => setComment(e.target.value)}
					placeholder={`What did you think about this ${type}?`}
					rows={3}
					className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-teal-300 focus:ring-2 focus:ring-teal-100 resize-none"
				/>
			</div>

			{/* Photo Upload */}
			<div className="mt-4">
				<label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
					Photos ({photos.length}/3)
				</label>
				<div className="flex flex-wrap gap-3">
					{photos.map((photo, index) => (
						<div key={index} className="review-photo-thumb group">
							<img src={photo} alt={`Review photo ${index + 1}`} className="h-20 w-20 rounded-xl object-cover border border-slate-200" />
							<button
								type="button"
								onClick={() => removePhoto(index)}
								className="review-photo-remove"
								aria-label="Remove photo"
							>
								✕
							</button>
						</div>
					))}
					{photos.length < 3 && (
						<button
							type="button"
							onClick={() => fileInputRef.current?.click()}
							className="grid h-20 w-20 place-items-center rounded-xl border-2 border-dashed border-slate-200 text-slate-400 transition hover:border-teal-300 hover:text-teal-600 hover:bg-teal-50"
						>
							<div className="text-center">
								<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto">
									<path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
								</svg>
								<span className="text-[10px] font-semibold mt-0.5 block">Add</span>
							</div>
						</button>
					)}
				</div>
				<input
					ref={fileInputRef}
					type="file"
					accept="image/*"
					multiple
					onChange={handlePhotoAdd}
					className="hidden"
				/>
			</div>

			{/* Messages */}
			{error && <p className="mt-3 text-sm text-red-600">{error}</p>}
			{success && (
				<p className="mt-3 text-sm font-semibold text-green-700 flex items-center gap-1">
					<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
						<path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
					</svg>
					Review submitted successfully!
				</p>
			)}

			{/* Submit */}
			<button
				type="submit"
				disabled={isSubmitting || rating === 0}
				className="mt-4 w-full rounded-full bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:opacity-50 disabled:cursor-not-allowed"
			>
				{isSubmitting ? "Submitting..." : "Submit Review"}
			</button>
		</form>
	);
}

export default ReviewForm;
