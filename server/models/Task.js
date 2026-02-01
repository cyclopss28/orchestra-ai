import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  goal: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['idle', 'running', 'completed', 'error'],
    default: 'idle',
  },
  steps: [{
    title: String,
    desc: String,
    status: {
      type: String,
      enum: ['pending', 'active', 'complete'],
      default: 'pending'
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  result:{
    type: String,
    default: ''
  }
});

const Task = mongoose.model('Task', taskSchema);
export default Task;