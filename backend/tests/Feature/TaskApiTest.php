<?php

namespace Tests\Feature;

use App\Models\Task;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_tasks_can_be_created_listed_updated_and_deleted(): void
    {
        $create = $this->postJson('/api/tasks', [
            'title' => 'Study for exam',
        ]);

        $create->assertCreated()
            ->assertJsonPath('title', 'Study for exam')
            ->assertJsonPath('completed', false);

        $id = $create->json('id');

        $this->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonFragment(['title' => 'Study for exam']);

        $this->patchJson("/api/tasks/$id", [
            'title' => 'Submit project',
            'completed' => true,
        ])->assertOk()
            ->assertJsonPath('title', 'Submit project')
            ->assertJsonPath('completed', true);

        $this->deleteJson("/api/tasks/$id")
            ->assertNoContent();

        $this->assertDatabaseMissing('tasks', ['id' => $id]);
    }

    public function test_task_title_is_required(): void
    {
        $this->postJson('/api/tasks', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');
    }
}
