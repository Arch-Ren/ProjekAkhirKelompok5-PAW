<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Notifikasi Status Klaim</title>
</head>
<body style="margin:0;padding:24px;background-color:#f4f4f7;font-family:Arial,Helvetica,sans-serif;color:#1e1e2e;">
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
                    <tr>
                        <td style="background-color:#181825;padding:20px 24px;color:#cdd6f4;">
                            <h1 style="margin:0;font-size:18px;font-weight:700;">Lost and Found FILKOM UB</h1>
                            <p style="margin:4px 0 0;font-size:12px;color:#a6adc8;">Pos Keamanan Gedung F Lantai 1</p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:24px;font-size:14px;line-height:1.6;">
                            <p style="margin-top:0;">Halo <strong>{{ $klaim->mahasiswa?->nama ?? $klaim->nim_pengklaim }}</strong>,</p>

                            <p>Pengajuan klaim barang temuan Anda dengan kode <strong style="font-family:monospace;">{{ $klaim->kode_klaim }}</strong> telah diverifikasi oleh petugas keamanan dengan hasil:</p>

                            <p style="margin:16px 0;">
                                <span style="display:inline-block;padding:6px 14px;border-radius:9999px;font-weight:700;font-size:13px;background-color:{{ $isDisetujui ? '#dcfce7' : '#fee2e2' }};color:{{ $isDisetujui ? '#166534' : '#991b1b' }};">
                                    {{ $klaim->status_klaim }}
                                </span>
                            </p>

                            <table width="100%" cellpadding="6" cellspacing="0" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;margin:16px 0;">
                                <tr>
                                    <td style="width:160px;color:#64748b;">Kode Klaim</td>
                                    <td style="font-family:monospace;font-weight:700;">{{ $klaim->kode_klaim }}</td>
                                </tr>
                                <tr>
                                    <td style="color:#64748b;">NIM Pengklaim</td>
                                    <td style="font-family:monospace;">{{ $klaim->nim_pengklaim }}</td>
                                </tr>
                                <tr>
                                    <td style="color:#64748b;">Barang Temuan</td>
                                    <td>{{ $klaim->barangTemuan?->deskripsi_singkat ?? '-' }}</td>
                                </tr>
                                <tr>
                                    <td style="color:#64748b;">Lokasi Ditemukan</td>
                                    <td>{{ $klaim->barangTemuan?->lokasi_ditemukan ?? '-' }}</td>
                                </tr>
                            </table>

                            @if ($isDisetujui)
                                <div style="padding:14px 16px;background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;margin:16px 0;">
                                    <strong style="color:#166534;">Langkah Pengambilan Barang:</strong>
                                    <p style="margin:6px 0 0;color:#14532d;">
                                        Silakan datang langsung ke <strong>Pos Keamanan Gedung F Lantai 1 FILKOM UB</strong> dengan membawa <strong>KTM</strong> atau melakukan <strong>Scan QR</strong> bersama petugas untuk proses serah terima barang.
                                    </p>
                                </div>
                            @elseif ($isDitolak)
                                <div style="padding:14px 16px;background-color:#fef2f2;border:1px solid #fecaca;border-radius:8px;margin:16px 0;">
                                    <strong style="color:#991b1b;">Alasan Penolakan:</strong>
                                    <p style="margin:6px 0 0;color:#7f1d1d;">
                                        {{ $klaim->alasan_penolakan ?? 'Bukti atau ciri barang belum sesuai dengan data barang temuan.' }}
                                    </p>
                                </div>
                            @endif

                            <p style="margin:20px 0 0;">
                                Anda dapat memantau status klaim kapan saja melalui tautan berikut:<br>
                                <a href="{{ $cekUrl }}" style="color:#4f46e5;">{{ $cekUrl }}</a>
                            </p>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:16px 24px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
                            Email ini dikirim otomatis oleh sistem Lost and Found FILKOM UB.
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
