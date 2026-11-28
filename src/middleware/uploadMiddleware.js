// const multer = require("multer");

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, "uploads/");
//   },
//   filename: (req, file, cb) => {
//     cb(null, Date.now() + "-" + file.originalname);
//   }
// });
// const upload = multer({ storage });

// module.exports = upload;



// // const storage = multer.memoryStorage();

// // const upload = multer({
// //   storage,
// //   limits: {
// //     fileSize: 5 * 1024 * 1024, // 5 MB
// //     files: 1,
// //   },
// //   fileFilter: (req, file, cb) => {
// //     const allowedExtensions = [".xls", ".xlsx"];

// //     const path = require("path");
// //     const extension = path.extname(file.originalname).toLowerCase();

// //     if (allowedExtensions.includes(extension)) {
// //       cb(null, true);
// //     } else {
// //       cb(new Error("Only Excel files (.xls, .xlsx) are allowed."));
// //     }
// //   },
// // });

// // module.exports = upload;



const multer = require("multer");
const fs = require("fs");
const path = require("path");

// Absolute uploads directory
const uploadDir = path.join(__dirname, "../uploads");

// Create directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

module.exports = upload;
