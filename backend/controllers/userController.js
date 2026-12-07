const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { getJwtSecret } = require("../config/jwtSecret");

function sanitizeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.password;
  obj.id = String(obj._id);
  obj._id = String(obj._id);
  return obj;
}

exports.createUser = async (req, res) => {
  try {
    const { username, password, role = "user", storeId = null } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const existing = await User.findOne({ username: username.trim() });
    if (existing) {
      return res.status(400).json({ error: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username.trim(),
      password: hashedPassword,
      role,
      storeId: storeId ? String(storeId) : null,
    });

    res.status(201).json({
      message: "User created successfully",
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const safeUser = sanitizeUser(user);
    const token = jwt.sign(
      {
        id: safeUser._id,
        _id: safeUser._id,
        username: safeUser.username,
        role: safeUser.role,
        storeId: safeUser.storeId,
      },
      getJwtSecret(),
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      user: safeUser,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUsersByStore = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }

    const users = await User.find({ storeId: String(storeId) })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    res.json(users.map((u) => ({ ...u, id: String(u._id), _id: String(u._id) })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.logout = async (req, res) => {
  res.json({ message: "Logged out successfully" });
};
