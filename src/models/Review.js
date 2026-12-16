import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    profilePicture: {
      type: String,
      default: ''
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: 5
    },
    text: {
      type: String,
      required: true,
      trim: true
    },
    userPhone: {
      type: String,
      default: ''
    },
    userId: {
      type: String,
      default: ''
    },
    isVerified: {
      type: Boolean,
      default: true
    },
    isVisible: {
      type: Boolean,
      default: true
    },
    // Admin-editable display date (createdAt is immutable under mongoose timestamps)
    reviewedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

export default Review;
