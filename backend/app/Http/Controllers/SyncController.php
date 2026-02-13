<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Mood;
use App\Models\Note;
use App\Models\MeditationSession;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

class SyncController extends Controller
{
    public function pull(Request $request)
    {
        $user = $request->user();
        $lastPulledAt = $request->input('last_pulled_at');

        $queryMoods = Mood::where('user_id', $user->id)->withTrashed();
        $queryNotes = Note::where('user_id', $user->id)->withTrashed();
        $queryMeditations = MeditationSession::where('user_id', $user->id)->withTrashed();

        if ($lastPulledAt) {
            $date = Carbon::parse($lastPulledAt);
            $queryMoods->where('updated_at', '>', $date);
            $queryNotes->where('updated_at', '>', $date);
            $queryMeditations->where('updated_at', '>', $date);
        }

        return response()->json([
            'moods' => $queryMoods->get(),
            'notes' => $queryNotes->get(),
            'meditations' => $queryMeditations->get(),
            'timestamp' => now()->toIso8601String(),
        ]);
    }

    public function push(Request $request)
    {
        $user = $request->user();
        $changes = $request->input('changes'); // { moods: ..., notes: ..., meditations: ... }

        DB::transaction(function () use ($user, $changes) {
            $this->processChanges(Mood::class, $changes['moods'] ?? [], $user->id);
            $this->processChanges(Note::class, $changes['notes'] ?? [], $user->id);
            $this->processChanges(MeditationSession::class, $changes['meditations'] ?? [], $user->id);
        });

        return response()->json(['message' => 'Synced successfully', 'timestamp' => now()->toIso8601String()]);
    }

    private function processChanges($modelClass, $group, $userId)
    {
        // Created
        foreach ($group['created'] ?? [] as $item) {
            $item['user_id'] = $userId;
            $modelClass::updateOrCreate(['id' => $item['id']], $item);
        }

        // Updated
        foreach ($group['updated'] ?? [] as $item) {
            $existing = $modelClass::find($item['id']);
            if ($existing && $existing->user_id === $userId) {
                // Conflict resolution: Last Write Wins (based on updated_at if provided, else server time)
                // Here we trust the client's updated_at if it's newer, or just overwrite.
                // Simple implementation: Overwrite.
                $existing->update($item);
            }
        }

        // Deleted
        foreach ($group['deleted'] ?? [] as $id) {
            $modelClass::where('id', $id)->where('user_id', $userId)->delete();
        }
    }
}
