<?php

namespace Tests\Feature\Auth;

use App\Models\AkunAdmin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PasswordUpdateTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_can_be_updated(): void
    {
        $admin = AkunAdmin::factory()->create();

        $response = $this
            ->actingAs($admin)
            ->from('/profile')
            ->put('/password', [
                'current_password' => 'password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response
            ->assertSessionHasNoErrors()
            ->assertSessionHas('success')
            ->assertRedirect('/profile');

        $this->assertTrue(Hash::check('new-password', $admin->refresh()->kata_sandi_terenkripsi));
    }

    public function test_correct_password_must_be_provided_to_update_password(): void
    {
        $admin = AkunAdmin::factory()->create();

        $response = $this
            ->actingAs($admin)
            ->from('/profile')
            ->put('/password', [
                'current_password' => 'wrong-password',
                'password' => 'new-password',
                'password_confirmation' => 'new-password',
            ]);

        $response
            ->assertSessionHasErrors('current_password')
            ->assertRedirect('/profile');
    }
}
