<?php

namespace App\Http\Controllers;

use App\Services\GeminiTaskPlanner;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use UnexpectedValueException;

class AiTaskPlannerController extends Controller
{
    public function __invoke(Request $request, GeminiTaskPlanner $planner): JsonResponse
    {
        $validated = $request->validate([
            'goal' => ['required', 'string', 'min:5', 'max:500'],
            'target_date' => ['sometimes', 'nullable', 'date_format:Y-m-d', 'after_or_equal:today'],
        ]);

        if (! config('services.gemini.api_key')) {
            return response()->json([
                'message' => 'The AI planner is not configured yet.',
            ], 503);
        }

        try {
            $suggestions = $planner->suggest(
                trim($validated['goal']),
                $validated['target_date'] ?? null,
            );
        } catch (ConnectionException|RequestException $exception) {
            Log::warning('Gemini task planning request failed.', [
                'exception' => $exception::class,
                'status' => $exception instanceof RequestException
                    ? $exception->response->status()
                    : null,
            ]);

            return response()->json([
                'message' => 'The AI planner is temporarily unavailable. Please try again.',
            ], 502);
        } catch (UnexpectedValueException $exception) {
            Log::warning('AI task planner returned an unusable response.', [
                'exception' => $exception::class,
            ]);

            return response()->json([
                'message' => 'The AI planner could not create a usable plan. Please try again.',
            ], 502);
        }

        return response()->json(['suggestions' => $suggestions]);
    }
}
