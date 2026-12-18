import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";
import { LoginInput, RegisterInput } from "../validators/auth.validators";

function toPublicUser(user: { id: string; name: string; email: string }) {
  return { id: user.id, name: user.name, email: user.email };
}

export async function registerUser(input: RegisterInput) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new AppError(409, "Email already in use");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
  });

  return toPublicUser(user);
}

export async function loginUser(input: LoginInput) {
  const user = await User.findOne({ email: input.email }).select(
    "+passwordHash",
  );
  const valid = user
    ? await bcrypt.compare(input.password, user.passwordHash)
    : false;

  if (!user || !valid) {
    throw new AppError(401, "Invalid email or password");
  }

  return toPublicUser(user);
}

export async function getUserById(id: string) {
  const user = await User.findById(id);
  if (!user) {
    throw new AppError(401, "Not authenticated");
  }
  return toPublicUser(user);
}
