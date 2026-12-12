import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true,
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Nội dung bình luận là bắt buộc'],
      trim: true,
      maxlength: [2000, 'Bình luận tối đa 2000 ký tự'],
    },
  },
  {
    timestamps: true,
  }
);

commentSchema.index({ course: 1, lessonId: 1, createdAt: -1 });

const Comment = mongoose.model('Comment', commentSchema);
export default Comment;
