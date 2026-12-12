<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AiTaskPlannerTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_gets_reviewable_task_suggestions_without_saving_them(): void
    {
        Sanctum::actingAs(User::factory()->create());
        config()->set('services.gemini.api_key', 'test-api-key');
        config()->set('services.gemini.model', 'gemini-3.6-flash');

        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => [
                        'parts' => [[
                            'text' => json_encode([
                                'tasks' => [
                                    [
                                        'title' => 'Outline the project',
                                        'priority' => 'high',
                                        'due_date' => now()->addDays(2)->toDateString(),
                                    ],
                                    [
                                        'title' => 'Review the outline',
                                        'priority' => 'low',
                                        'due_date' => 'not-a-date',
                                    ],
                                ],
                            ]),
                        ]],
                    ],
                ]],
            ]),
        ]);

        $this->postJson('/api/ai/plan', [
            'goal' => 'Prepare a project presentation',
            'target_date' => now()->addDays(5)->toDateString(),
        ])
            ->assertOk()
            ->assertJsonPath('suggestions.0.title', 'Outline the project')
            ->assertJsonPath('suggestions.0.priority', 'high')
            ->assertJsonPath('suggestions.1.due_date', null);

        Http::assertSent(fn (ClientRequest $request): bool => $request->hasHeader('x-goog-api-key', 'test-api-key')
            && str_contains($request->url(), 'gemini-3.6-flash:generateContent'));
        $this->assertDatabaseCount('tasks', 0);
    }

    public function test_ai_planner_requires_authentication_and_a_configured_provider(): void
    {
        config()->set('services.gemini.api_key', 'test-api-key');

        $this->postJson('/api/ai/plan', [
            'goal' => 'Plan a study schedule',
        ])->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create());
        config()->set('services.gemini.api_key', null);

        $this->postJson('/api/ai/plan', [
            'goal' => 'Plan a study schedule',
        ])->assertServiceUnavailable();
    }

    public function test_ai_planner_validates_goal_and_deadline(): void
    {
        Sanctum::actingAs(User::factory()->create());
        config()->set('services.gemini.api_key', 'test-api-key');

        $this->postJson('/api/ai/plan', [
            'goal' => 'abc',
            'target_date' => now()->subDay()->toDateString(),
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['goal', 'target_date']);

        Http::assertNothingSent();
    }
}
