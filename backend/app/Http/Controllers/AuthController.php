<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Illuminate\Auth\Events\Registered;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /**
     * Handle user registration.
     */
    public function register(Request $request)
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', 'min:8'],
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_guest' => false,
        ]);

        event(new Registered($user));

        Auth::login($user);

        return response()->json([
            'message' => 'Registered successfully.',
            'user' => $user,
        ]);
    }

    /**
     * Handle user login.
     */
    public function login(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (!Auth::attempt($request->only('email', 'password'))) {
            throw ValidationException::withMessages([
                'email' => [__('auth.failed')],
            ]);
        }

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Logged in successfully.',
            'user' => Auth::user(),
        ]);
    }

    /**
     * Create and login a guest user.
     */
    public function guest(Request $request)
    {
        $guestName = 'Guest-' . Str::upper(Str::random(6));
        
        $user = User::create([
            'name' => $guestName,
            'email' => null,
            'password' => null, // Or Hash::make(Str::random(32)) if required
            'is_guest' => true,
        ]);

        Auth::login($user);

        return response()->json([
            'message' => 'Logged in as guest.',
            'user' => $user,
        ]);
    }

    /**
     * Link an email to a guest account (Upgrade).
     */
    public function linkEmail(Request $request)
    {
        $user = Auth::user();

        if (!$user->is_guest) {
            return response()->json(['message' => 'User is already a registered member.'], 403);
        }

        $request->validate([
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'confirmed', 'min:8'],
            'name' => ['nullable', 'string', 'max:255'],
        ]);

        $user->forceFill([
            'name' => $request->name ?? $user->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_guest' => false,
        ])->save();
        
        // Optionally send verification email
        event(new Registered($user));

        return response()->json([
            'message' => 'Account upgraded successfully.',
            'user' => $user,
        ]);
    }

    /**
     * Logout the user.
     */
    public function logout(Request $request)
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Logged out successfully.']);
    }

    /**
     * Get the authenticated user.
     */
    public function user(Request $request)
    {
        return $request->user();
    }
}
