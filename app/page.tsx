import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export default async function Home() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-background">
      <header className="flex items-center justify-between px-lg py-md border-b border-outline-variant bg-surface-bright">
        <div className="flex items-center gap-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
            <span
              className="material-symbols-outlined"
              style={{ fontSize: "20px", fontVariationSettings: "'FILL' 1" }}
            >
              apartment
            </span>
          </div>
          <span className="text-lg font-black text-primary">NgeKos</span>
        </div>
        <nav className="flex items-center gap-sm">
          <Link href="/login" className="btn btn-outline btn-sm">
            Sign In
          </Link>
          <Link href="/register" className="btn btn-sm">
            Get Started
          </Link>
        </nav>
      </header>

      <main className="flex-1 max-w-[1280px] mx-auto w-full px-md py-2xl">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
          <div className="lg:col-span-8 space-y-lg min-w-0">
            <p className="section-eyebrow text-primary">
              Modern Boarding House Operations
            </p>
            <h1 className="text-5xl md:text-6xl font-black leading-[1.05] tracking-tight text-on-surface">
              Satu papan kendali
              <br />
              untuk{" "}
              <span className="text-primary">seluruh</span> lantai kos.
            </h1>
            <p className="w-full max-w-[42rem] text-base md:text-lg leading-relaxed text-on-surface-variant">
              NgeKos adalah sistem manajemen kos yang dipakai pemilik dan
              penghuni. Pendapatan, keluhan, verifikasi pembayaran, dan obrolan
              komunal — semua di satu tempat, semua real-time.
            </p>
            <div className="flex flex-wrap gap-md">
              <Link href="/login" className="btn py-md px-xl">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "18px" }}
                >
                  login
                </span>
                Masuk
              </Link>
              <Link href="/register" className="btn btn-outline py-md px-xl">
                Daftar
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="tonal-card relative overflow-hidden">
              <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
              <p className="section-eyebrow">Dua peran, satu sistem</p>
              <div className="mt-md space-y-md relative">
                <div className="flex items-start gap-md p-md rounded-xl bg-surface-container">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
                    <span
                      className="material-symbols-outlined lg:p-2 p-0.5"
                      style={{ fontSize: "20px" }}
                    >
                      admin_panel_settings
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">Pemilik</p>
                    <p className="text-sm text-on-surface-variant">
                      Total pendapatan, grafik bulanan/tahunan, verifikasi
                      pembayaran, dan daftar keluhan.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-md p-md rounded-xl bg-surface-container">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-white">
                    <span
                      className="material-symbols-outlined lg:p-2 p-0.5"
                      style={{ fontSize: "20px" }}
                    >
                      person
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">Penghuni</p>
                    <p className="text-sm text-on-surface-variant">
                      Info kamar, kirim keluhan, unggah bukti bayar, dan ngobrol
                      bareng se-kos.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-md py-lg border-t border-outline-variant bg-surface-bright text-sm text-on-surface-variant text-center">
        © 2024 NgeKos Management System. All rights reserved.
      </footer>
    </div>
  );
}
