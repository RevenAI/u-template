import { Schema, model, Document } from 'mongoose';
//import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'admin';
  comparePassword(password: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false // hide password from queries by default
    },

    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    }
  },
  { timestamps: true }
);

// ---------------------------------------------------------
// PASSWORD HASHING
// ---------------------------------------------------------
//UserSchema.pre('save', async function (next) {
//  if (!this.isModified('password')) return next();
//
//  const salt = await bcrypt.genSalt(10);
//  this.password = await bcrypt.hash(this.password, salt);
//
//  next();
//});

// ---------------------------------------------------------
// COMPARE PASSWORD
// ---------------------------------------------------------
//UserSchema.methods.comparePassword = async function (candidate: string) {
//  return bcrypt.compare(candidate, this.password);
//};

export const User = model<IUser>('User', UserSchema);
