import createConfig from '../../config/create-config.json' with { type: 'json' }
import dayjs from 'dayjs'
import TimeEntry from './TimeEntry.js'

class Tasks extends Array {
  #meetings = []
  #tasks = []
  #fields = {}
  #statistics = null

  constructor (day, fields, statistics) {
    super()

    this.#fields = fields
    this.#meetings = day.meetings
    this.#statistics = statistics
    this.#tasks = this.#create(day)

    console.log('DAY', day.get())

    this.#tasks.forEach(task => {
      this.push(task)
    })
  }

  #create (day) {
    const tasks = []

    let availableTasks = this.#getAvailableTasks(day)

    if (availableTasks.length === 0) {
      return tasks
    }

    const taskConfigForFirstEntry = availableTasks.find(task => task.id === createConfig.rules?.initialTaskPerDay)
    const initialTask = this.#createFirstEntryForDay(day, taskConfigForFirstEntry)
    tasks.push(initialTask)

    let durationPerDay = this.#statistics.getTotalDurationPerDay(day)

    while (durationPerDay < day.config.minHours * 60) {
      availableTasks = this.#getAvailableTasks(day)

      break

      if (availableTasks.length === 0) {
        break
      }

      const task = availableTasks[this.#randomNum(0, availableTasks.length - 1)]
    }

    return tasks
  }

  #getAvailableTasks (day) {
    return createConfig.tasks
      .filter(task => {
        const durationPerDay = this.#statistics.getTotalDurationPerDay(day)
        console.log('durationPerDay', durationPerDay)

        return task?.rules?.minimumMinutesPerEntry <= (day.config.maxHours * 60) - durationPerDay
      })
      .filter(task => {
        const tasksEntriesCountPerDay = this.#statistics.getTaskEntriesCountPerDayByTaskId(day, task.id)
        console.log('taskEntriesCountPerDay', tasksEntriesCountPerDay)

        return task?.rules?.maximumEntriesPerDay > tasksEntriesCountPerDay
      })
      .filter(task => {
        const taskEntriesCountPerWeek = this.#statistics.getTaskEntriesCountPerWeekByTaskId(day, task.id)
        console.log('taskEntriesCountPerWeek', taskEntriesCountPerWeek)

        return task?.rules?.maximumEntriesPerWeek > taskEntriesCountPerWeek
      })
  }

  #createFirstEntryForDay (day, taskConfigForFirstEntry) {
    return new TimeEntry(
      {
        ...this.#fields,
        taskId: taskConfigForFirstEntry?.id,
      },
      taskConfigForFirstEntry?.names,
      day.djsStartTime,
      taskConfigForFirstEntry?.rules?.minimumMinutesPerEntry,
      taskConfigForFirstEntry?.rules?.maximumMinutesPerEntry
    )
  }

  #randomNum (min, max) {
    return Math.round(Math.random() * (max - min) + min)
  }

  #round (num) {
    return Math.round(num * 100) / 100
  }
}

export default Tasks