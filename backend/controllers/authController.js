// backend/controllers/authController.js
const User = require('../models/user');

exports.getOrCreateUserProfile = async (req, res) => {
  try {
    const { firebaseUid, email, displayName } = req.user;

    // Check if a user with this Firebase UID already exists in your database
    let user = await User.findOne({ firebaseUid: firebaseUid });

    if (!user) {
      // If the user doesn't exist, create a new one using the provided schema
      user = new User({
        firebaseUid,
        email,
        displayName,
        createdAt: new Date(),
        lastLoginAt: new Date()
      });
      await user.save();
      console.log('New user created:', user.email);
    } else {
      // If the user already exists, just update the last login time
      user.lastLoginAt = new Date();
      await user.save();
      console.log('User logged in:', user.email);
    }
    
    res.status(200).json({ success: true, user });

  } catch (error) {
    console.error('Error in getOrCreateUserProfile:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};