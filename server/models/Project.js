import mongoose from 'mongoose';

const PROJECT_STATUSES = ['active', 'completed', 'archived'];

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [120, 'Project name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project owner is required'],
      index: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUSES,
        message: 'Status must be active, completed, or archived',
      },
      default: 'active',
    },
    startDate: {
      type: Date,
      default: null,
    },
    deadline: {
      type: Date,
      default: null,
      validate: {
        validator(value) {
          if (!value || !this.startDate) return true;
          return value >= this.startDate;
        },
        message: 'Deadline cannot be earlier than startDate',
      },
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ members: 1 });
projectSchema.index({ owner: 1, status: 1 });

const Project = mongoose.model('Project', projectSchema);

export { PROJECT_STATUSES };
export default Project;
