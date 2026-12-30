export function serializeDate(value) {
  return value instanceof Date ? value.toISOString() : value;
}

export function serializeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    gambar: user.gambar,
    created_at: serializeDate(user.createdAt),
  };
}

export function serializeVehicle(vehicle) {
  if (!vehicle) return null;
  return {
    id: vehicle.id,
    merek: vehicle.merek,
    plat_nomor: vehicle.platNomor,
    status: vehicle.status,
    driver_id: vehicle.driverId,
    gambar: vehicle.gambar,
    created_at: serializeDate(vehicle.createdAt),
  };
}
