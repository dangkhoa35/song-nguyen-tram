const { z } = require('zod');
const { phone, email } = require('./common');

const registerInput = z.object({
  email,
  password: z.string().min(8, 'Mật khẩu cần ít nhất 8 ký tự').max(100),
  fullName: z.string().trim().min(2, 'Vui lòng nhập họ tên').max(100),
  phone: phone.optional(),
});
const loginInput = z.object({ email, password: z.string().min(1, 'Vui lòng nhập mật khẩu') });
const profileInput = z.object({ fullName: z.string().trim().min(2).max(100), phone: phone.optional().or(z.literal('').transform(() => undefined)) });

module.exports = { registerInput, loginInput, profileInput };
