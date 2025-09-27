const mongoose = require('mongoose');

// Teacher Schema for One-to-Many relationship
const teacherSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    subject: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    }
}, {
    timestamps: true
});

// Add indexes for performance
teacherSchema.index({ email: 1 });
teacherSchema.index({ name: 1 });
teacherSchema.index({ subject: 1 });

const Teacher = mongoose.model('Teacher', teacherSchema);

module.exports = Teacher;
