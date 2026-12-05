
import { useState } from 'react'
import { Check, Circle, Plus, Trash2 } from 'lucide-react'

const initialTasks = [
  { id: 1, title: 'Vocabulary practice', subject: 'Vocabulary', completed: false },
  { id: 2, title: 'Grammar exercises', subject: 'Grammar', completed: false },
  { id: 3, title: 'Reading practice', subject: 'Reading', completed: true },
]

function TaskList() {
  const [tasks, setTasks] = useState(initialTasks)
  const [newTask, setNewTask] = useState('')

  function toggleTask(id: number) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }

  function addTask() {
    if (newTask.trim() === '') return

    const task = {
      id: Date.now(),
      title: newTask.trim(),
      subject: 'General',
      completed: false,
    }

    setTasks((currentTasks) => [...currentTasks, task])
    setNewTask('')
  }

  function deleteTask(id: number) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== id)
    )
  }

  return (
    <section className="bg-white rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-olive">
          Today's Tasks
        </h3>

        <span className="text-sm text-sage">
          {tasks.filter((task) => task.completed).length}/{tasks.length} completed
        </span>
      </div>

      <div className="flex gap-2 mb-5">
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') addTask()
          }}
          placeholder="Add a new task..."
          className="flex-1 px-4 py-3 rounded-xl border border-sage-light outline-none focus:border-sage text-sm"
        />

        <button
          onClick={addTask}
          className="bg-sage text-white px-4 rounded-xl hover:opacity-90 transition-opacity"
          aria-label="Add task"
        >
          <Plus size={20} />
        </button>
      </div>

      <div className="space-y-3">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center gap-3 p-3 rounded-xl hover:bg-cream transition-colors"
          >
            <button
              onClick={() => toggleTask(task.id)}
              className="flex flex-1 items-center gap-3 text-left"
            >
              {task.completed ? (
                <Check size={20} className="text-sage shrink-0" />
              ) : (
                <Circle size={20} className="text-sage shrink-0" />
              )}

              <div className="flex-1">
                <p className={`text-sm font-medium text-olive ${task.completed ? 'line-through opacity-50' : ''}`}>
                  {task.title}
                </p>

                <p className="text-xs text-olive/50 mt-1">
                  {task.subject}
                </p>
              </div>
            </button>

            <button
              onClick={() => deleteTask(task.id)}
              className="p-2 rounded-lg text-rose hover:bg-rose-light transition-colors"
              aria-label="Delete task"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}

export default TaskList
