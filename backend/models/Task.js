const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'in-progress', 'completed'] },
    title: String,
    description: String,
    // other fields if needed
}, { timestamps: true });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
