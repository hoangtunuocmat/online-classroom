import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tiêu đề bài học là bắt buộc'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['video', 'pdf', 'reading'],
      required: true,
      default: 'reading',
    },
    content: {
      type: String, // Video URL or Reading text content
      default: '',
    },
    fileUrl: {
      type: String, // Local or remote file link for PDF materials
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
    order: {
      type: Number,
      default: 1,
    },
  },
  { _id: true, timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tên khóa học là bắt buộc'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Mô tả khóa học là bắt buộc'],
    },
    thumbnail: {
      type: String,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Danh mục khóa học là bắt buộc'],
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
    lessons: [lessonSchema],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual for enrolled students count
courseSchema.virtual('enrollmentsCount', {
  ref: 'Enrollment',
  localField: '_id',
  foreignField: 'course',
  count: true,
});

const Course = mongoose.model('Course', courseSchema);
export default Course;
