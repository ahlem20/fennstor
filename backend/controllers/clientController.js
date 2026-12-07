const Client = require("../models/Client");

exports.createClient = async (req, res) => {
  try {
    const storeId = req.body.storeId || req.user?.storeId;
    const { name, phone, points = 0, totalSpent = 0 } = req.body;

    if (!storeId || !name || !phone) {
      return res.status(400).json({ error: "storeId, name, and phone are required" });
    }

    const client = await Client.create({
      storeId: String(storeId),
      name: name.trim(),
      phone: String(phone).trim(),
      points: Number(points) || 0,
      totalSpent: Number(totalSpent) || 0,
    });

    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getClientsByStore = async (req, res) => {
  try {
    const storeId = req.query.storeId || req.user?.storeId;
    if (!storeId) {
      return res.status(400).json({ error: "storeId is required" });
    }
    const clients = await Client.find({ storeId: String(storeId) }).sort({ createdAt: -1 }).lean();
    res.json(clients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateClientPoints = async (req, res) => {
  try {
    const { clientId, pointsToAdd = 0, totalSpent = 0 } = req.body;
    if (!clientId) {
      return res.status(400).json({ error: "clientId is required" });
    }

    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    client.points = Math.max(0, Number(client.points || 0) + Number(pointsToAdd || 0));
    client.totalSpent = Number(client.totalSpent || 0) + Number(totalSpent || 0);
    await client.save();

    res.json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
