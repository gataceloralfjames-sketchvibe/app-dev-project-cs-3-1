<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $request->user()->tasks()->latest()->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'completed' => ['sometimes', 'boolean'],
        ]);

        $task = $request->user()->tasks()->create([
            'title' => trim($validated['title']),
            'completed' => $validated['completed'] ?? false,
        ]);

        return response()->json($task, 201);
    }

    public function update(Request $request, Task $task): JsonResponse
    {
        $task = $request->user()->tasks()->findOrFail($task->getKey());
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:120'],
            'completed' => ['sometimes', 'boolean'],
        ]);

        if (isset($validated['title'])) {
            $validated['title'] = trim($validated['title']);
        }

        $task->update($validated);

        return response()->json($task);
    }

    public function destroy(Request $request, Task $task): JsonResponse
    {
        $task = $request->user()->tasks()->findOrFail($task->getKey());
        $task->delete();

        return response()->json(null, 204);
    }
}
