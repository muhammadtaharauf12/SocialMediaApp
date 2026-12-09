
import { useEffect, useState } from "react";

export default function SafeImg({
  src,
  alt = "",
  className = "",
  fallback = "bg-[#c9c9cd]"
}) {
  const [bad, setBad] = useState(!src);

  useEffect(() => {
    setBad(!src);
  }, [src]);

  if (bad) {
    return (
      <div
        role="img"
        aria-label={alt || "Profile picture"}
        className={`${className} ${fallback}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setBad(true)}
    />
  );
}
