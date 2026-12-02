import { Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import MainLayout from '@/Layouts/MainLayout';

function labelMetode(metode) {
    if (metode === 'qr_form' || metode === 'Scan QR') {
        return 'QR Form (Google Form)';
    }

    if (metode === 'ktm' || metode === 'Scan KTM') {
        return 'KTM (Kartu Tanda Mahasiswa)';
    }

    return metode;
}

function getDefaultDateTimeLocal() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function Create({
    klaimDisetujui = [],
    metodeOptions = [],
    selectedKlaimId = null,
}) {
    const klaimAwal = selectedKlaimId
        ? klaimDisetujui.find(
              (k) => String(k.id_klaim) === String(selectedKlaimId),
          )
        : null;

    const { data, setData, post, processing, errors } = useForm({
        id_klaim: klaimAwal ? String(klaimAwal.id_klaim) : '',
        nim_pengambil: klaimAwal ? klaimAwal.nim_pengklaim : '',
        metode_validasi: '',
        waktu_serah_terima: getDefaultDateTimeLocal(),
    });

    // Mahasiswa pengklaim dipilih otomatis dari klaim yang dipilih
    const klaimDipilih = klaimDisetujui.find(
        (k) => String(k.id_klaim) === String(data.id_klaim),
    );

    const handleKlaimChange = (e) => {
        const idKlaim = e.target.value;
        const klaim = klaimDisetujui.find(
            (k) => String(k.id_klaim) === String(idKlaim),
        );
        setData((prev) => ({
            ...prev,
            id_klaim: idKlaim,
            nim_pengambil: klaim ? klaim.nim_pengklaim : '',
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.serah-terima.store'));
    };

    const inputClass =
        'mt-1.5 block w-full rounded-lg border border-[#ccd0da] bg-[#f8fafc] px-3.5 py-2.5 text-sm text-[#1e1e2e] placeholder-[#8c8fa1] shadow-sm transition focus:border-[#1e66f5] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/30 [color-scheme:light] dark:border-[#45475a] dark:bg-[#1e1e2e] dark:text-[#cdd6f4] dark:placeholder-[#6c7086] dark:focus:border-[#89b4fa] dark:focus:ring-[#89b4fa]/40 dark:[color-scheme:dark]';

    return (
        <MainLayout title="Catat Serah Terima">
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
                <div>
                    <Link
                        href={route('admin.serah-terima.index')}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#ccd0da] bg-white px-3.5 py-2 text-sm font-medium text-[#1e1e2e] shadow-sm transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] focus:outline-none focus:ring-2 focus:ring-[#1e66f5]/40 dark:border-[#45475a] dark:bg-[#181825] dark:text-[#cdd6f4] dark:hover:border-[#89b4fa]/60 dark:hover:bg-[#313244] dark:hover:text-[#89b4fa] dark:focus:ring-[#89b4fa]/40"
                    >
                        <svg
                            className="h-4 w-4 shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18"
                            />
                        </svg>
                        <span>Kembali ke Daftar Serah Terima</span>
                    </Link>

                    <h1 className="mt-4 text-xl font-bold tracking-tight text-[#1e1e2e] sm:text-2xl dark:text-[#cdd6f4]">
                        Catat Serah Terima
                    </h1>
                    <p className="mt-1 text-sm text-[#5c5f77] dark:text-[#a6adc8]">
                        Pilih klaim yang sudah disetujui dan lengkapi data pengambil dari hasil scan QR atau KTM.
                    </p>
                </div>

                <div className="rounded-2xl border border-[#ccd0da] bg-white p-5 shadow-xl shadow-slate-900/5 transition-colors duration-200 sm:p-6 dark:border-[#313244] dark:bg-[#181825] dark:shadow-[#11111b]/40">
                    {klaimDisetujui.length === 0 ? (
                        <div className="space-y-4">
                            <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-800 dark:border-[#f9e2af]/30 dark:bg-[#f9e2af]/10 dark:text-[#f9e2af]">
                                Tidak ada klaim berstatus{' '}
                                <span className="font-semibold">Disetujui</span>{' '}
                                yang belum dicatat serah terimanya.
                            </div>
                            <div className="flex flex-wrap items-center justify-end gap-3">
                                <Link
                                    href={route('admin.klaim.index')}
                                    className="rounded-lg border border-[#ccd0da] bg-white px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:border-[#1e66f5]/50 hover:bg-[#dbeafe] hover:text-[#1d4ed8] dark:border-[#45475a] dark:bg-[#313244] dark:text-[#cdd6f4] dark:hover:border-[#89b4fa]/50 dark:hover:bg-[#313244] dark:hover:text-[#89b4fa]"
                                >
                                    Lihat Daftar Klaim
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="space-y-5">
                            {/* Pilih Klaim */}
                            <div>
                                <InputLabel
                                    htmlFor="id_klaim"
                                    value="Pilih Klaim Disetujui"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <select
                                    id="id_klaim"
                                    name="id_klaim"
                                    value={data.id_klaim}
                                    onChange={handleKlaimChange}
                                    required
                                    className={inputClass}
                                >
                                    <option value="">
                                        -- Pilih klaim disetujui --
                                    </option>
                                    {klaimDisetujui.map((klaim) => (
                                        <option
                                            key={klaim.id_klaim}
                                            value={klaim.id_klaim}
                                        >
                                            [{klaim.kode_klaim}]{' '}
                                            {klaim.deskripsi_singkat} —{' '}
                                            {klaim.nama_pengklaim}
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={errors.id_klaim}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>

                            {/* Ringkasan barang dan pengklaim (otomatis terisi) */}
                            {klaimDipilih && (
                                <div className="space-y-1 rounded-xl border border-[#1e66f5]/30 bg-[#eff6ff] p-4 text-sm text-[#1e1e2e] dark:border-[#89b4fa]/30 dark:bg-[#89b4fa]/10 dark:text-[#cdd6f4]">
                                    <p>
                                        <span className="font-semibold text-[#1d4ed8] dark:text-[#89b4fa]">
                                            Barang:
                                        </span>{' '}
                                        {klaimDipilih.deskripsi_singkat}
                                    </p>
                                    <p>
                                        <span className="font-semibold text-[#1d4ed8] dark:text-[#89b4fa]">
                                            Pemilik:
                                        </span>{' '}
                                        {klaimDipilih.nama_pengklaim} (
                                        <span className="font-mono text-xs">
                                            {klaimDipilih.nim_pengklaim}
                                        </span>
                                        )
                                    </p>
                                </div>
                            )}

                            {/* NIM Pengambil */}
                            <div>
                                <InputLabel
                                    htmlFor="nim_pengambil"
                                    value="NIM Pengambil"
                                    className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                />
                                <input
                                    id="nim_pengambil"
                                    type="text"
                                    name="nim_pengambil"
                                    value={data.nim_pengambil}
                                    onChange={(e) =>
                                        setData('nim_pengambil', e.target.value)
                                    }
                                    placeholder="Contoh: 215150200111001"
                                    required
                                    className={inputClass}
                                />
                                <p className="mt-1.5 text-xs text-[#5c5f77] dark:text-[#a6adc8]">
                                    Terisi otomatis dari pengklaim. Ubah jika pengambil berbeda (perwakilan yang terdaftar di data mahasiswa).
                                </p>
                                <InputError
                                    message={errors.nim_pengambil}
                                    className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                />
                            </div>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                {/* Metode Validasi */}
                                <div>
                                    <InputLabel
                                        htmlFor="metode_validasi"
                                        value="Metode Validasi"
                                        className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                    />
                                    <select
                                        id="metode_validasi"
                                        name="metode_validasi"
                                        value={data.metode_validasi}
                                        onChange={(e) =>
                                            setData(
                                                'metode_validasi',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className={inputClass}
                                    >
                                        <option value="">
                                            -- Pilih metode --
                                        </option>
                                        {metodeOptions.map((m) => (
                                            <option key={m} value={m}>
                                                {labelMetode(m)}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={errors.metode_validasi}
                                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                    />
                                </div>

                                {/* Waktu Serah Terima */}
                                <div>
                                    <InputLabel
                                        htmlFor="waktu_serah_terima"
                                        value="Waktu Serah Terima"
                                        className="!text-[#1e1e2e] dark:!text-[#cdd6f4]"
                                    />
                                    <input
                                        id="waktu_serah_terima"
                                        type="datetime-local"
                                        name="waktu_serah_terima"
                                        value={data.waktu_serah_terima}
                                        onChange={(e) =>
                                            setData(
                                                'waktu_serah_terima',
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className={inputClass}
                                    />
                                    <InputError
                                        message={errors.waktu_serah_terima}
                                        className="mt-2 !text-[#e11d48] dark:!text-[#f38ba8]"
                                    />
                                </div>
                            </div>

                            {/* Catatan aturan bisnis */}
                            <div className="rounded-xl border border-dashed border-[#ccd0da] bg-[#f8fafc] px-4 py-3 text-xs text-[#5c5f77] dark:border-[#45475a] dark:bg-[#1e1e2e]/60 dark:text-[#a6adc8]">
                                Catatan serah terima bersifat permanen (tidak dapat diubah atau dihapus) dan otomatis mengubah status klaim serta barang menjadi{' '}
                                <span className="font-medium text-[#1e1e2e] dark:text-[#cdd6f4]">
                                    Dikembalikan
                                </span>
                                .
                            </div>

                            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e6e9ef] pt-5 dark:border-[#313244]">
                                <Link
                                    href={route('admin.serah-terima.index')}
                                    className="rounded-lg border border-[#ccd0da] px-4 py-2 text-sm font-medium text-[#1e1e2e] transition hover:bg-[#e6e9ef] dark:border-[#45475a] dark:text-[#cdd6f4] dark:hover:bg-[#313244]"
                                >
                                    Batal
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-[#1e66f5] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] disabled:opacity-50 dark:bg-[#89b4fa] dark:text-[#11111b] dark:hover:bg-[#74c7ec]"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan & Lihat Bukti'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </MainLayout>
    );
}
