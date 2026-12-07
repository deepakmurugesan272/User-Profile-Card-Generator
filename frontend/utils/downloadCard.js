import { computeInitials } from "./validation";

function drawRoundedRect(ctx, x, y, width, height, radius) {
  const r = typeof radius === "number"
    ? { tl: radius, tr: radius, br: radius, bl: radius }
    : radius;

  ctx.beginPath();
  ctx.moveTo(x + r.tl, y);
  ctx.lineTo(x + width - r.tr, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r.tr);
  ctx.lineTo(x + width, y + height - r.br);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r.br, y + height);
  ctx.lineTo(x + r.bl, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r.bl);
  ctx.lineTo(x, y + r.tl);
  ctx.quadraticCurveTo(x, y, x + r.tl, y);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = (text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function loadCorsImage(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    const timer = setTimeout(() => resolve(null), 4000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

/**
 * Render the profile card to a high-DPI offscreen HTML5 Canvas and download it as PNG.
 * Falls back gracefully to an initials avatar if the remote image host blocks CORS.
 */
export async function downloadProfileCardAsPng(profile) {
  const width = 900;
  const paddingX = 56;
  const contentWidth = width - paddingX * 2;
  const scale = 2;

  const tempCanvas = document.createElement("canvas");
  const measureCtx = tempCanvas.getContext("2d");

  // Pre-measure bio lines
  measureCtx.font = "400 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  const bioLines = wrapText(measureCtx, profile.bio, contentWidth);
  const bioHeight = bioLines.length * 34;

  // Pre-measure skill pills layout
  measureCtx.font = "600 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  let rowX = 0;
  let skillRows = skills.length ? 1 : 0;
  for (const skill of skills) {
    const pillWidth = measureCtx.measureText(skill).width + 36;
    if (rowX > 0 && rowX + pillWidth > contentWidth) {
      skillRows += 1;
      rowX = pillWidth + 12;
    } else {
      rowX += pillWidth + 12;
    }
  }
  const skillsHeight = skillRows > 0 ? skillRows * 48 + 24 : 0;

  const socialEntries = Object.entries(profile.socials || {}).filter(
    ([, url]) => Boolean(url)
  );
  const socialsHeight = socialEntries.length > 0 ? 72 : 0;

  const totalHeight = Math.max(
    640,
    380 + bioHeight + skillsHeight + socialsHeight + 70
  );

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);

  // Card background
  drawRoundedRect(ctx, 0, 0, width, totalHeight, 28);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  // Top gradient banner
  ctx.save();
  drawRoundedRect(ctx, 0, 0, width, 168, { tl: 28, tr: 28, br: 0, bl: 0 });
  ctx.clip();
  const bannerGrad = ctx.createLinearGradient(0, 0, width, 168);
  bannerGrad.addColorStop(0, "#4f46e5");
  bannerGrad.addColorStop(0.55, "#7c3aed");
  bannerGrad.addColorStop(1, "#06b6d4");
  ctx.fillStyle = bannerGrad;
  ctx.fillRect(0, 0, width, 168);
  ctx.restore();

  // Avatar circle
  const avatarX = paddingX + 64;
  const avatarY = 168;
  const avatarRadius = 64;

  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRadius + 6, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  const loadedImage = await loadCorsImage(profile.image);
  ctx.save();
  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarRadius, 0, Math.PI * 2);
  ctx.clip();

  if (loadedImage) {
    const aspect = loadedImage.width / loadedImage.height;
    const diameter = avatarRadius * 2;
    let drawW = diameter;
    let drawH = diameter;
    if (aspect > 1) {
      drawW = diameter * aspect;
    } else {
      drawH = diameter / aspect;
    }
    ctx.drawImage(
      loadedImage,
      avatarX - drawW / 2,
      avatarY - drawH / 2,
      drawW,
      drawH
    );
  } else {
    const avatarGrad = ctx.createLinearGradient(
      avatarX - avatarRadius,
      avatarY - avatarRadius,
      avatarX + avatarRadius,
      avatarY + avatarRadius
    );
    avatarGrad.addColorStop(0, "#6366f1");
    avatarGrad.addColorStop(1, "#8b5cf6");
    ctx.fillStyle = avatarGrad;
    ctx.fillRect(
      avatarX - avatarRadius,
      avatarY - avatarRadius,
      avatarRadius * 2,
      avatarRadius * 2
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 40px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(computeInitials(profile.name), avatarX, avatarY + 2);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
  ctx.restore();

  // Name & Title
  let cursorY = 276;
  ctx.fillStyle = "#0f172a";
  ctx.font = "800 36px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(profile.name || "Your Name", paddingX, cursorY);

  cursorY += 36;
  ctx.fillStyle = "#4f46e5";
  ctx.font = "600 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(profile.title || "Professional Title", paddingX, cursorY);

  cursorY += 32;
  ctx.fillStyle = "#475569";
  ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(profile.email || "", paddingX, cursorY);

  // Divider
  cursorY += 28;
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(paddingX, cursorY);
  ctx.lineTo(width - paddingX, cursorY);
  ctx.stroke();

  // Bio
  cursorY += 38;
  ctx.fillStyle = "#334155";
  ctx.font = "400 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  for (const line of bioLines) {
    ctx.fillText(line, paddingX, cursorY);
    cursorY += 34;
  }

  // Skills
  if (skills.length > 0) {
    cursorY += 18;
    ctx.fillStyle = "#64748b";
    ctx.font = "700 14px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("SKILLS & EXPERTISE", paddingX, cursorY);
    cursorY += 22;

    let x = paddingX;
    let y = cursorY;
    ctx.font = "600 18px 'Plus Jakarta Sans', system-ui, sans-serif";

    for (const skill of skills) {
      const pillWidth = ctx.measureText(skill).width + 36;
      if (x > paddingX && x + pillWidth > width - paddingX) {
        x = paddingX;
        y += 48;
      }

      drawRoundedRect(ctx, x, y, pillWidth, 36, 18);
      ctx.fillStyle = "#eef2ff";
      ctx.fill();
      ctx.strokeStyle = "#c7d2fe";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#4338ca";
      ctx.fillText(skill, x + 18, y + 24);
      x += pillWidth + 12;
    }
    cursorY = y + 60;
  }

  // Social links summary
  if (socialEntries.length > 0) {
    cursorY += 8;
    ctx.fillStyle = "#64748b";
    ctx.font = "700 14px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.fillText("CONNECT", paddingX, cursorY);
    cursorY += 26;

    ctx.fillStyle = "#0f172a";
    ctx.font = "500 16px 'Plus Jakarta Sans', system-ui, sans-serif";
    const summary = socialEntries
      .map(([key, val]) => `${key.charAt(0).toUpperCase() + key.slice(1)}: ${val}`)
      .join("   •   ");
    const socialLines = wrapText(ctx, summary, contentWidth);
    for (const line of socialLines) {
      ctx.fillText(line, paddingX, cursorY);
      cursorY += 24;
    }
  }

  const slug = (profile.name || "profile")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const dataUrl = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${slug || "user"}-profile-card.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
