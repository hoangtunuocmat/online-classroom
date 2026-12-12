import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Tiêu đề bài tập là bắt buộc'],
      trim: true,
    },
    instructions: {
      type: String,
      required: [true, 'Hướng dẫn làm bài là bắt buộc'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Hạn nộp bài là bắt buộc'],
    },
    maxScore: {
      type: Number,
      default: 100,
      min: 1,
    },
    fileAttachment: {
      type: String,
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Assignment = mongoose.model('Assignment', assignmentSchema);
export default Assignment;
