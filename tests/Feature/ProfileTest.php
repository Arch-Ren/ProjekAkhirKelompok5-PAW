<?php

namespace Tests\Feature;

use App\Models\AkunAdmin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_halaman_profil_tampil(): void
    {
        $this->actingAs(AkunAdmin::factory()->create())
            ->get('/profile')
            ->assertOk();
    }

    public function test_data_diri_bisa_diubah(): void
    {
        $admin = AkunAdmin::factory()->create();

        $this->actingAs($admin)
            ->patch('/profile', ['nama_admin' => 'Satpam Baru', 'username' => 'satpam_baru'])
            ->assertSessionHasNoErrors()
            ->assertRedirect('/profile');

        $admin->refresh();
        $this->assertSame('Satpam Baru', $admin->nama_admin);
        $this->assertSame('satpam_baru', $admin->username);
    }

    public function test_username_sendiri_boleh_dipakai_lagi(): void
    {
        // username eksplisit: factory kadang membuat username bertitik yang ditolak aturan alpha_dash
        $admin = AkunAdmin::factory()->create(['username' => 'satpam_lama']);

        $this->actingAs($admin)
            ->patch('/profile', ['nama_admin' => 'Nama Lain', 'username' => $admin->username])
            ->assertSessionHasNoErrors();
    }

    public function test_username_milik_admin_lain_ditolak(): void
    {
        $lain = AkunAdmin::factory()->create();
        $admin = AkunAdmin::factory()->create();

        $this->actingAs($admin)
            ->from('/profile')
            ->patch('/profile', ['nama_admin' => 'Nama', 'username' => $lain->username])
            ->assertSessionHasErrors('username')
            ->assertRedirect('/profile');

        $this->assertNotSame($lain->username, $admin->fresh()->username);
    }

    public function test_admin_tidak_bisa_menghapus_akunnya_lewat_profil(): void
    {
        $admin = AkunAdmin::factory()->create();

        $this->actingAs($admin)
            ->from('/profile')
            ->delete('/profile', ['password' => 'password'])
            ->assertSessionHasErrors('password')
            ->assertSessionHas('error')
            ->assertRedirect('/profile');

        $this->assertAuthenticatedAs($admin);
        $this->assertNotNull($admin->fresh());
    }

    public function test_hapus_akun_dengan_kata_sandi_salah_tetap_ditolak(): void
    {
        $admin = AkunAdmin::factory()->create();

        $this->actingAs($admin)
            ->from('/profile')
            ->delete('/profile', ['password' => 'salah'])
            ->assertSessionHasErrors('password')
            ->assertSessionHas('error')
            ->assertRedirect('/profile');

        $this->assertAuthenticatedAs($admin);
        $this->assertNotNull($admin->fresh());
    }
}
