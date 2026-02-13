<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class MeditationSession extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'id',
        'user_id',
        'type',
        'duration_seconds',
        'completed_at',
        'device_id',
        'created_at',
        'updated_at'
    ];

    protected $casts = [
        'completed_at' => 'datetime',
        'duration_seconds' => 'integer',
    ];
}
