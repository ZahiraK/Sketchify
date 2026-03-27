<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSketchbookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'        => 'required|string|min:3|max:100',
            'description'  => 'nullable|string|min:10|max:1000',
            'category'     => 'nullable|in:personal,professional,completed',
            'cover_image'  => 'nullable|image|max:5120', // 5MB max, stored on S3
            'cover_color'  => 'nullable|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'paper_brand'  => 'nullable|string|max:50',
            'paper_format' => 'nullable|string|max:20',
            'paper_type'   => 'nullable|string|max:50',
            'technique_tags' => 'nullable|array',
            'technique_tags.*' => 'string|max:50',
            'visibility'   => 'nullable|in:public,private,unlisted',
            'is_for_sale'  => 'nullable|boolean',
            'price'        => 'nullable|numeric|min:0|required_if:is_for_sale,true',
            'license_type' => 'nullable|in:personal,commercial',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required'         => 'Your sketchbook needs a title.',
            'cover_image.max'        => 'Cover image must be under 5MB.',
            'cover_color.regex'      => 'Cover color must be a valid hex code (e.g. #3B82F6).',
            'price.required_if'      => 'Price is required when selling your sketchbook.',
            'category.in'            => 'Category must be personal, professional, or completed.',
            'visibility.in'          => 'Visibility must be public, private, or unlisted.',
        ];
    }
}