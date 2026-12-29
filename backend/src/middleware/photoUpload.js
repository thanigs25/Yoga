const multer = require("multer");

const MAX_PHOTO_SIZE = 4 * 1024 * 1024;

const normalizeImageType = (type) => {
  const aliases = {
    "image/x-ms-bmp": "image/bmp",
    "image/x-tiff": "image/tiff",
    "image/heic": "image/heif",
  };
  return aliases[type] || type;
};

const acceptedImageTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/x-ms-bmp",
  "image/tiff",
  "image/x-tiff",
  "image/avif",
  "image/heic",
  "image/heif",
]);

const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PHOTO_SIZE,
    files: 1,
  },
  fileFilter(req, file, callback) {
    if (!acceptedImageTypes.has(file.mimetype)) {
      const error = new Error(
        "Choose a JPEG, PNG, WebP, GIF, BMP, TIFF, AVIF, or HEIC photo."
      );
      error.statusCode = 400;
      return callback(error);
    }

    callback(null, true);
  },
});

const detectImageType = (buffer) => {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }

  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return "image/png";
  }

  if (
    buffer.length >= 6 &&
    ["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6))
  ) {
    return "image/gif";
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  if (buffer.length >= 2 && buffer.toString("ascii", 0, 2) === "BM") {
    return "image/bmp";
  }

  if (
    buffer.length >= 4 &&
    (buffer.toString("ascii", 0, 4) === "II*\u0000" ||
      buffer.toString("ascii", 0, 4) === "MM\u0000*")
  ) {
    return "image/tiff";
  }

  if (buffer.length >= 12 && buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") return "image/avif";
    if (["heic", "heix", "hevc", "hevx"].includes(brand)) {
      return "image/heic";
    }
    if (["mif1", "msf1"].includes(brand)) return "image/heif";
  }

  return null;
};

const getPhotoContentType = (file) => {
  const detectedType = detectImageType(file.buffer);
  const declaredType = normalizeImageType(file.mimetype);

  if (!detectedType || normalizeImageType(detectedType) !== declaredType) {
    const error = new Error("The uploaded file is not a supported image.");
    error.statusCode = 400;
    throw error;
  }

  return detectedType;
};

module.exports = { photoUpload, getPhotoContentType };
