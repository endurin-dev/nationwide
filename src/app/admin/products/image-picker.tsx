"use client";

import { useEffect, useRef, useState } from "react";

type ExistingImage = { id: string; url: string };
type GalleryItem =
  | { kind: "existing"; image: ExistingImage }
  | { kind: "new"; key: number; file: File };

export function ImagePicker({ existingImages = [] }: { existingImages?: ExistingImage[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const nextKey = useRef(0);
  const [files, setFiles] = useState<File[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>(() => existingImages.map(image => ({ kind: "existing", image })));
  const [previews, setPreviews] = useState<Record<number, string>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = new Map<number, string>();
    gallery.forEach(item => {
      if (item.kind === "new") urls.set(item.key, URL.createObjectURL(item.file));
    });
    setPreviews(Object.fromEntries(urls));
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [gallery]);

  function updateGallery(nextGallery: GalleryItem[]) {
    const nextFiles = nextGallery.flatMap(item => item.kind === "new" ? [item.file] : []);
    const input = inputRef.current;
    if (input) {
      const transfer = new DataTransfer();
      nextFiles.forEach(file => transfer.items.add(file));
      input.files = transfer.files;
    }
    setFiles(nextFiles);
    setGallery(nextGallery);
  }

  function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= gallery.length) return;
    const nextGallery = [...gallery];
    [nextGallery[index], nextGallery[target]] = [nextGallery[target], nextGallery[index]];
    updateGallery(nextGallery);
  }

  const imageOrder = gallery.map(item => item.kind === "existing"
    ? `existing:${item.image.id}`
    : `file:${files.indexOf(item.file)}`);

  return (
    <div className="field product-gallery-picker">
      <label htmlFor="product-images">Product image gallery</label>
      <input type="hidden" name="galleryOrder" value={JSON.stringify(imageOrder)} />
      <input
        ref={inputRef}
        id="product-images"
        name="images"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        onChange={event => {
          const selected = Array.from(event.currentTarget.files || []);
          if (gallery.length + selected.length > 10) {
            setError(`A product can have up to 10 images. ${Math.max(0, 10 - gallery.length)} more can be added.`);
            if (inputRef.current) {
              const transfer = new DataTransfer();
              files.forEach(file => transfer.items.add(file));
              inputRef.current.files = transfer.files;
            }
            return;
          }
          setError("");
          const additions = selected.map(file => ({ kind: "new" as const, key: nextKey.current++, file }));
          updateGallery([...gallery, ...additions]);
        }}
      />
      <small className="muted">
        Select multiple images at once, or add more later. Up to 10 images per product, 5 MB each; images are optimized to square WebP.
        Move an image to change priority; the first image is the main image.
      </small>
      {error && <small role="alert" style={{ color: "#b42318" }}>{error}</small>}
      {gallery.length > 0 && (
        <ol className="product-gallery-list">
          {gallery.map((item, index) => {
            const label = item.kind === "existing" ? item.image.id : item.file.name;
            const src = item.kind === "existing" ? item.image.url : previews[item.key];
            return (
              <li key={item.kind === "existing" ? item.image.id : `new-${item.key}`}>
                <img src={src} alt="" />
                <div className="product-gallery-item-details">
                  <b>{index === 0 ? "Main image" : `Priority ${index + 1}`}</b>
                  <span>{item.kind === "existing" ? "Current image" : item.file.name}</span>
                </div>
                <button type="button" className="secondary" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => moveItem(index, -1)}>↑</button>
                <button type="button" className="secondary" aria-label={`Move ${label} down`} disabled={index === gallery.length - 1} onClick={() => moveItem(index, 1)}>↓</button>
                <button type="button" className="danger" aria-label={`Remove ${label}`} onClick={() => updateGallery(gallery.filter((_, itemIndex) => itemIndex !== index))}>Remove</button>
              </li>
            );
          })}
        </ol>
      )}
      <span className="muted product-gallery-count">{gallery.length} / 10 images</span>
    </div>
  );
}
