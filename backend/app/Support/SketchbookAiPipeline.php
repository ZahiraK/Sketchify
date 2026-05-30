<?php

namespace App\Support;

use App\Models\Page;
use App\Models\Sketchbook;

class SketchbookAiPipeline
{
    /**
     * After a page finishes AI processing, keep sketchbook approved when pipeline is healthy.
     */
    public static function afterPageProcessed(Page $page): void
    {
        $sketchbookId = $page->sketchbook_id;
        if (!$sketchbookId) {
            return;
        }

        if (self::hasFailedPages($sketchbookId)) {
            return;
        }

        if (!self::allPagesCompleted($sketchbookId)) {
            return;
        }

        Sketchbook::where('id', $sketchbookId)
            ->where('review_status', '!=', 'rejected')
            ->update(['review_status' => 'approved']);
    }

    public static function markPageFailed(Page $page, string $reason): void
    {
        $page->update([
            'ai_status'          => 'failed',
            'ai_failure_reason'  => mb_substr($reason, 0, 500),
            'is_preview_ready'   => false,
        ]);
    }

    public static function allPagesCompleted(int $sketchbookId): bool
    {
        $total = Page::where('sketchbook_id', $sketchbookId)->count();
        if ($total === 0) {
            return false;
        }

        $completed = Page::where('sketchbook_id', $sketchbookId)
            ->where('ai_status', 'completed')
            ->count();

        return $completed === $total;
    }

    public static function hasFailedPages(int $sketchbookId): bool
    {
        return Page::where('sketchbook_id', $sketchbookId)
            ->where('ai_status', 'failed')
            ->exists();
    }

    /** @return array{total: int, completed: int, failed: int, pending: int, processing: int} */
    public static function emptyPageSummary(): array
    {
        return ['total' => 0, 'completed' => 0, 'failed' => 0, 'pending' => 0, 'processing' => 0];
    }

    /**
     * Batch page AI stats for many sketchbooks in one query (avoids N+1 on admin lists).
     *
     * @param  int[]  $sketchbookIds
     * @return array<int, array{total: int, completed: int, failed: int, pending: int, processing: int}>
     */
    public static function pageSummariesFor(array $sketchbookIds): array
    {
        $ids = array_values(array_unique(array_filter($sketchbookIds)));
        $map = [];
        foreach ($ids as $id) {
            $map[$id] = self::emptyPageSummary();
        }

        if ($ids === []) {
            return $map;
        }

        $rows = Page::whereIn('sketchbook_id', $ids)
            ->selectRaw('
                sketchbook_id,
                COUNT(*) as total,
                SUM(CASE WHEN ai_status = "completed" THEN 1 ELSE 0 END) as completed,
                SUM(CASE WHEN ai_status = "failed" THEN 1 ELSE 0 END) as failed,
                SUM(CASE WHEN ai_status = "pending" THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN ai_status = "processing" THEN 1 ELSE 0 END) as processing
            ')
            ->groupBy('sketchbook_id')
            ->get();

        foreach ($rows as $row) {
            $map[(int) $row->sketchbook_id] = [
                'total'      => (int) $row->total,
                'completed'  => (int) $row->completed,
                'failed'     => (int) $row->failed,
                'pending'    => (int) $row->pending,
                'processing' => (int) $row->processing,
            ];
        }

        return $map;
    }

    /** @return array{total: int, completed: int, failed: int, pending: int, processing: int} */
    public static function pageSummary(int $sketchbookId): array
    {
        return self::pageSummariesFor([$sketchbookId])[$sketchbookId] ?? self::emptyPageSummary();
    }
}
