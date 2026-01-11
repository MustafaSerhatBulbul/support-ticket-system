import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";
import dbase from "../config/database";
import { User, SignupInput, LoginInput } from "../models/user.model";
import { generateToken } from "../utils/jwt";

const SALT_ROUNDS = 10;

export const createUser = async (
  input: SignupInput
): Promise<{ user: Omit<User, "passwordHash">; token: string }> => {
  const { name, email, password } = input;

  // Check if user already exists
  const existingUser = dbase
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email);
  if (existingUser) {
    throw new Error("User with this email already exists");
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Create user
  const id = uuidv4();
  const role = "user";

  dbase
    .prepare(
      `
    INSERT INTO users (id, name, email, passwordHash, role)
    VALUES (?, ?, ?, ?, ?)
  `
    )
    .run(id, name, email, passwordHash, role);

  const user = dbase
    .prepare("SELECT id, name, email, role, createdAt FROM users WHERE id = ?")
    .get(id) as Omit<User, "passwordHash">;

  const token = generateToken({
    userId: user.id,
    email: user.email,
    isAdmin: user.role === "admin",
  });

  return { user, token };
};

export const loginUser = async (
  input: LoginInput
): Promise<{ user: Omit<User, "passwordHash">; token: string }> => {
  const { email, password } = input;

  // Find user
  const user = dbase
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as User | undefined;

  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    isAdmin: user.role === "admin",
  });

  const { passwordHash, ...userWithoutPassword } = user;

  return { user: userWithoutPassword, token };
};
