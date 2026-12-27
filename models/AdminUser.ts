import mongoose, { Schema, Document, Model } from 'mongoose';
import { AdminPermissions, AdminRole } from '@/lib/types';

export interface IAdminUserDocument extends Document {
  username: string;
  passwordHash: string;
  role: AdminRole;
  permissions: AdminPermissions;
  createdAt: Date;
}

const AdminUserSchema = new Schema<IAdminUserDocument>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [40, 'Username cannot exceed 40 characters'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
    },
    role: {
      type: String,
      enum: ['main_admin', 'staff'],
      default: 'staff',
    },
    permissions: {
      canEdit: {
        type: Boolean,
        default: true,
      },
      canDelete: {
        type: Boolean,
        default: false,
      },
      canManualBook: {
        type: Boolean,
        default: true,
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: {
      virtuals: true,
      transform: function (_doc, ret: Record<string, any>) {
        ret.id = ret._id?.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

const AdminUser: Model<IAdminUserDocument> =
  (mongoose.models.AdminUser as Model<IAdminUserDocument>) ||
  mongoose.model<IAdminUserDocument>('AdminUser', AdminUserSchema);

export default AdminUser;
