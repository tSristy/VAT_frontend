"use server";

import { cookies } from 'next/headers';

export async function loginAction(prevState, formData) {
  const username = formData.get('username');
  const password = formData.get('password');

  if (username === 'admin' && password === 'admin123') {
    const cookieStore = await cookies();
    cookieStore.set('session_token', 'secure_erp_session_signature', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 8, // 8-hour shift lifespan
      path: '/',
    });
    return { success: true };
  }

  return { error: "Invalid credentials or authorization signature handshake dropped." };
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.set('session_token', '', { maxAge: 0, path: '/' });
}