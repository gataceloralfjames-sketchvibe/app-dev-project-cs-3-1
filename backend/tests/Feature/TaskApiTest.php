<?php

namespace Tests\Feature;

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_tasks_can_be_created_listed_updated_and_deleted(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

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

    public function test_task_endpoints_require_authentication(): void
    {
        $this->getJson('/api/tasks')->assertUnauthorized();
        $this->postJson('/api/tasks', ['title' => 'Private task'])->assertUnauthorized();
    }

    public function test_users_cannot_read_or_change_another_users_tasks(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $task = Task::create([
            'user_id' => $owner->id,
            'title' => 'Private task',
        ]);
        Sanctum::actingAs($otherUser);

        $this->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonCount(0);
        $this->patchJson("/api/tasks/{$task->id}", ['title' => 'Changed'])
            ->assertNotFound();
        $this->deleteJson("/api/tasks/{$task->id}")
            ->assertNotFound();
        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'title' => 'Private task']);
    }

    public function test_task_title_is_required(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/tasks', [])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('title');
    }
}
