<?php

namespace App\Support;

class Currency
{
    public static function code(): string
    {
        return strtoupper((string) config('sketchify.currency', 'USD'));
    }

    public static function stripeCode(): string
    {
        return strtolower(self::code());
    }

    public static function format(float|int|string|null $amount): string
    {
        $value = number_format((float) ($amount ?? 0), 2);

        return self::code() === 'USD'
            ? '$' . $value
            : $value . ' ' . self::code();
    }
}
