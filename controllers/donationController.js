const Donation = require('../models/Donation');
const Project = require('../models/Project');

// @desc    Get all donations
// @route   GET /api/donations
// @access  Private/Admin
exports.getDonations = async (req, res) => {
  try {
    const donations = await Donation.find().populate('project', 'title');
    res.status(200).json({
      success: true,
      count: donations.length,
      data: donations
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single donation
// @route   GET /api/donations/:id
// @access  Private/Admin
exports.getDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id).populate('project', 'title');
    
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create new donation
// @route   POST /api/donations
// @access  Public
exports.createDonation = async (req, res) => {
  try {
    const { project } = req.body;
    
    // Check if project exists
    const projectExists = await Project.findById(project);
    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    const donation = await Donation.create(req.body);
    
    // Update project impact
    projectExists.impact.peopleReached += 1;
    await projectExists.save();
    
    res.status(201).json({
      success: true,
      data: donation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update donation status
// @route   PUT /api/donations/:id
// @access  Private/Admin
exports.updateDonation = async (req, res) => {
  try {
    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );
    
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: donation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete donation
// @route   DELETE /api/donations/:id
// @access  Private/Admin
exports.deleteDonation = async (req, res) => {
  try {
    const donation = await Donation.findByIdAndDelete(req.params.id);
    
    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Donation removed'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get donation statistics
// @route   GET /api/donations/stats
// @access  Public
exports.getDonationStats = async (req, res) => {
  try {
    const totalDonations = await Donation.countDocuments();
    const totalAmount = await Donation.aggregate([
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    
    const recentDonations = await Donation.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('project', 'title');
    
    res.status(200).json({
      success: true,
      data: {
        totalDonations,
        totalAmount: totalAmount[0]?.total || 0,
        recentDonations
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};