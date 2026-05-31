<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\LiveSession;
use App\Http\Controllers\Api\LiveSessionController;
use App\Support\YoutubeUrl;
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
            if (!YoutubeUrl::isValid($session->stream_url)) {
                $this->warn("Session [{$session->title}] is due but has no YouTube URL — waiting for artist to go live manually.");
                continue;
            }

            $reminderCount = DB::table('live_session_reminders')->where('live_session_id', $session->id)->count();

            $session->update(['status' => 'live']);
            LiveSessionController::dispatchLiveStartNotifications($session);

            $this->info("Session [{$session->title}] started! Notified {$reminderCount} subscribers.");
        }
    }
}
