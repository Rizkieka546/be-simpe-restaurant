import Menu from '../models/Menu.js';
import { getIO } from '../socketInstance.js';
import cloudinary from '../config/cloudinary.js';

export const createMenu = async (req, res) => {
  try {
    const { name, description, category, price, isAvailable } = req.body;
    
    // Handle image upload if exists in req.file
    let imageUrl = '';
    let imagePublicId = '';
    
    if (req.file) {
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: 'restaurant-menu',
        width: 800,
        height: 600,
        crop: 'fill'
      });
      imageUrl = uploadResult.secure_url;
      imagePublicId = uploadResult.public_id;
    }

    const existing = await Menu.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({ message: "Menu name already exists" });
    }

    const menu = await Menu.create({ 
      name, 
      description, 
      category, 
      price, 
      isAvailable,
      image: imageUrl,
      imagePublicId
    });

    const io = getIO();
    io.emit("menuCreated", menu);

    res.status(201).json(menu);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const listMenu = async (req, res) => {
  try {
    const menus = await Menu.find().sort({ createdAt: -1 });
    res.json(menus);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    
    if (!menu) {
      return res.status(404).json({ message: "Menu not found" });
    }

    const updateData = { ...req.body };
    
    if (req.file) {
      if (menu.imagePublicId) {
        await cloudinary.uploader.destroy(menu.imagePublicId);
      }
      
      const uploadResult = await cloudinary.uploader.upload(req.file.path, {
        folder: 'restaurant-menu',
        width: 800,
        height: 600,
        crop: 'fill'
      });
      
      updateData.image = uploadResult.secure_url;
      updateData.imagePublicId = uploadResult.public_id;
    }
    
    const updatedMenu = await Menu.findByIdAndUpdate(
      req.params.id, 
      updateData, 
      { new: true }
    );

    const io = getIO();
    io.emit('menuUpdated', updatedMenu);

    res.json(updatedMenu);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteMenu = async (req, res) => {
  try {
    const menu = await Menu.findById(req.params.id);
    
    if (!menu) {
      return res.status(404).json({ message: "Menu not found" });
    }

    if (menu.imagePublicId) {
      await cloudinary.uploader.destroy(menu.imagePublicId);
    }

    // Delete document
    await Menu.findByIdAndDelete(req.params.id);

    const io = getIO();
    io.emit("menuDeleted", { id: req.params.id });

    res.json({ message: "Menu deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateMenuAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { isAvailable } = req.body;

    // Validasi input: harus boolean
    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({ message: "isAvailable must be boolean" });
    }

    const menu = await Menu.findById(id);

    if (!menu) {
      return res.status(404).json({ message: "Menu not found" });
    }

    menu.isAvailable = isAvailable;
    await menu.save();

    const io = getIO();
    io.emit("menuAvailabilityUpdated", { id, isAvailable });

    res.json({ 
      message: "Availability updated", 
      id,
      isAvailable 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


