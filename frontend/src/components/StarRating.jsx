import React, { useState } from 'react';
import { Star } from 'lucide-react';

export const StarRating = ({ currentRating = 0, onRatingSubmit, readOnly = false }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          className={`focus:outline-none ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
          onClick={() => !readOnly && onRatingSubmit && onRatingSubmit(star)}
          onMouseEnter={() => !readOnly && setHover(star)}
          onMouseLeave={() => !readOnly && setHover(0)}
        >
          <Star
            className={`w-5 h-5 ${
              star <= (hover || currentRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
            } transition-colors duration-150`}
          />
        </button>
      ))}
    </div>
  );
};

export default StarRating;
