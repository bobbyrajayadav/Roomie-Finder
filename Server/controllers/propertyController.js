const Property = require('../models/Property');

// @desc    Get all properties (with optional filters)
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res) => {
  try {
    const { roomType, location } = req.query;
    let query = {};
    
    if (roomType) query.roomType = roomType;
    if (location) query.location = { $regex: location, $options: 'i' }; // Case-insensitive search
    
    // We only want available properties for the public search
    query.isAvailable = true;

    const properties = await Property.find(query).populate('owner', 'name phone email');
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('owner', 'name phone email');
    
    if (property) {
      res.json(property);
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new property listing
// @route   POST /api/properties
// @access  Private (Owner Only)
const createProperty = async (req, res) => {
  try {
    const { title, description, roomType, rent, location, amenities } = req.body;
    
    // Parse amenities safely whether array or string
    let parsedAmenities = [];
    if (typeof amenities === 'string') {
      parsedAmenities = amenities.split(',').map(item => item.trim()).filter(Boolean);
    } else if (Array.isArray(amenities)) {
      parsedAmenities = amenities;
    }

    // Get Cloudinary URLs from multer uploaded files
    const imageUrls = req.files ? req.files.map((file) => file.path) : [];

    const property = new Property({
      owner: req.user._id,
      title,
      description,
      roomType,
      rent,
      location,
      amenities: parsedAmenities,
      images: imageUrls, 
    });

    const createdProperty = await property.save();
    res.status(201).json(createdProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in owner properties
// @route   GET /api/properties/me
// @access  Private (Owner Only)
const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ owner: req.user._id });
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a property
// @route   PUT /api/properties/:id
// @access  Private (Owner Only)
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to update this property' });
    }

    const { title, description, roomType, rent, location, amenities, isAvailable } = req.body;

    let parsedAmenities = property.amenities;
    if (amenities !== undefined) {
      if (typeof amenities === 'string') {
        parsedAmenities = amenities.split(',').map(item => item.trim()).filter(Boolean);
      } else if (Array.isArray(amenities)) {
        parsedAmenities = amenities;
      }
    }

    const imageUrls = req.files && req.files.length > 0 ? req.files.map((file) => file.path) : property.images;

    property.title = title || property.title;
    property.description = description || property.description;
    property.roomType = roomType || property.roomType;
    property.rent = rent || property.rent;
    property.location = location || property.location;
    property.amenities = parsedAmenities;
    property.images = imageUrls;
    if (isAvailable !== undefined) {
      property.isAvailable = isAvailable === 'true' || isAvailable === true;
    }

    const updatedProperty = await property.save();
    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a property
// @route   DELETE /api/properties/:id
// @access  Private (Owner Only)
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized to delete this property' });
    }

    await property.deleteOne();
    res.json({ message: 'Property removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProperties, getPropertyById, createProperty, getMyProperties, updateProperty, deleteProperty };
