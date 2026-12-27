import mongoose, { Schema, Document, Model } from 'mongoose';
import { PitchGroup, SportType } from '@/lib/types';

export interface IFacilityDocument extends Document {
  id: string;
  name: SportType;
  pitchGroup: PitchGroup;
  title: string;
  tagline: string;
  description: string;
  pricePerHour: number;
  peakPricePerHour?: number;
  image: string;
  specs: {
    dimensions: string;
    capacity: string;
    surface: string;
    lighting: string;
  };
  features: string[];
  iconName: string;
  isActive: boolean;
}

const FacilitySchema = new Schema<IFacilityDocument>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    pitchGroup: {
      type: String,
      required: true,
      enum: ['main-turf', 'court-turf', 'pool'],
    },
    title: { type: String, required: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    pricePerHour: { type: Number, required: true },
    peakPricePerHour: { type: Number },
    image: { type: String, required: true },
    specs: {
      dimensions: { type: String, required: true },
      capacity: { type: String, required: true },
      surface: { type: String, required: true },
      lighting: { type: String, required: true },
    },
    features: [{ type: String }],
    iconName: { type: String, default: 'Trophy' },
    isActive: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (_doc, ret: Record<string, any>) {
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const existingFacilityModel = mongoose.models.Facility as Model<IFacilityDocument> | undefined;
const existingNamePath = existingFacilityModel?.schema?.path('name') as
  | { enumValues?: string[] }
  | undefined;
if (existingFacilityModel && existingNamePath?.enumValues && existingNamePath.enumValues.length > 0) {
  mongoose.deleteModel('Facility');
}

const Facility: Model<IFacilityDocument> =
  (mongoose.models.Facility as Model<IFacilityDocument>) ||
  mongoose.model<IFacilityDocument>('Facility', FacilitySchema);

export default Facility;

