<?php

namespace Tests\Feature;

use App\Models\AkunAdmin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

/**
 * Pengujian CRUD lengkap bagian AMH: Akun Admin (/akun-admin).
 */
class AkunAdminCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_amh_tamu_tidak_bisa_mengakses_crud_akun_admin(): void
    {
        $this->get(route('akun-admin.index'))->assertRedirect('/login');
        $this->get(route('akun-admin.create'))->assertRedirect('/login');
    }

    public function test_amh_crud_lengkap_akun_admin_create_read_update_delete(): void
    {
        $adminUtama = AkunAdmin::factory()->create([
            'nama_admin' => 'Satpam Utama',
            'username' => 'satpam_utama',
        ]);

        // READ (Index)
        $this->actingAs($adminUtama)
            ->get(route('akun-admin.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AkunAdmin/Index')
                ->has('admins', 1)
            );

        // CREATE (Form + Store)
        $this->actingAs($adminUtama)
            ->get(route('akun-admin.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('AkunAdmin/Create'));

        $this->actingAs($adminUtama)
            ->post(route('akun-admin.store'), [
                'nama_admin' => 'Satpam Shift Malam',
                'username' => 'satpam_malam',
                'password' => 'rahasia123',
                'password_confirmation' => 'rahasia123',
            ])
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHas('success');

        $adminBaru = AkunAdmin::where('username', 'satpam_malam')->firstOrFail();
        $this->assertTrue(Hash::check('rahasia123', $adminBaru->kata_sandi_terenkripsi));

        // UPDATE (Edit form + Update tanpa ubah password + Update dengan ubah password)
        $this->actingAs($adminUtama)
            ->get(route('akun-admin.edit', $adminBaru))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AkunAdmin/Edit')
                ->where('admin.id_admin', $adminBaru->id_admin)
            );

        $this->actingAs($adminUtama)
            ->put(route('akun-admin.update', $adminBaru), [
                'nama_admin' => 'Satpam Shift Sore',
                'username' => 'satpam_sore',
                'password' => '',
                'password_confirmation' => '',
            ])
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHas('success');

        $adminBaru->refresh();
        $this->assertSame('Satpam Shift Sore', $adminBaru->nama_admin);
        $this->assertSame('satpam_sore', $adminBaru->username);
        $this->assertTrue(Hash::check('rahasia123', $adminBaru->kata_sandi_terenkripsi));

        $this->actingAs($adminUtama)
            ->put(route('akun-admin.update', $adminBaru), [
                'nama_admin' => 'Satpam Shift Sore',
                'username' => 'satpam_sore',
                'password' => 'sandibaru456',
                'password_confirmation' => 'sandibaru456',
            ])
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHas('success');

        $this->assertTrue(Hash::check('sandibaru456', $adminBaru->refresh()->kata_sandi_terenkripsi));

        // DELETE: tolak hapus diri sendiri, izinkan hapus admin lain
        $this->actingAs($adminUtama)
            ->delete(route('akun-admin.destroy', $adminUtama))
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHasErrors('delete')
            ->assertSessionHas('error');

        $this->assertDatabaseHas('akun_admin', ['id_admin' => $adminUtama->id_admin]);

        $this->actingAs($adminUtama)
            ->delete(route('akun-admin.destroy', $adminBaru))
            ->assertRedirect(route('akun-admin.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('akun_admin', ['id_admin' => $adminBaru->id_admin]);
    }
}
