import { Link } from '@inertiajs/react';

export default function DeleteUserForm({ className = '' }) {
    return (
        <section className={`space-y-4 ${className}`}>
            <header className="border-b border-[#e6e9ef] pb-4 dark:border-[#2a2a2a]">
                <h2 className="text-base font-semibold text-[#1e1e2e] dark:text-[#f5f5f5]">
                    Pengelolaan &amp; Penghapusan Akun
                </h2>

                <p className="mt-1 text-xs text-[#5c5f77] sm:text-sm dark:text-[#a3a3a3]">
                    Demi menjaga keamanan akses sistem, akun admin yang sedang
                    digunakan tidak dapat dihapus sendiri melalui halaman
                    profil.
                </p>
            </header>

            <div className="rounded-xl border border-amber-500/30 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 sm:text-sm dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                Untuk menambah, mengubah, atau menghapus akun admin lain,
                gunakan menu <span className="font-semibold">Kelola Akun Admin</span>.
            </div>

            <div>
                <Link
                    href={route('akun-admin.index')}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-4 py-2 text-sm font-medium text-[#1e66f5] transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] dark:border-[#3f3f3f] dark:bg-[#2a2a2a]/70 dark:text-[#ff9e64] dark:hover:border-[#ff9e64]/60 dark:hover:bg-[#2a2a2a] dark:hover:text-[#ffb48a]"
                >
                    <span>Buka Kelola Akun Admin</span>
                    <span aria-hidden="true">&rarr;</span>
                </Link>
            </div>
        </section>
    );
}
