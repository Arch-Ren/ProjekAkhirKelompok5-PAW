<?php

namespace App\Http\Requests;

use App\Services\AkunAdminService;
use Illuminate\Foundation\Http\FormRequest;

class StoreAkunAdminRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /** @return array<string, array<int, mixed>> */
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
