<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LibraryListItem extends Model
{
    use HasFactory;

    protected $fillable = ['library_list_id', 'sketchbook_id'];

    public function libraryList()
    {
        return $this->belongsTo(LibraryList::class);
    }

    public function sketchbook()
    {
        return $this->belongsTo(Sketchbook::class);
    }
}
