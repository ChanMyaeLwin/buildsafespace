<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Mood;
use App\Models\MeditationSession;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function getStats(Request $request)
    {
        // Simple authorization check
        if (!$request->user()->is_admin) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $userCount = User::count();
        $moodCount = Mood::count();
        $meditationCount = MeditationSession::count();
        
        $moodDistribution = Mood::select('emoji', DB::raw('count(*) as count'))
            ->groupBy('emoji')
            ->orderByDesc('count')
            ->take(5)
            ->get();

        return response()->json([
            'users' => $userCount,
            'moods' => $moodCount,
            'meditations' => $meditationCount,
            'top_moods' => $moodDistribution
        ]);
    }
}
