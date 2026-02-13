const WIDTH = 1080;
const HEIGHT = 1350;
const PHOTO_SIZE = 900;
const PHOTO_X = (WIDTH - PHOTO_SIZE) / 2;
const PHOTO_Y = 60;
const PHOTO_RADIUS = 12;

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

export async function generateShareImage(
  fullImageUrl: string,
  moves: number
): Promise<Blob> {
  // Ensure fonts are loaded before drawing
  await Promise.all([
    document.fonts.load('600 40px "Playfair Display"'),
    document.fonts.load('italic 400 28px "Playfair Display"'),
    document.fonts.load('500 24px "DM Sans"'),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;

  // Background
  ctx.fillStyle = "#fdf6f0";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Load the photo
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = fullImageUrl;
  });

  // Draw photo with rounded corners
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(PHOTO_X, PHOTO_Y, PHOTO_SIZE, PHOTO_SIZE, PHOTO_RADIUS);
  ctx.clip();
  ctx.drawImage(img, PHOTO_X, PHOTO_Y, PHOTO_SIZE, PHOTO_SIZE);
  ctx.restore();

  // Subtle border on photo
  ctx.save();
  ctx.strokeStyle = "rgba(74, 26, 46, 0.12)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(PHOTO_X, PHOTO_Y, PHOTO_SIZE, PHOTO_SIZE, PHOTO_RADIUS);
  ctx.stroke();
  ctx.restore();

  // 3x3 grid overlay on photo
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(PHOTO_X, PHOTO_Y, PHOTO_SIZE, PHOTO_SIZE, PHOTO_RADIUS);
  ctx.clip();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 3;
  const cellSize = PHOTO_SIZE / 3;
  for (let i = 1; i < 3; i++) {
    // Vertical lines
    ctx.beginPath();
    ctx.moveTo(PHOTO_X + i * cellSize, PHOTO_Y);
    ctx.lineTo(PHOTO_X + i * cellSize, PHOTO_Y + PHOTO_SIZE);
    ctx.stroke();
    // Horizontal lines
    ctx.beginPath();
    ctx.moveTo(PHOTO_X, PHOTO_Y + i * cellSize);
    ctx.lineTo(PHOTO_X + PHOTO_SIZE, PHOTO_Y + i * cellSize);
    ctx.stroke();
  }
  ctx.restore();

  // "I solved it in X moves!" text
  const textY = PHOTO_Y + PHOTO_SIZE + 72;
  ctx.font = '600 40px "Playfair Display", Georgia, serif';
  ctx.fillStyle = "#4a1a2e";
  ctx.textAlign = "center";
  ctx.fillText(
    `I solved it in ${moves} ${moves === 1 ? "move" : "moves"}!`,
    WIDTH / 2,
    textY
  );

  // Hearts row
  const heartsY = textY + 40;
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

  // "A Puzzle for You" branding
  const brandY = dividerY + 48;
  ctx.font = 'italic 400 28px "Playfair Display", Georgia, serif';
  ctx.fillStyle = "#c4767a";
  ctx.textAlign = "center";
  ctx.fillText("Send one to your love", WIDTH / 2, brandY);

  // URL branding
  const urlY = brandY + 40;
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  ctx.fillStyle = "rgba(196, 118, 122, 0.55)";
  ctx.textAlign = "center";
  ctx.fillText("hearts.arqen.dev", WIDTH / 2, urlY);

  // Convert to blob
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
