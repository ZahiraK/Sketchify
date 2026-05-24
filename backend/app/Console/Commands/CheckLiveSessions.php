<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\LiveSession;
use App\Models\Notification;
use Illuminate\Support\Facades\DB;

class CheckLiveSessions extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'live-sessions:check';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Checks if any scheduled live sessions have reached their start time, activates them, and notifies users.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $sessions = LiveSession::with('user')
            ->where('status', 'scheduled')
            ->where('started_at', '<=', now())
            ->get();

        if ($sessions->isEmpty()) {
            $this->info('No due scheduled sessions found.');
            return;
        }

        foreach ($sessions as $session) {
            // Activer la session
            $session->update(['status' => 'live']);

            // Récupérer les abonnés
            $reminders = DB::table('live_session_reminders')
                ->where('live_session_id', $session->id)
                ->get();

            // Créer les notifications
            foreach ($reminders as $reminder) {
                Notification::create([
                    'user_id' => $reminder->user_id,
                    'type' => 'live_start',
                    'data' => [
                        'live_session_id' => $session->id,
                        'message' => "The session '{$session->title}' has just started LIVE!",
                        'artist_name' => $session->user->display_name ?? $session->user->username ?? 'Artist',
                        'link' => "/live/{$session->id}",
                        'icon' => 'bell',
                    ],
                ]);
            }

            // Nettoyer les rappels obsolètes
            DB::table('live_session_reminders')->where('live_session_id', $session->id)->delete();
            
            $this->info("Session [{$session->title}] started! Sent {$reminders->count()} notifications.");
        }
    }
}
