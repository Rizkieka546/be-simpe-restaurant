import express from "express";
import multer from "multer";
import path from "path";
import {
  createMenu,
  deleteMenu,
  listMenu,
  updateMenu,
  updateMenuAvailability
} from "../controllers/menuController.js";

import auth from "../middleware/auth.js";
import allowRoles from "../middleware/role.js";

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed (jpeg, jpg, png)'));
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

router.get("/", auth, listMenu);
router.post("/", auth, allowRoles("direktur"), upload.single('image'), createMenu);
router.patch("/:id", auth, allowRoles("direktur"), upload.single('image'), updateMenu);
router.patch("/:id/availability", auth, allowRoles("kitchen", "direktur"), updateMenuAvailability);
router.delete("/:id", auth, allowRoles("direktur"), deleteMenu);

export default router;