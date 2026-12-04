import api from "./api";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// Register user
export const registerUser = async (data: RegisterData) => {
  const response = await api.post("/auth/register", data);

  return response.data;
};

// Login user
export const loginUser = async (data: LoginData) => {
  const response = await api.post("/auth/login", data);

  return response.data;
};

// Get logged-in user
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");

  return response.data;
};

// Update logged-in user's profile
export const updateCurrentUser = async (
  data: { name: string }
): Promise<AuthUser> => {
  const response = await api.put("/auth/me", data);

  return response.data.user;
};