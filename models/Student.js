const mongoose = require('mongoose');

// Student Schema for One-to-One and Many-to-Many relationships
const studentSchema = new mongoose.Schema({
    name: {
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
    },
    age: {
        type: Number,
        required: true,
        min: 1,
        max: 120
    }
}, {
    timestamps: true
});

// Add indexes for performance
studentSchema.index({ email: 1 });
studentSchema.index({ name: 1 });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
