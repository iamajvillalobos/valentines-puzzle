const WIDTH = 1080;
const HEIGHT = 1350;
const BOARD_SIZE = 840;
const BOARD_X = (WIDTH - BOARD_SIZE) / 2;
const BOARD_Y = 160;
const TILE_GAP = 6;
const GRID = 3;
const TILE_SIZE = (BOARD_SIZE - (GRID + 1) * TILE_GAP) / GRID;

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  const x = cx - size / 2;
  const y = cy - size / 2;
  const w = size;
  const h = size;
  const topY = y + h * 0.35;
  ctx.moveTo(x + w / 2, y + h);
  ctx.bezierCurveTo(x, topY, x, y, x + w / 4, y);
  ctx.bezierCurveTo(x + w / 2, y, x + w / 2, topY, x + w / 2, topY);
  ctx.bezierCurveTo(x + w / 2, topY, x + w / 2, y, x + (3 * w) / 4, y);
  ctx.bezierCurveTo(x + w, y, x + w, topY, x + w / 2, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export async function generateChallengeImage(
  tileImages: string[],
  tiles: number[]
): Promise<Blob> {
  // Ensure fonts are loaded
  await Promise.all([
    document.fonts.load('600 44px "Playfair Display"'),
    document.fonts.load('italic 400 28px "Playfair Display"'),
    document.fonts.load('500 24px "DM Sans"'),
    document.fonts.load('700 22px "DM Sans"'),
  ]);

  // Load all tile images in parallel
  const images = await Promise.all(
    tileImages.map(
      (src) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        })
    )
  );

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;

  // Cream background
  ctx.fillStyle = "#fdf6f0";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // "Can you solve this?" header
  ctx.font = '600 44px "Playfair Display", Georgia, serif';
  ctx.fillStyle = "#4a1a2e";
  ctx.textAlign = "center";
  ctx.fillText("Can you solve this?", WIDTH / 2, 110);

  // Dark frame border around board area
  const frameInset = 8;
  ctx.fillStyle = "#4a1a2e";
  ctx.beginPath();
  ctx.roundRect(
    BOARD_X - frameInset,
    BOARD_Y - frameInset,
    BOARD_SIZE + frameInset * 2,
    BOARD_SIZE + frameInset * 2,
    12
  );
  ctx.fill();

  // Board background (blush)
  ctx.fillStyle = "#e8b4b8";
  ctx.beginPath();
  ctx.roundRect(BOARD_X, BOARD_Y, BOARD_SIZE, BOARD_SIZE, 6);
  ctx.fill();

  // Draw scrambled tiles
  for (let pos = 0; pos < GRID * GRID; pos++) {
    const tileId = tiles[pos];
    const row = Math.floor(pos / GRID);
    const col = pos % GRID;
    const x = BOARD_X + TILE_GAP + col * (TILE_SIZE + TILE_GAP);
    const y = BOARD_Y + TILE_GAP + row * (TILE_SIZE + TILE_GAP);

    if (tileId === 8) {
      // Empty tile — blush background
      ctx.fillStyle = "#e8b4b8";
      ctx.beginPath();
      ctx.roundRect(x, y, TILE_SIZE, TILE_SIZE, 4);
      ctx.fill();
      continue;
    }

    // Draw tile image
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, TILE_SIZE, TILE_SIZE, 4);
    ctx.clip();
    ctx.drawImage(images[tileId], x, y, TILE_SIZE, TILE_SIZE);
    ctx.restore();

    // Number badge in top-left corner
    const badgeR = 18;
    const badgeX = x + 16 + badgeR;
    const badgeY = y + 16 + badgeR;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(74, 26, 46, 0.65)";
    ctx.fill();
    ctx.font = '700 22px "DM Sans", system-ui, sans-serif';
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(tileId + 1), badgeX, badgeY + 1);
  }

  // Reset text baseline
  ctx.textBaseline = "alphabetic";

  // Hearts decoration
  const heartsY = BOARD_Y + BOARD_SIZE + 55;
  drawHeart(ctx, WIDTH / 2 - 40, heartsY, 18, "#c4767a");
  drawHeart(ctx, WIDTH / 2, heartsY, 18, "#b8956a");
  drawHeart(ctx, WIDTH / 2 + 40, heartsY, 18, "#c4767a");

  // Gold gradient divider
  const dividerY = heartsY + 28;
  const grad = ctx.createLinearGradient(WIDTH / 2 - 200, 0, WIDTH / 2 + 200, 0);
  grad.addColorStop(0, "transparent");
  grad.addColorStop(0.5, "#b8956a");
  grad.addColorStop(1, "transparent");
  ctx.strokeStyle = grad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2 - 200, dividerY);
  ctx.lineTo(WIDTH / 2 + 200, dividerY);
  ctx.stroke();

  // "Send one to your love" CTA
  const ctaY = dividerY + 48;
  ctx.font = 'italic 400 28px "Playfair Display", Georgia, serif';
  ctx.fillStyle = "#c4767a";
  ctx.textAlign = "center";
  ctx.fillText("Send one to your love", WIDTH / 2, ctaY);

  // URL branding
  const urlY = ctaY + 40;
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = "rgba(196, 118, 122, 0.55)";
  ctx.textAlign = "center";
  ctx.fillText("hearts.arqen.dev", WIDTH / 2, urlY);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Canvas toBlob failed"));
      },
      "image/png"
    );
  });
}
