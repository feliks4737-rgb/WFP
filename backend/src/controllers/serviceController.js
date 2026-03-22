const Service = require('../models/Service');

exports.getServices = async (req, res) => {
  try {
    const {category} = req.query;
    const query = {isActive: true};
    if (category) query.category = category;

    const services = await Service.find(query);
    res.json(services);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.getServiceById = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({message: 'Service not found'});
    }
    res.json(service);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.searchServices = async (req, res) => {
  try {
    const {q} = req.query;
    const services = await Service.find({
      $or: [
        {name: {$regex: q, $options: 'i'}},
        {description: {$regex: q, $options: 'i'}},
      ],
      isActive: true,
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

// Admin
exports.adminGetServices = async (req, res) => {
  try {
    const services = await Service.find();
    res.json(services);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.adminCreateService = async (req, res) => {
  try {
    const service = new Service(req.body);
    await service.save();
    res.status(201).json(service);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.adminUpdateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new: true},
    );
    res.json(service);
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};

exports.adminDeleteService = async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id);
    res.json({message: 'Service deleted'});
  } catch (error) {
    res.status(500).json({message: error.message});
  }
};
