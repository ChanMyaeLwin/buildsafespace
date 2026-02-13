<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Note extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'id',
        'user_id',
        'title',
        'content',
        'category',
        'is_favorite',
        'is_encrypted',
        'device_id',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'is_encrypted' => 'boolean',
        'is_favorite' => 'boolean',
    ];
}
