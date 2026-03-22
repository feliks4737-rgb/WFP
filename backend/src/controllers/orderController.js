const Order = require('../models/Order');

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({userId: req.user.id}).populate('items.serviceId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('items.serviceId');
    if (!order) {
      return res.status(404).json({message: 'Order not found'});
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.createOrder = async (req, res) => {
  try {
    const {items, totalPrice, address, coordinates, notes, paymentMethod} = req.body;

    const order = new Order({
      userId: req.user.id,
      items,
      totalPrice,
      address,
      coordinates,
      notes,
      paymentMethod,
      status: 'pending',
    });

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new: true},
    );
    res.json(order);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      {status: 'cancelled'},
      {new: true},
    );
    res.json(order);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

// Admin
exports.adminGetOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('userId').populate('items.serviceId');
    res.json(orders);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.adminUpdateOrder = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new: true},
    );
    res.json(order);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};
