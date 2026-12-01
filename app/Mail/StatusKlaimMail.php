<?php

namespace App\Mail;

use App\Models\Klaim;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class StatusKlaimMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Klaim $klaim)
    {
        $this->klaim->loadMissing(['barangTemuan', 'mahasiswa']);
    }

    public function envelope(): Envelope
    {
        $status = $this->klaim->status_klaim;
        $kode = $this->klaim->kode_klaim;

        return new Envelope(
            subject: "Status Klaim {$status} ({$kode}) - Lost and Found FILKOM UB",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.status-klaim',
            with: [
                'klaim' => $this->klaim,
                'isDisetujui' => $this->klaim->status_klaim === Klaim::STATUS_DISETUJUI,
                'isDitolak' => $this->klaim->status_klaim === Klaim::STATUS_DITOLAK,
                'cekUrl' => route('klaim.cek', ['kode' => $this->klaim->kode_klaim]),
            ],
        );
    }
}
