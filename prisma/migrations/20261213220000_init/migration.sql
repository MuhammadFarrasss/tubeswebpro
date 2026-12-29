-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(32) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" VARCHAR(16) NOT NULL,
    "gambar" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kendaraans" (
    "id" SERIAL NOT NULL,
    "merek" VARCHAR(100) NOT NULL,
    "plat_nomor" VARCHAR(20) NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'Normal',
    "driver_id" INTEGER,
    "gambar" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kendaraans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bensin" (
    "id" SERIAL NOT NULL,
    "driver_id" INTEGER NOT NULL,
    "kendaraan_id" INTEGER NOT NULL,
    "nominal" INTEGER NOT NULL,
    "gambar" TEXT,
    "status" VARCHAR(32) NOT NULL DEFAULT 'Pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bensin_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "towing" (
    "id" SERIAL NOT NULL,
    "driver_id" INTEGER NOT NULL,
    "kendaraan_id" INTEGER NOT NULL,
    "lokasi" VARCHAR(300) NOT NULL,
    "status" VARCHAR(32) NOT NULL DEFAULT 'Pending',
    "catatan" VARCHAR(250),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "towing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kerusakans" (
    "id" SERIAL NOT NULL,
    "driver_id" INTEGER NOT NULL,
    "kendaraan_id" INTEGER NOT NULL,
    "mekanik_id" INTEGER,
    "status" VARCHAR(32) NOT NULL DEFAULT 'Pending',
    "is_accept" BOOLEAN NOT NULL DEFAULT false,
    "catatan" VARCHAR(1000) NOT NULL,
    "kendala" JSONB NOT NULL,
    "gambar" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kerusakans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bills" (
    "id" SERIAL NOT NULL,
    "kerusakan_id" INTEGER NOT NULL,
    "mekanik_id" INTEGER NOT NULL,
    "nominal" INTEGER NOT NULL,
    "deskripsi" VARCHAR(1000) NOT NULL,
    "gambar" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bills_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "kendaraans_plat_nomor_key" ON "kendaraans"("plat_nomor");

-- CreateIndex
CREATE INDEX "kendaraans_driver_id_idx" ON "kendaraans"("driver_id");

-- CreateIndex
CREATE INDEX "bensin_driver_id_created_at_idx" ON "bensin"("driver_id", "created_at");

-- CreateIndex
CREATE INDEX "bensin_kendaraan_id_idx" ON "bensin"("kendaraan_id");

-- CreateIndex
CREATE INDEX "towing_driver_id_created_at_idx" ON "towing"("driver_id", "created_at");

-- CreateIndex
CREATE INDEX "towing_kendaraan_id_idx" ON "towing"("kendaraan_id");

-- CreateIndex
CREATE INDEX "kerusakans_driver_id_created_at_idx" ON "kerusakans"("driver_id", "created_at");

-- CreateIndex
CREATE INDEX "kerusakans_mekanik_id_status_idx" ON "kerusakans"("mekanik_id", "status");

-- CreateIndex
CREATE INDEX "kerusakans_kendaraan_id_idx" ON "kerusakans"("kendaraan_id");

-- CreateIndex
CREATE INDEX "bills_kerusakan_id_idx" ON "bills"("kerusakan_id");

-- CreateIndex
CREATE INDEX "bills_mekanik_id_created_at_idx" ON "bills"("mekanik_id", "created_at");

-- AddForeignKey
ALTER TABLE "kendaraans" ADD CONSTRAINT "kendaraans_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bensin" ADD CONSTRAINT "bensin_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bensin" ADD CONSTRAINT "bensin_kendaraan_id_fkey" FOREIGN KEY ("kendaraan_id") REFERENCES "kendaraans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "towing" ADD CONSTRAINT "towing_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "towing" ADD CONSTRAINT "towing_kendaraan_id_fkey" FOREIGN KEY ("kendaraan_id") REFERENCES "kendaraans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kerusakans" ADD CONSTRAINT "kerusakans_driver_id_fkey" FOREIGN KEY ("driver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kerusakans" ADD CONSTRAINT "kerusakans_mekanik_id_fkey" FOREIGN KEY ("mekanik_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kerusakans" ADD CONSTRAINT "kerusakans_kendaraan_id_fkey" FOREIGN KEY ("kendaraan_id") REFERENCES "kendaraans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bills" ADD CONSTRAINT "bills_kerusakan_id_fkey" FOREIGN KEY ("kerusakan_id") REFERENCES "kerusakans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bills" ADD CONSTRAINT "bills_mekanik_id_fkey" FOREIGN KEY ("mekanik_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
