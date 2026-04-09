import { useState, useEffect } from "react";
import { monthImages } from "../../data/monthImages";

interface MonthImageProps {
  month: number;
}

export default function MonthImage({ month }: MonthImageProps) {
  const [src, setSrc] = useState(monthImages[month]);
  const [key, setKey] = useState(month);

  useEffect(() => {
    const nextSrc = monthImages[month];
    setSrc(nextSrc);
    setKey(month); // Re-mount triggers heroFadeIn animation
  }, [month]);

  return (
    <img
      key={key}
      src={src}
      alt={`Hero image for month ${month + 1}`}
      className="hero-image w-full h-full object-cover"
      onError={(e) => {
        // Fallback to picsum if Unsplash fails
        (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${month + 100}/800/500`;
      }}
      draggable={false}
    />
  );
}
