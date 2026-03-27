<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePageRequest extends FormRequest
{
    /**
     * Only the sketchbook owner can upload pages.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'image'       => ['required', 'file', 'image', 'max:20480'],  // max 20 MB
            'order_index' => ['sometimes', 'integer', 'min:0'],
            'is_starred'  => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'image.required' => 'An image file is required.',
            'image.image'    => 'Only image files are accepted (JPG, PNG, WebP, etc.).',
            'image.max'      => 'Image files must be under 20 MB.',
        ];
    }
}
