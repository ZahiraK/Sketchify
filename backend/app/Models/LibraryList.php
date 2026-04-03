<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LibraryList extends Model
{
    use HasFactory;

    protected $fillable = ['user_id', 'name', 'is_private'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function items()
    {
        return $this->hasMany(LibraryListItem::class);
    }

    public function sketchbooks()
    {
        return $this->belongsToMany(Sketchbook::class, 'library_list_items');
    }
}
