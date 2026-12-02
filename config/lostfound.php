<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Daftar Lokasi Lingkungan FILKOM UB
    |--------------------------------------------------------------------------
    |
    | Digunakan secara seragam pada dropdown form pencatatan maupun filter
    | pencarian lokasi di seluruh fitur Lost and Found FILKOM.
    |
    */
    'lokasi' => [
        'Gedung F',
        'Gedung G',
        'Gedung A',
        'Junction',
        'Gedung RV',
        'GKM',
        'Kantin',
    ],

    /*
    |--------------------------------------------------------------------------
    | Konfigurasi Upload & Auto-Konversi Gambar ke WebP (Terpusat)
    |--------------------------------------------------------------------------
    |
    | Berlaku otomatis untuk seluruh upload gambar di aplikasi (middleware
    | global, ImageUploadService, FormRequest, serta komponen WebpImageInput).
    |
    */
    'image' => [
        'disk' => 'public',
        'quality' => 82, // Kualitas WebP (0-100)
        'max_dimension' => 1600, // Resize proporsional jika sisi > 1600px
        'max_kb' => 2048, // Batas ukuran file akhir (2 MB)
        'max_input_kb' => 10240, // Batas ukuran mentah sebelum auto-konversi (10 MB)
        'allowed_mimes' => ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'],
        'convert_mimes' => [
            'image/jpeg',
            'image/png',
            'image/gif',
            'image/bmp',
            'image/x-ms-bmp',
            'image/webp',
            'image/avif',
        ],
    ],
];
