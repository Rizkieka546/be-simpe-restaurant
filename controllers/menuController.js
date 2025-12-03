import Menu from '../models/Menu.js';
import { getIO } from '../socketInstance.js';

export const createMenu = async (req, res) => {
  try {
    const { name, category, price, isAvailable } = req.body;

    const existing = await Menu.findOne({ name: name.trim() });
    if (existing) {
      return res.status(409).json({ message: "Menu name already exists" });
    }

    const menu = await Menu.create({ name, category, price, isAvailable });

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
    const menu = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true });

   const io = getIO();
    io.emit('menuUpdated', menu)

    res.json(menu);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
