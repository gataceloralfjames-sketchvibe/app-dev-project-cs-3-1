<?php

use App\Http\Controllers\AiTaskPlannerController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:login')->post('login', [AuthController::class, 'login']);
Route::middleware('throttle:register')->post('register', [AuthController::class, 'register']);

Route::middleware(['auth:sanctum', 'throttle:tasks'])->group(function (): void {
    Route::get('user', [AuthController::class, 'user']);
    Route::post('logout', [AuthController::class, 'logout']);
    Route::apiResource('tasks', TaskController::class)->except(['show']);
    Route::post('ai/plan', AiTaskPlannerController::class)->middleware('throttle:ai-planner');
});
