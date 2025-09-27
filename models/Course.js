const mongoose = require('mongoose');

// Course Schema for One-to-Many and Many-to-Many relationships
const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        maxlength: 1000
    },
    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Teacher',
        required: true
    },
    credits: {
        type: Number,
        required: true,
        min: 1,
        max: 10
    }
}, {
    timestamps: true
});

// Add indexes for performance
courseSchema.index({ teacherId: 1 });
courseSchema.index({ title: 1 });

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
