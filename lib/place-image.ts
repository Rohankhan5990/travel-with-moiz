/** srcSet for destination photos: scripts/optimize-images.mjs writes 640px and 1000px siblings for each. */
export function placeSrcSet(src: string) {
  const encoded = encodeURI(src).replace(/,/g, "%2C");
  const sized = (width: number) => `${encoded.replace(/\.webp$/, `-${width}.webp`)} ${width}w`;
  return `${sized(640)}, ${sized(1000)}, ${encoded} 1600w`;
}
