const mongoose = require('mongoose');

// Profile Schema for One-to-One relationship
const profileSchema = new mongoose.Schema({
    bio: {
        type: String,
        required: true,
        maxlength: 500
    },
    hobbies: [{
        type: String,
        trim: true
    }],
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
        unique: true // Ensures one-to-one relationship
    }
}, {
    timestamps: true
});

// Add index for performance
profileSchema.index({ studentId: 1 });

const Profile = mongoose.model('Profile', profileSchema);

module.exports = Profile;
