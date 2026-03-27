<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSketchbookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'        => 'sometimes|string|min:3|max:100',
            'description'  => 'nullable|string|min:10|max:1000',
            'category'     => 'nullable|in:personal,professional,completed',
            'cover_image'  => 'nullable|image|max:5120',
            'cover_color'  => 'nullable|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'paper_brand'  => 'nullable|string|max:50',
            'paper_format' => 'nullable|string|max:20',
            'paper_type'   => 'nullable|string|max:50',
            'technique_tags'   => 'nullable|array',
            'technique_tags.*' => 'string|max:50',
            'visibility'   => 'nullable|in:public,private,unlisted',
            'is_for_sale'  => 'nullable|boolean',
            'price'          => 'nullable|numeric|min:0',
            'license_type'   => 'nullable|in:personal,commercial',
            'allow_comments' => 'nullable|boolean',
        ];
    }
}