import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'];
export const APPLICATION_PRIORITIES = ['Low', 'Medium', 'High'];
export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Job role must be at most 120 characters'],
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Status must be one of: Saved, Applied, Interview, Offer, Rejected',
      },
      default: 'Applied',
    },
    priority: {
      type: String,
      enum: {
        values: APPLICATION_PRIORITIES,
        message: 'Priority must be one of: Low, Medium, High',
      },
      default: 'Medium',
    },
    workMode: {
      type: String,
      enum: {
        values: WORK_MODES,
        message: 'Work mode must be one of: Remote, Hybrid, Onsite',
      },
      default: 'Remote',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [120, 'Location must be at most 120 characters'],
      default: '',
    },
    salary: {
      type: String,
      trim: true,
      maxlength: [60, 'Salary must be at most 60 characters'],
      default: '',
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL must be at most 500 characters'],
      default: '',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes must be at most 2000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

applicationSchema.index({ status: 1, updatedAt: -1 });
applicationSchema.index({ company: 1, role: 1 });

export const Application = mongoose.model('Application', applicationSchema);
