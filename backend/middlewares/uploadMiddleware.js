const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, '../uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${safeExt}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExt = /\.(jpeg|jpg|png|gif|webp|pdf|doc|docx)$/i;
  const allowedMime = /^(image\/(jpeg|jpg|png|gif|webp)|application\/pdf|application\/msword|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document)$/i;
  const ext = allowedExt.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedMime.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else {
    const err = new Error('Format file tidak didukung (gunakan JPG, PNG, GIF, WEBP, PDF, DOC, atau DOCX)');
    err.status = 400;
    cb(err);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

const MAGIC_VALIDATORS = {
  '.jpg': (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  '.jpeg': (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  '.png': (b) => b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  '.gif': (b) => b.length >= 6 && b.subarray(0, 4).toString('ascii') === 'GIF8',
  '.webp': (b) => b.length >= 12 && b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP',
  '.pdf': (b) => b.length >= 5 && b.subarray(0, 5).toString('ascii') === '%PDF-',
  '.doc': (b) => b.length >= 8 && b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0,
  '.docx': (b) => b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && (b[2] === 0x03 || b[2] === 0x05 || b[2] === 0x07),
};

function isValidMagicBytes(filePath, originalName) {
  const ext = path.extname(originalName || filePath).toLowerCase();
  const check = MAGIC_VALIDATORS[ext];
  if (!check) return false;
  let fd;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, buf, 0, 16, 0);
    return check(buf.subarray(0, bytesRead));
  } catch {
    return false;
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch {}
    }
  }
}

function collectUploadedFiles(req) {
  const files = [];
  if (req.file) files.push(req.file);
  if (Array.isArray(req.files)) {
    files.push(...req.files);
  } else if (req.files && typeof req.files === 'object') {
    for (const list of Object.values(req.files)) {
      if (Array.isArray(list)) files.push(...list);
    }
  }
  return files;
}

function validateUploadedMagicBytes(req, res, next) {
  const files = collectUploadedFiles(req);
  for (const file of files) {
    if (!isValidMagicBytes(file.path, file.originalname)) {
      for (const f of files) {
        fs.unlink(f.path, () => {});
      }
      const err = new Error('Isi file tidak sesuai dengan format ekstensi yang diizinkan');
      err.status = 400;
      return next(err);
    }
  }
  return next();
}

function wrapMulter(middleware) {
  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (err) return next(err);
      return validateUploadedMagicBytes(req, res, next);
    });
  };
}

module.exports = {
  single: (fieldName) => wrapMulter(upload.single(fieldName)),
  array: (fieldName, maxCount) => wrapMulter(upload.array(fieldName, maxCount)),
  fields: (fieldsConfig) => wrapMulter(upload.fields(fieldsConfig)),
  any: () => wrapMulter(upload.any()),
  none: () => upload.none(),
};