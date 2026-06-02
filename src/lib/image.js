/* =========================================================================
   image.js — turn an uploaded photo into a small data URL

   Why this exists: in the MVP we store everything (including dish photos) in
   localStorage, which only holds ~5MB total. A single phone photo can be
   3–8MB, so storing the raw file would fill the quota after one or two dishes.

   So before saving, we draw the image onto a <canvas> at a capped size and
   re-export it as a compressed JPEG data URL. That keeps each photo around
   50–150KB — plenty sharp for a menu thumbnail, tiny enough to store many.
   ========================================================================= */

// Longest edge (in px) we allow. Photos larger than this are scaled down.
const MAX_EDGE = 800;
// JPEG quality, 0–1. 0.8 is a good size/quality trade-off.
const QUALITY = 0.8;

/**
 * Read a File (from an <input type="file">) and resolve to a compressed
 * JPEG data URL string. Returns a Promise so callers can `await` it.
 *
 * @param {File} file - the image file the owner picked
 * @returns {Promise<string>} a data URL like "data:image/jpeg;base64,..."
 */
export function fileToResizedDataUrl(file) {
  return new Promise((resolve, reject) => {
    // FileReader reads the chosen file off disk into a data URL in memory.
    const reader = new FileReader();

    reader.onload = () => {
      // Load that data URL into an <img> so we can measure and redraw it.
      const img = new Image();

      img.onload = () => {
        // Work out the scaled-down dimensions, preserving aspect ratio.
        let { width, height } = img;
        if (width > height && width > MAX_EDGE) {
          height = Math.round((height * MAX_EDGE) / width);
          width = MAX_EDGE;
        } else if (height > MAX_EDGE) {
          width = Math.round((width * MAX_EDGE) / height);
          height = MAX_EDGE;
        }

        // Draw the image onto a canvas at the new size, then export as JPEG.
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", QUALITY));
      };

      img.onerror = reject;
      img.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
