<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Mood extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'id', // Allow setting ID for sync
        'user_id',
        'score',
        'emoji',
        'tags',
        'note',
        'occurred_at',
        'device_id',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'occurred_at' => 'datetime',
        'score' => 'integer',
        'tags' => 'array',
    ];
}
