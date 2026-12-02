<?php

namespace App\Http\Requests\Auth;

use App\Services\AkunAdminService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class RegisterAdminRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return AkunAdminService::creationRules();
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return AkunAdminService::creationMessages();
    }
}
