"use client";

import { useState } from "react";

export function ProductGallery({ images, productName }: { images: string[]; productName: string }) {
  const [selectedImage, setSelectedImage] = useState(images[0]);

  if (!images.length) return <div className="product-img" style={{ height: 360 }}>Product image</div>;

  return (
    <div>
      <div className="product-img product-main-image">
        <img src={selectedImage} alt={productName} />
      </div>
      {images.length > 1 && (
        <div className="store-detail-thumbnails">
          {images.map((image, index) => (
            <button
              type="button"
              key={image}
              onClick={() => setSelectedImage(image)}
              aria-label={`View ${productName} image ${index + 1}`}
              aria-pressed={selectedImage === image}
              style={{ padding: 3, border: selectedImage === image ? "2px solid #356b9a" : "2px solid transparent", background: "transparent" }}
            >
              <img src={image} alt="" style={{ width: 58, height: 58, objectFit: "cover", display: "block", borderRadius: 5 }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
