const MAX_SIZE = 900;
const GRID = 3;

/**
 * Takes an image file, center-crops it to a square, then slices it into
 * a 3x3 grid of tile data URLs. Returns the tile URLs and a full-image URL.
 */
export async function sliceImage(
  file: File
): Promise<{ tiles: string[]; fullImageUrl: string }> {
  const img = await loadImage(file);
  return sliceFromImage(img);
}

/**
 * Load a puzzle from a URL (e.g. Vercel Blob URL).
 * Fetches the image, then runs the same crop/slice logic.
 */
export async function sliceImageFromUrl(
  imageUrl: string
): Promise<{ tiles: string[]; fullImageUrl: string }> {
  const img = await loadImageFromUrl(imageUrl);
  return sliceFromImage(img);
}

function sliceFromImage(
  img: HTMLImageElement
): { tiles: string[]; fullImageUrl: string } {
  const size = Math.min(img.width, img.height, MAX_SIZE);
  const cropX = (img.width - Math.min(img.width, img.height)) / 2;
  const cropY = (img.height - Math.min(img.width, img.height)) / 2;
  const cropSize = Math.min(img.width, img.height);

  const fullCanvas = document.createElement("canvas");
  fullCanvas.width = size;
  fullCanvas.height = size;
  const fullCtx = fullCanvas.getContext("2d")!;
  fullCtx.drawImage(img, cropX, cropY, cropSize, cropSize, 0, 0, size, size);

  const fullImageUrl = fullCanvas.toDataURL("image/jpeg", 0.9);

  const tileSize = size / GRID;
  const tiles: string[] = [];

  for (let i = 0; i < GRID * GRID; i++) {
    const row = Math.floor(i / GRID);
    const col = i % GRID;

    const tileCanvas = document.createElement("canvas");
    tileCanvas.width = tileSize;
    tileCanvas.height = tileSize;
    const tileCtx = tileCanvas.getContext("2d")!;

    tileCtx.drawImage(
      fullCanvas,
      col * tileSize,
      row * tileSize,
      tileSize,
      tileSize,
      0,
      0,
      tileSize,
      tileSize
    );

    tiles.push(tileCanvas.toDataURL("image/jpeg", 0.9));
  }

  return { tiles, fullImageUrl };
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
  });
}

function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image from URL"));
    img.src = url;
  });
}
