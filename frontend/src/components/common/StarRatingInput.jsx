import { useState } from "react";

/**
 * Interactive star rating component.
 *
 * Props:
 * - value: number (current rating 0-5)
 * - onChange: (rating: number) => void (omit for read-only)
 * - size: number (default 20)
 * - readOnly: boolean
 * - showLabel: boolean (show numeric label next to stars)
 */
function StarRatingInput({ value = 0, onChange, size = 20, readOnly = false, showLabel = false }) {
	const [hoverValue, setHoverValue] = useState(0);

	const displayValue = hoverValue || value;

	return (
		<div className="star-rating-container">
			<div
				className="star-rating-stars"
				onMouseLeave={() => !readOnly && setHoverValue(0)}
			>
				{[1, 2, 3, 4, 5].map((star) => (
					<button
						key={star}
						type="button"
						disabled={readOnly}
						onClick={() => onChange?.(star)}
						onMouseEnter={() => !readOnly && setHoverValue(star)}
						className={`star-rating-btn ${readOnly ? "star-rating-readonly" : ""}`}
						aria-label={`${star} star${star > 1 ? "s" : ""}`}
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							width={size}
							height={size}
							viewBox="0 0 24 24"
							fill={star <= displayValue ? "#f59e0b" : "none"}
							stroke={star <= displayValue ? "#f59e0b" : "#cbd5e1"}
							strokeWidth="1.5"
							className="star-rating-icon"
							style={{
								transition: "all 0.15s ease",
								transform: star <= displayValue ? "scale(1.1)" : "scale(1)",
								filter: star <= displayValue ? "drop-shadow(0 1px 2px rgba(245, 158, 11, 0.3))" : "none"
							}}
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
							/>
						</svg>
					</button>
				))}
			</div>
			{showLabel && value > 0 && (
				<span className="ml-2 text-sm font-semibold text-amber-700">{value.toFixed(1)}</span>
			)}
		</div>
	);
}

export default StarRatingInput;
