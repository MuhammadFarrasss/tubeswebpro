import { z } from 'zod';

export const loginDto = z.object({
  role: z.enum(['Admin', 'Driver', 'Mekanik']),
  username: z.string().trim().min(3).max(32),
  key: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{8}$/),
}).strict();

export const towingCreateDto = z.object({
  driver_id: z.coerce.number().int().positive(),
  kendaraan_id: z.coerce.number().int().positive(),
  lokasi: z.string().trim().min(10).max(300),
  catatan: z.string().trim().max(250).optional().default(''),
  latitude: z.coerce.number().finite().min(-90).max(90).optional().nullable(),
  longitude: z.coerce.number().finite().min(-180).max(180).optional().nullable(),
}).strict();

export const towingStatusDto = z.object({
  status: z.enum(['Pending', 'Diproses', 'Selesai']),
}).strict();

export function parseDto(schema, payload) {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const error = new Error(result.error.issues
      .map((issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`)
      .join('; '));
    error.status = 400;
    throw error;
  }
  return result.data;
}
